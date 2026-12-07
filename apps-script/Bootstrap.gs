/** Bound-workbook setup only. No web handlers, triggers, or provider calls. */
function previewPilotSetup() {
  var result = crmSnapshot_(crmWorkbook_());
  var report = { ok: result.issues.length === 0, plan: result.plan, issues: result.issues };
  console.log(JSON.stringify(report));
  return report;
}

function inspectPilotWorkbook() {
  var snapshot = crmSnapshot_(crmWorkbook_());
  var report = {
    ok: snapshot.issues.length === 0,
    missingTables: snapshot.plan.filter(function (item) { return item.action !== 'keep'; }).map(function (item) { return item.table; }),
    rowCounts: Object.keys(snapshot.records).reduce(function (counts, name) { counts[name] = snapshot.records[name].length; return counts; }, {}),
    issues: snapshot.issues
  };
  report.ok = report.ok && report.missingTables.length === 0;
  console.log(JSON.stringify(report));
  return report;
}

function initializePilotWorkbook() {
  var workbook = crmWorkbook_();
  var lock = LockService.getDocumentLock();
  if (!lock || !lock.tryLock(5000)) throw new Error('Workbook setup is already running, or the script is not bound to a workbook.');
  try {
    var snapshot = crmSnapshot_(workbook);
    if (snapshot.issues.length) throw new Error('Preflight failed: ' + JSON.stringify(snapshot.issues));
    var operator = Session.getEffectiveUser().getEmail();
    if (!operator) throw new Error('A signed-in workbook administrator is required.');
    operator = operator.trim().toLowerCase();
    var owner = workbook.getOwner();
    if (!owner || owner.getEmail().trim().toLowerCase() !== operator) {
      throw new Error('Only the workbook owner can initialize this pilot. Shared-drive setup is not supported yet.');
    }
    snapshot.plan.forEach(function (item) {
      var definition = CRM_SCHEMA.tables.filter(function (table) { return table.name === item.table; })[0];
      var sheet = workbook.getSheetByName(item.table) || workbook.insertSheet(item.table);
      var columns = definition.columns.length;
      if (sheet.getMaxColumns() < columns) sheet.insertColumnsAfter(sheet.getMaxColumns(), columns - sheet.getMaxColumns());
      if (sheet.getMaxRows() < 2) sheet.insertRowsAfter(sheet.getMaxRows(), 2 - sheet.getMaxRows());
      if (item.action !== 'keep') sheet.getRange(1, 1, 1, columns).setValues([definition.columns.map(function (field) { return field.name; })]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, columns).setBackground('#163d34').setFontColor('#ffffff').setFontWeight('bold');
      definition.columns.forEach(function (field, index) {
        var range = sheet.getRange(2, index + 1, sheet.getMaxRows() - 1, 1);
        // Preserve existing values; formatting and validation apply to the current grid only.
        range.setNumberFormat(['text', 'email', 'phone'].indexOf(field.type) !== -1 ? '@' : field.type === 'integer' ? '0' : field.type === 'date' ? 'yyyy-mm-dd' : field.type === 'timestamp' ? 'yyyy-mm-dd hh:mm:ss' : 'General');
        var rule = SpreadsheetApp.newDataValidation().setAllowInvalid(false);
        if (field.enum) range.setDataValidation(rule.requireValueInList(field.enum, true).build());
        else if (field.type === 'boolean') range.setDataValidation(rule.requireCheckbox().build());
        else if (field.type === 'integer') {
          var address = crmColumn_(index + 1) + '2';
          var checks = ['ISNUMBER(' + address + ')', address + '=INT(' + address + ')', 'ABS(' + address + ')<=9007199254740991'];
          if (field.minimum !== undefined) checks.push(address + '>=' + field.minimum);
          if (field.maximum !== undefined) checks.push(address + '<=' + field.maximum);
          range.setDataValidation(rule.requireFormulaSatisfied('=OR(ISBLANK(' + address + '),AND(' + checks.join(',') + '))').build());
        }
      });
      crmProtect_(sheet, definition, operator);
    });
    SpreadsheetApp.flush();
    return inspectPilotWorkbook();
  } finally {
    lock.releaseLock();
  }
}

function crmWorkbook_() {
  var workbook = SpreadsheetApp.getActiveSpreadsheet();
  if (!workbook) throw new Error('Open this script from Extensions > Apps Script in the target pilot workbook.');
  return workbook;
}

function crmColumn_(number) {
  var result = '';
  while (number > 0) {
    number--;
    result = String.fromCharCode(65 + number % 26) + result;
    number = Math.floor(number / 26);
  }
  return result;
}

/** Preflight every managed tab before writing any header or changing formatting. */
function crmSnapshot_(workbook) {
  var records = Object.create(null);
  var issues = [];
  var plan = [];
  CRM_SCHEMA.tables.forEach(function (table) {
    var sheet = workbook.getSheetByName(table.name);
    var item = { table: table.name, action: !sheet ? 'create' : sheet.getLastRow() === 0 ? 'initialize' : 'keep' };
    plan.push(item);
    records[table.name] = [];
    if (!sheet) return;
    var protections = sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET).concat(sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE));
    if (protections.some(function (protection) { return !protection.canEdit(); })) {
      issues.push({ table: table.name, row: 1, column: '', code: 'protected_by_another_editor' });
    }
    if (item.action === 'initialize') return;
    var range = sheet.getDataRange();
    var values = range.getValues();
    var formulas = range.getFormulas();
    var headers = table.columns.map(function (field) { return field.name; });
    if (values[0].length !== headers.length || headers.some(function (name, index) { return values[0][index] !== name; })) {
      issues.push({ table: table.name, row: 1, column: '', code: 'header_mismatch' });
      return;
    }
    values.forEach(function (row, index) {
      formulas[index].forEach(function (formula, column) {
        if (formula) issues.push({ table: table.name, row: index + 1, column: headers[column], code: 'worksheet_formula_not_allowed' });
      });
      if (index === 0 || row.every(crmBlank_)) return;
      var record = Object.create(null);
      headers.forEach(function (header, column) { record[header] = row[column]; });
      records[table.name].push({ row: index + 1, values: record });
    });
  });
  return { plan: plan, records: records, issues: issues.concat(inspectRecords_(records)) };
}

function crmProtect_(sheet, definition, operator) {
  var type = definition.protection === 'sheet' ? SpreadsheetApp.ProtectionType.SHEET : SpreadsheetApp.ProtectionType.RANGE;
  var description = 'CRM managed ' + definition.protection + ': ' + definition.name;
  var existing = sheet.getProtections(type).filter(function (protection) { return protection.getDescription() === description; });
  var protection = existing[0] || (definition.protection === 'sheet' ? sheet.protect() : sheet.getRange(1, 1, 1, definition.columns.length).protect());
  protection.setDescription(description).setWarningOnly(false);
  protection.addEditor(operator);
  protection.removeEditors(protection.getEditors().filter(function (editor) { return editor.getEmail() !== operator; }));
  if (protection.canDomainEdit()) protection.setDomainEdit(false);
}
