/** Pure record validation shared by the workbook inspector and local tests. */
function crmBlank_(value) {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
}

/** National numbers are accepted only when a country has explicitly been supplied. */
function normalizePhone_(input, defaultCountry) {
  if (typeof input !== 'string' || !/^[+0-9 ().-]+$/.test(input)) return null;
  var value = input.replace(/[ ().-]/g, '');
  if (value.indexOf('00') === 0) value = '+' + value.slice(2);
  if (defaultCountry === 'IN' && /^[6-9]\d{9}$/.test(value)) value = '+91' + value;
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}

function crmValidDate_(value, dateOnly) {
  if (Object.prototype.toString.call(value) === '[object Date]') return !isNaN(value.getTime());
  if (typeof value !== 'string') return false;
  var pattern = dateOnly ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
  if (!pattern.test(value)) return false;
  var date = new Date(dateOnly ? value + 'T00:00:00.000Z' : value);
  if (isNaN(date.getTime())) return false;
  return dateOnly ? date.toISOString().slice(0, 10) === value :
    date.toISOString() === (value.length === 20 ? value.slice(0, -1) + '.000Z' : value);
}

function crmFieldError_(value, field) {
  if (crmBlank_(value)) return field.required ? 'required' : null;
  if (field.type === 'integer') {
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) return 'integer_required';
    if (field.minimum !== undefined && value < field.minimum) return 'below_minimum';
    if (field.maximum !== undefined && value > field.maximum) return 'above_maximum';
  } else if (field.type === 'boolean') {
    if (value !== true && value !== false) return 'boolean_required';
  } else if (field.type === 'timestamp' || field.type === 'date') {
    if (!crmValidDate_(value, field.type === 'date')) return 'invalid_date';
  } else {
    if (typeof value !== 'string') return 'text_required';
    if (field.type === 'email' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value !== value.trim().toLowerCase())) return 'invalid_email';
    if (field.type === 'phone' && normalizePhone_(value) !== value) return 'invalid_phone';
  }
  if (field.enum && field.enum.indexOf(value) === -1) return 'invalid_enum';
  return null;
}

/** Records carry sheet row numbers. Findings never include customer field values. */
function inspectRecords_(tables) {
  var issues = [];
  var indexes = Object.create(null);
  function issue(table, row, column, code) {
    issues.push({ table: table, row: row, column: column, code: code });
  }
  CRM_SCHEMA.tables.forEach(function (table) {
    var records = tables[table.name] || [];
    var index = Object.create(null);
    indexes[table.name] = index;
    records.forEach(function (entry) {
      table.columns.forEach(function (field) {
        var error = crmFieldError_(entry.values[field.name], field);
        if (error) issue(table.name, entry.row, field.name, error);
      });
      var key = entry.values[table.key];
      if (typeof key === 'string' && !crmBlank_(key)) {
        if (key !== key.trim()) issue(table.name, entry.row, table.key, 'invalid_key_whitespace');
        if (Object.prototype.hasOwnProperty.call(index, key)) issue(table.name, entry.row, table.key, 'duplicate_key');
        else index[key] = entry;
      }
    });
  });
  CRM_SCHEMA.tables.forEach(function (table) {
    (tables[table.name] || []).forEach(function (entry) {
      table.columns.forEach(function (field) {
        var value = entry.values[field.name];
        if (field.references && !crmBlank_(value) && !Object.prototype.hasOwnProperty.call(indexes[field.references], value)) {
          issue(table.name, entry.row, field.name, 'missing_reference');
        }
      });
    });
  });
  var emails = Object.create(null);
  (tables.Users || []).forEach(function (entry) {
    if (typeof entry.values.email !== 'string') return;
    var email = entry.values.email.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(emails, email)) issue('Users', entry.row, 'email', 'duplicate_email');
    emails[email] = true;
  });
  var external = Object.create(null);
  (tables.Leads || []).forEach(function (entry) {
    var lead = entry.values;
    if (!crmBlank_(lead.external_id)) {
      var eventKey = JSON.stringify([lead.source, lead.external_id]);
      if (external[eventKey]) issue('Leads', entry.row, 'external_id', 'duplicate_external_id');
      external[eventKey] = true;
    }
    var assignee = indexes.Users[lead.assigned_user_id];
    if (assignee && ['Won', 'Lost'].indexOf(lead.status) === -1 && (assignee.values.active !== true || ['Admin', 'Sales Manager', 'Salesperson'].indexOf(assignee.values.role) === -1)) {
      issue('Leads', entry.row, 'assigned_user_id', 'ineligible_assignee');
    }
  });
  ['Activities', 'Quotations'].forEach(function (name) {
    (tables[name] || []).forEach(function (entry) {
      var lead = indexes.Leads[entry.values.lead_id];
      if (lead && lead.values.customer_id !== entry.values.customer_id) issue(name, entry.row, 'customer_id', 'lead_customer_mismatch');
    });
  });
  return issues;
}
