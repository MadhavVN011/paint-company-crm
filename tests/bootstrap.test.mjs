import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeSheet, fixture, plain, schema, workbookHarness, runtime } from './helpers.mjs';

test('preview is read-only and lists the missing tables', () => {
  const { context, sheets } = workbookHarness();
  const report = plain(context.previewPilotSetup());
  assert.equal(report.ok, true);
  assert.equal(report.plan.length, 12);
  assert.equal(sheets.size, 0);
});
test('setup creates all tables, formats text fields, and applies enforcing protections', () => {
  const { context, sheets, lock } = workbookHarness();
  assert.equal(context.initializePilotWorkbook().ok, true);
  for (const definition of schema.tables) {
    const sheet = sheets.get(definition.name);
    assert.deepEqual(plain(sheet.values[0]), definition.columns.map((field) => field.name));
    assert.equal(sheet.frozenRows, 1);
    assert.equal(sheet.protections.length, 1);
    assert.equal(sheet.protections[0].warningOnly, false);
    assert.equal(sheet.protections[0].domain, false);
  }
  const customers = sheets.get('Customers');
  assert.equal(customers.formats[schema.tables.find((table) => table.name === 'Customers').columns.findIndex((field) => field.name === 'phone_raw') + 1], '@');
  assert.equal(lock.released, true);
});
test('a rerun preserves existing customer, lead and note values without duplicate protections', () => {
  const { context, sheets } = workbookHarness(fixture());
  const original = new Map([...sheets].map(([name, sheet]) => [name, structuredClone(sheet.values)]));
  context.initializePilotWorkbook();
  context.initializePilotWorkbook();
  for (const [name, values] of original) assert.deepEqual(plain(sheets.get(name).values), values);
  for (const sheet of sheets.values()) assert.equal(sheet.protections.length, 1);
});
test('a header conflict in the last tab aborts before any writes to earlier tabs', () => {
  const { context, sheets, lock } = workbookHarness(fixture());
  sheets.set('MessageConsents', new FakeSheet('MessageConsents', [['unexpected_header']]));
  const size = sheets.size;
  assert.throws(() => context.initializePilotWorkbook(), /header_mismatch/);
  assert.equal(sheets.size, size);
  for (const sheet of sheets.values()) assert.equal(sheet.mutations, 0);
  assert.equal(lock.released, true);
});
test('invalid records block setup instead of altering data to fit the schema', () => {
  const tables = fixture();
  tables.Leads[0].values.customer_id = 'missing-customer';
  const { context, sheets } = workbookHarness(tables);
  assert.throws(() => context.initializePilotWorkbook(), /missing_reference/);
  for (const sheet of sheets.values()) assert.equal(sheet.mutations, 0);
});
test('worksheet formulas are rejected even if their evaluated values look valid', () => {
  const { context, sheets } = workbookHarness(fixture());
  sheets.get('Customers').formulas['2:1'] = '=SOMEFORMULA()';
  assert.throws(() => context.initializePilotWorkbook(), /worksheet_formula_not_allowed/);
  for (const sheet of sheets.values()) assert.equal(sheet.mutations, 0);
});
test('existing protections owned by another editor stop the preflight', () => {
  const { context, sheets } = workbookHarness(fixture());
  sheets.get('Users').protect().editable = false;
  assert.throws(() => context.initializePilotWorkbook(), /protected_by_another_editor/);
  for (const sheet of sheets.values()) assert.equal(sheet.mutations, 0);
});
test('unknown sheets remain untouched', () => {
  const { context, sheets } = workbookHarness();
  const unrelated = new FakeSheet('Existing Notes', [['keep'], ['existing content']]);
  sheets.set('Existing Notes', unrelated);
  context.initializePilotWorkbook();
  assert.equal(unrelated.mutations, 0);
  assert.deepEqual(unrelated.values, [['keep'], ['existing content']]);
});
test('missing or blank tables make inspection incomplete without creating anything', () => {
  const { context, sheets } = workbookHarness();
  sheets.set('Users', new FakeSheet('Users'));
  const report = plain(context.inspectPilotWorkbook());
  assert.equal(report.ok, false);
  assert.equal(report.missingTables.length, 12);
  assert.equal(sheets.size, 1);
});
test('concurrent setup is denied before changing the workbook', () => {
  const { context, sheets, lock } = workbookHarness();
  lock.acquired = false;
  assert.throws(() => context.initializePilotWorkbook(), /already running/);
  assert.equal(sheets.size, 0);
  assert.equal(lock.released, false);
});
test('missing authenticated identity stops setup and releases the lock', () => {
  const { context, sheets, lock, state } = workbookHarness();
  state.email = '';
  assert.throws(() => context.initializePilotWorkbook(), /administrator is required/);
  assert.equal(sheets.size, 0);
  assert.equal(lock.released, true);
});
test('standalone script execution fails without a target workbook', () => {
  const context = runtime({ SpreadsheetApp: { getActiveSpreadsheet: () => null } });
  assert.throws(() => context.previewPilotSetup(), /target pilot workbook/);
});
test('a non-owner editor cannot initialize or change protected configuration', () => {
  const { context, state, sheets, lock } = workbookHarness();
  state.email = 'another-editor@example.test';
  assert.throws(() => context.initializePilotWorkbook(), /Only the workbook owner/);
  assert.equal(sheets.size, 0);
  assert.equal(lock.released, true);
});
test('shared-drive workbooks fail closed until an administrator path is approved', () => {
  const { context, workbook, sheets } = workbookHarness();
  workbook.getOwner = () => null;
  assert.throws(() => context.initializePilotWorkbook(), /Shared-drive setup is not supported/);
  assert.equal(sheets.size, 0);
});
test('platform write failures release the lock so setup can resume', () => {
  const { context, workbook, lock } = workbookHarness();
  workbook.insertSheet = () => { throw new Error('Simulated Google permission failure'); };
  assert.throws(() => context.initializePilotWorkbook(), /permission failure/);
  assert.equal(lock.released, true);
});
