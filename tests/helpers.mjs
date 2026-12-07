import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export const schema = JSON.parse(readFileSync(new URL('../schema/workbook.json', import.meta.url), 'utf8'));

export function runtime(globals = {}) {
  const context = vm.createContext({ console: { log() {} }, ...globals });
  for (const file of ['Schema.gs', 'Validation.gs', 'Bootstrap.gs']) {
    vm.runInContext(readFileSync(new URL(`../apps-script/${file}`, import.meta.url), 'utf8'), context, { filename: file });
  }
  return context;
}

export function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

export function fixture() {
  const stamp = '2026-12-07T06:00:00.000Z';
  const tables = {
    Users: [
      { row: 2, values: { user_id: 'user-a', name: 'Sales A', email: 'sales-a@example.test', role: 'Salesperson', active: true } },
      { row: 3, values: { user_id: 'user-b', name: 'Sales B', email: 'sales-b@example.test', role: 'Salesperson', active: true } },
    ],
    Customers: [
      { row: 2, values: { customer_id: 'customer-a', customer_name: 'Example Contractor', phone_raw: '+91 90000 00000', phone_normalized: '+919000000000', created_by_user_id: 'user-a', created_at: stamp } },
      { row: 3, values: { customer_id: 'customer-b', customer_name: 'Example Dealer', created_by_user_id: 'user-b', created_at: stamp } },
    ],
    Leads: [{ row: 2, values: { lead_id: 'lead-a', source: 'Manual', customer_id: 'customer-a', assigned_user_id: 'user-a', status: 'New', priority: 'Normal', received_at: stamp, created_by_user_id: 'user-a', created_at: stamp } }],
    Activities: [{ row: 2, values: { activity_id: 'activity-a', customer_id: 'customer-a', lead_id: 'lead-a', activity_type: 'Note', actor_user_id: 'user-a', note_internal: 'Synthetic internal note', occurred_at: stamp, created_at: stamp } }],
  };
  return tables;
}

class FakeProtection {
  constructor(sheet, type) {
    this.sheet = sheet;
    this.type = type;
    this.description = '';
    this.editable = true;
    this.editors = [];
    this.domain = true;
  }
  canEdit() { return this.editable; }
  getDescription() { return this.description; }
  setDescription(value) { this.description = value; return this; }
  setWarningOnly(value) { this.warningOnly = value; return this; }
  addEditor(email) { if (!this.editors.includes(email)) this.editors.push(email); return this; }
  getEditors() { return this.editors.map((email) => ({ getEmail: () => email })); }
  removeEditors(editors) { this.editors = this.editors.filter((email) => !editors.some((editor) => editor.getEmail() === email)); return this; }
  canDomainEdit() { return this.domain; }
  setDomainEdit(value) { this.domain = value; return this; }
}

class FakeRange {
  constructor(sheet, row, column, rows, columns) { Object.assign(this, { sheet, row, column, rows, columns }); }
  getValues() {
    return Array.from({ length: this.rows }, (_, r) => Array.from({ length: this.columns }, (_, c) => this.sheet.values[this.row + r - 1]?.[this.column + c - 1] ?? ''));
  }
  getFormulas() {
    return Array.from({ length: this.rows }, (_, r) => Array.from({ length: this.columns }, (_, c) => this.sheet.formulas[`${this.row + r}:${this.column + c}`] || ''));
  }
  setValues(rows) {
    this.sheet.mutations++;
    rows.forEach((row, r) => row.forEach((value, c) => {
      this.sheet.values[this.row + r - 1] ||= [];
      this.sheet.values[this.row + r - 1][this.column + c - 1] = value;
    }));
    return this;
  }
  setBackground() { this.sheet.mutations++; return this; }
  setFontColor() { this.sheet.mutations++; return this; }
  setFontWeight() { this.sheet.mutations++; return this; }
  setNumberFormat(value) { this.sheet.formats[this.column] = value; return this; }
  setDataValidation(value) { this.sheet.validations[this.column] = value; return this; }
  protect() { const protection = new FakeProtection(this.sheet, 'RANGE'); this.sheet.protections.push(protection); return protection; }
}

export class FakeSheet {
  constructor(name, values = []) {
    Object.assign(this, { name, values: structuredClone(values), formulas: {}, formats: {}, validations: {}, protections: [], mutations: 0, maxRows: 100, maxColumns: 26 });
  }
  getLastRow() { return this.values.length; }
  getMaxRows() { return this.maxRows; }
  getMaxColumns() { return this.maxColumns; }
  getDataRange() { return new FakeRange(this, 1, 1, Math.max(this.values.length, 1), Math.max(...this.values.map((row) => row.length), 1)); }
  getRange(row, column, rows, columns) { return new FakeRange(this, row, column, rows, columns); }
  insertColumnsAfter(_column, count) { this.maxColumns += count; this.mutations++; }
  insertRowsAfter(_row, count) { this.maxRows += count; this.mutations++; }
  setFrozenRows(value) { this.frozenRows = value; this.mutations++; }
  getProtections(type) { return this.protections.filter((protection) => protection.type === type); }
  protect() { const protection = new FakeProtection(this, 'SHEET'); this.protections.push(protection); return protection; }
}

export function workbookHarness(tables = {}) {
  const sheets = new Map();
  for (const [name, records] of Object.entries(tables)) {
    const headers = schema.tables.find((table) => table.name === name).columns.map((column) => column.name);
    sheets.set(name, new FakeSheet(name, [headers, ...records.map((record) => headers.map((field) => record.values[field] ?? ''))]));
  }
  const workbook = {
    getOwner: () => ({ getEmail: () => 'owner@example.test' }),
    getSheetByName: (name) => sheets.get(name) || null,
    insertSheet(name) { const sheet = new FakeSheet(name); sheets.set(name, sheet); return sheet; },
  };
  const lock = { acquired: true, released: false, tryLock() { return this.acquired; }, releaseLock() { this.released = true; } };
  const state = { email: 'owner@example.test', flushed: 0 };
  const context = runtime({
    SpreadsheetApp: {
      getActiveSpreadsheet: () => workbook,
      ProtectionType: { SHEET: 'SHEET', RANGE: 'RANGE' },
      flush: () => { state.flushed++; },
      newDataValidation: () => {
        const rule = { setAllowInvalid(value) { this.allowInvalid = value; return this; },
          requireValueInList(values) { this.kind = 'enum'; this.values = values; return this; },
          requireCheckbox() { this.kind = 'boolean'; return this; },
          requireFormulaSatisfied(formula) { this.kind = 'formula'; this.formula = formula; return this; },
          build() { return this; } };
        return rule;
      },
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => state.email }) },
    LockService: { getDocumentLock: () => lock },
  });
  return { context, workbook, sheets, lock, state };
}
