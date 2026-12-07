// Configuration reference for manual entry in AppSheet; not an AppSheet import format.
export function foundationConfiguration(schema) {
  const user = 'LOOKUP(USEREMAIL(), "Users", "email", "user_id")';
  const role = 'LOOKUP(USEREMAIL(), "Users", "email", "role")';
  const active = `AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(${role}, LIST("Admin", "Sales Manager", "Salesperson", "Read-only")))`;
  const admin = `AND(USERROLE() = "Admin", ${role} = "Admin")`;
  const writer = `AND(${active}, ${role} <> "Read-only")`;
  const ownLead = `OR([assigned_user_id] = ${user}, AND(ISBLANK([assigned_user_id]), [created_by_user_id] = ${user}))`;
  const leadScope = `OR(${admin}, ${ownLead})`;
  const customerScope = `OR(${admin}, [created_by_user_id] = ${user}, IN([customer_id], SELECT(Leads[customer_id], ${leadScope})))`;
  const modes = {
    Users: '"READ_ONLY"',
    Customers: `IF(AND(${writer}, OR(${admin}, [created_by_user_id] = ${user})), "ADDS_AND_UPDATES", "READ_ONLY")`,
    Leads: `IF(AND(${writer}, ${leadScope}), "ADDS_AND_UPDATES", "READ_ONLY")`,
    Activities: `IF(AND(${writer}, IN([lead_id], SELECT(Leads[lead_id], ${leadScope}))), "ADDS_ONLY", "READ_ONLY")`,
  };
  const filters = {
    // The Users filter avoids looking up Users from its own filter.
    Users: 'OR(USERROLE() = "Admin", AND([active] = TRUE, [email] = USEREMAIL()))',
    Customers: `AND(${active}, ${customerScope})`,
    Leads: `AND(${active}, ${leadScope})`,
    Activities: `AND(${active}, IN([lead_id], SELECT(Leads[lead_id], ${leadScope})))`,
  };
  const typeMap = { text: 'Text', integer: 'Number', boolean: 'Yes/No', timestamp: 'DateTime', date: 'Date', email: 'Email', phone: 'Text' };
  const tables = schema.tables.filter((table) => table.phase === 1).map((table) => ({
    name: table.name,
    securityFilter: filters[table.name],
    updatesAllowed: modes[table.name],
    columns: table.columns.map((field) => {
      const column = { name: field.name, type: field.references ? 'Ref' : field.enum ? 'Enum' : typeMap[field.type], required: Boolean(field.required) };
      if (field.references) column.referencedTable = field.references;
      if (field.enum) column.allowedValues = field.enum;
      if (field.name === table.key) Object.assign(column, { key: true, initialValue: 'UNIQUEID("UUID")', editableIf: 'FALSE', resetOnEdit: false });
      if (['requirement', 'note_internal', 'address'].includes(field.name)) column.type = 'LongText';
      if (field.name === 'created_by_user_id' || field.name === 'actor_user_id') Object.assign(column, { initialValue: user, editableIf: 'FALSE' });
      if (field.name === 'created_at' || field.name === 'occurred_at' || field.name === 'received_at') Object.assign(column, { initialValue: 'NOW()', editableIf: 'FALSE' });
      if (field.name === 'updated_at') Object.assign(column, { type: 'ChangeTimestamp', editableIf: 'FALSE', trackChanges: 'All editable columns' });
      if (table.name === 'Leads' && field.name === 'source') Object.assign(column, { initialValue: '"Manual"', editableIf: 'FALSE' });
      if (table.name === 'Leads' && field.name === 'external_id') column.editableIf = 'FALSE';
      if (table.name === 'Leads' && field.name === 'status') column.initialValue = '"New"';
      if (table.name === 'Leads' && field.name === 'priority') column.initialValue = '"Normal"';
      if (table.name === 'Leads' && field.name === 'customer_id') column.editableIf = 'NOT(IN([lead_id], Leads[lead_id]))';
      if (table.name === 'Leads' && field.name === 'assigned_user_id') Object.assign(column, {
        initialValue: user,
        editableIf: `AND(${active}, ${admin})`,
        validIf: 'SELECT(Users[user_id], AND([active] = TRUE, IN([role], LIST("Admin", "Sales Manager", "Salesperson"))))',
      });
      if (table.name === 'Activities' && field.name === 'customer_id') column.validIf = 'LIST([lead_id].[customer_id])';
      if (table.name === 'Activities' && field.name === 'activity_type') column.initialValue = '"Note"';
      return column;
    }),
  }));
  return {
    format: 'manual-configuration-reference',
    projectContext: 'personal-project',
    accountOwnership: 'personal-google-account',
    googleWorkspaceRequired: false,
    developmentMode: 'Prototype',
    requireSignIn: true,
    authenticationProvider: 'Google',
    allowAllSignedInUsers: false,
    offlineWrites: false,
    deploymentStatus: 'not-configured',
    notes: [
      'Start with the personal owner account, an active Admin row and the matching built-in AppSheet Admin role. Extra test users are optional until sharing is exercised.',
      'Set the built-in AppSheet Admin role only for approved administrators; an Admin value in Users alone does not grant administrative scope.',
      'Users administration remains in the restricted source workbook. The Users table is READ_ONLY for all app users.',
      'Managers have personal scope until reporting/team boundaries are confirmed. Only an approved administrator assigns across users.',
      'Customer creators retain access to their contact record after lead reassignment; access to the reassigned lead and its activities is removed.',
      'Read-only/Accounts users receive no broader reporting scope until that access is defined.',
      'AppSheet filters and write expressions require validation in the deployed editor; local tests do not execute the AppSheet expression engine.',
      'Editable_If is a form control, not a security boundary. Privileged field changes require a trusted service before production if table controls cannot enforce them.',
      'Activity actors initialized from USEREMAIL are operational attribution, not independently verified audit evidence.',
    ],
    tables,
    slices: [
      { name: 'My Leads', table: 'Leads', rowFilter: `[assigned_user_id] = ${user}` },
      { name: 'Follow-ups Today', table: 'Leads', rowFilter: 'AND(ISNOTBLANK([next_follow_up_at]), NOT(IN([status], LIST("Won", "Lost"))), DATE([next_follow_up_at]) = TODAY())' },
      { name: 'Overdue Follow-ups', table: 'Leads', rowFilter: 'AND(ISNOTBLANK([next_follow_up_at]), NOT(IN([status], LIST("Won", "Lost"))), DATE([next_follow_up_at]) < TODAY())' },
    ],
    views: [
      { name: 'Customers', source: 'Customers', type: 'Deck', label: 'customer_name' },
      { name: 'My Leads', source: 'My Leads', type: 'Deck', sortBy: 'next_follow_up_at', ascending: true },
      { name: 'All Leads', source: 'Leads', type: 'Table', showIf: `AND(${active}, ${admin})` },
      { name: 'Follow-ups Today', source: 'Follow-ups Today', type: 'Table' },
      { name: 'Overdue Follow-ups', source: 'Overdue Follow-ups', type: 'Table' },
      { name: 'Leads_Detail', source: 'Leads', type: 'Detail' },
      { name: 'Leads_Form', source: 'Leads', type: 'Form' },
      { name: 'Customers_Form', source: 'Customers', type: 'Form' },
      { name: 'Activities_Form', source: 'Activities', type: 'Form' },
      { name: 'Activity History', source: 'Activities', type: 'Table', sortBy: 'occurred_at', ascending: false },
    ],
    actions: [
      { name: 'Record Interaction', table: 'Leads', type: 'App: go to another view within this app', onlyIf: `AND(${writer}, ${leadScope})`, target: 'LINKTOFORM("Activities_Form", "lead_id", [lead_id], "customer_id", [customer_id])' },
    ],
    automations: [],
  };
}

