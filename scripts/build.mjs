import { readFile, writeFile, readdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve, dirname } from 'node:path';
import vm from 'node:vm';
import { foundationConfiguration, expressionGuide } from './foundation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const schema = JSON.parse(await readFile(join(root, 'schema/workbook.json'), 'utf8'));
const types = new Set(['text', 'integer', 'boolean', 'timestamp', 'date', 'email', 'phone']);
const names = new Set(schema.tables.map((table) => table.name));
if (names.size !== schema.tables.length) throw new Error('Duplicate table names');
for (const table of schema.tables) {
  const fields = table.columns.map((field) => field.name);
  if (!/^[A-Z][A-Za-z]+$/.test(table.name) || fields[0] !== table.key || !table.columns[0].required) {
    throw new Error(`Invalid table/key: ${table.name}`);
  }
  if (fields.length !== new Set(fields).size) throw new Error(`Duplicate columns: ${table.name}`);
  for (const field of table.columns) {
    if (!/^[a-z][a-z0-9_]*$/.test(field.name) || !types.has(field.type)) {
      throw new Error(`Invalid field: ${table.name}.${field.name}`);
    }
    if (field.references && !names.has(field.references)) throw new Error(`Unknown reference: ${field.references}`);
  }
}

const outputs = new Map(schema.tables.map((table) => [
  `templates/sheets/${table.name}.csv`, `${table.columns.map((field) => field.name).join(',')}\n`,
]));
outputs.set('apps-script/Schema.gs', `// Built from schema/workbook.json. Run npm run build after schema changes.\nvar CRM_SCHEMA = ${JSON.stringify(schema, null, 2)};\n`);
const foundation = foundationConfiguration(schema);
outputs.set('appsheet/foundation.json', JSON.stringify(foundation, null, 2) + '\n');
outputs.set('docs/appsheet-expressions.md', expressionGuide(foundation));
for (const [path, content] of outputs) {
  if (check) {
    const actual = await readFile(join(root, path), 'utf8').catch(() => '');
    if (actual !== content) throw new Error(`Stale artifact: ${path}. Run npm run build.`);
  } else {
    await writeFile(join(root, path), content);
  }
}

for (const file of await readdir(join(root, 'apps-script'))) {
  if (file.endsWith('.gs')) new vm.Script(await readFile(join(root, 'apps-script', file), 'utf8'), { filename: file });
}

const manifest = JSON.parse(await readFile(join(root, 'apps-script/appsscript.json'), 'utf8'));
const expectedScopes = ['https://www.googleapis.com/auth/spreadsheets.currentonly', 'https://www.googleapis.com/auth/userinfo.email'];
if (manifest.runtimeVersion !== 'V8' || JSON.stringify([...manifest.oauthScopes].sort()) !== JSON.stringify(expectedScopes.sort())) {
  throw new Error('Unexpected Apps Script runtime or permission scope');
}

// Check local documentation links without external requests.
for (const path of ['README.md', ...(await readdir(join(root, 'docs'))).filter((file) => file.endsWith('.md')).map((file) => `docs/${file}`)]) {
  const content = await readFile(join(root, path), 'utf8');
  for (const [, target] of content.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(target)) continue;
    const destination = resolve(root, dirname(path), target.split('#')[0]);
    await access(destination);
  }
}
console.log(`${check ? 'Checked' : 'Built'} ${outputs.size} schema artifacts; script syntax, manifest scopes, and local links verified.`);