export function expressionGuide(configuration) {
  const lines = [
    '# AppSheet foundation expressions', '',
    'Built from [the foundation configuration source](../scripts/foundation.mjs). Run `npm run build` after changes.', '',
    'Copy these settings into the AppSheet editor after connecting the workbook. The [JSON reference](../appsheet/foundation.json) is not an importable app definition. Expressions have not been run in a live AppSheet app.', '',
    'Require Google sign-in and allowlist sharing. Keep offline writes disabled. Assign the built-in Admin role only to approved administrators, and add a matching active Admin row to Users.', '',
    ...configuration.notes.map((note) => `- ${note}`), '',
  ];
  for (const table of configuration.tables) {
    lines.push(`## ${table.name}`, '', 'Security filter:', '', '```text', table.securityFilter, '```', '', 'Are updates allowed?:', '', '```text', table.updatesAllowed, '```', '');
  }
  lines.push('## Follow-up slices', '', 'Slices organize rows already permitted by security filters. They do not grant or restrict secure access. TODAY() follows the runtime local date; verify test devices use the selected project time zone.', '');
  for (const slice of configuration.slices) lines.push(`### ${slice.name}`, '', '```text', slice.rowFilter, '```', '');
  lines.push('## Column settings and actions', '', 'The JSON reference includes column types, keys, references, initial values, enum lists, views and the Record Interaction action. Apply column rules after reviewing inferred AppSheet types. Security filters, write modes, reference validation and separate-account tests are all required.', '',
    'The sales app must never be treated as the final authority for role changes, catalogue price changes, quotation finalization or messaging. Those operations stay disabled until their trusted authorization path is implemented.', '',
    'Official references: [table write modes](https://support.google.com/appsheet/answer/10106345), [built-in roles](https://support.google.com/appsheet/answer/10108128), [Editable_If limits](https://support.google.com/appsheet/answer/10107954).', '');
  return lines.join('\n');
}
