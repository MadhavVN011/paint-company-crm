import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, plain, runtime } from './helpers.mjs';

const context = runtime();
const inspect = (tables) => plain(context.inspectRecords_(tables));

test('a customer can have multiple distinct enquiries without product details', () => {
  const tables = fixture();
  tables.Leads.push({ row: 3, values: { ...tables.Leads[0].values, lead_id: 'lead-b', source: 'IndiaMART', external_id: 'external-b' } });
  assert.deepEqual(inspect(tables), []);
});

test('a missing phone remains a valid manually captured customer', () => {
  const tables = fixture();
  delete tables.Customers[0].values.phone_normalized;
  delete tables.Customers[0].values.phone_raw;
  assert.deepEqual(inspect(tables), []);
});

for (const input of ['', 'abc', '+91abc9000000000', '9000000000', '++919000000000', '+0123456789', '+1234567890123456']) {
  test(`phone rejects invalid or ambiguous input ${JSON.stringify(input)}`, () => {
    assert.equal(context.normalizePhone_(input), null);
  });
}
test('phone normalizes international punctuation and the 00 prefix', () => {
  assert.equal(context.normalizePhone_('(+91) 90000-00000'), '+919000000000');
  assert.equal(context.normalizePhone_('0044 7700 900123'), '+447700900123');
});
test('national mobile input requires an explicit India country setting', () => {
  assert.equal(context.normalizePhone_('9000000000'), null);
  assert.equal(context.normalizePhone_('9000000000', 'IN'), '+919000000000');
  assert.equal(context.normalizePhone_('1000000000', 'IN'), null);
});
test('a numeric phone cell is rejected rather than silently coerced', () => {
  const tables = fixture();
  tables.Customers[0].values.phone_normalized = 919000000000;
  assert(inspect(tables).some((issue) => issue.column === 'phone_normalized' && issue.code === 'text_required'));
});
test('duplicate primary keys are reported', () => {
  const tables = fixture();
  tables.Leads.push({ ...tables.Leads[0], row: 3 });
  assert(inspect(tables).some((issue) => issue.code === 'duplicate_key'));
});
test('normalized duplicate sign-in emails cannot create ambiguous identities', () => {
  const tables = fixture();
  tables.Users[1].values.email = ' SALES-A@EXAMPLE.TEST ';
  const issues = inspect(tables);
  assert(issues.some((issue) => issue.code === 'duplicate_email'));
  assert(issues.some((issue) => issue.code === 'invalid_email'));
});
test('repeat IndiaMART event IDs are reported independently of customer phone', () => {
  const tables = fixture();
  Object.assign(tables.Leads[0].values, { source: 'IndiaMART', external_id: 'same-external-id' });
  tables.Leads.push({ row: 3, values: { ...tables.Leads[0].values, lead_id: 'lead-b', customer_id: 'customer-b' } });
  assert(inspect(tables).some((issue) => issue.code === 'duplicate_external_id'));
});
test('event IDs from different sources are not treated as the same enquiry', () => {
  const tables = fixture();
  Object.assign(tables.Leads[0].values, { source: 'IndiaMART', external_id: 'shared-id' });
  tables.Leads.push({ row: 3, values: { ...tables.Leads[0].values, lead_id: 'lead-b', source: 'Other' } });
  assert.deepEqual(inspect(tables), []);
});
test('missing referenced customer is reported', () => {
  const tables = fixture();
  tables.Leads[0].values.customer_id = 'missing-customer';
  assert(inspect(tables).some((issue) => issue.table === 'Leads' && issue.column === 'customer_id' && issue.code === 'missing_reference'));
});
test('activities cannot link a lead to a different customer', () => {
  const tables = fixture();
  tables.Activities[0].values.customer_id = 'customer-b';
  assert(inspect(tables).some((issue) => issue.code === 'lead_customer_mismatch'));
});
for (const change of [{ active: false }, { role: 'Read-only' }, { role: 'Unknown Role' }]) {
  test(`open lead assignment rejects ${JSON.stringify(change)}`, () => {
    const tables = fixture();
    Object.assign(tables.Users[0].values, change);
    assert(inspect(tables).some((issue) => issue.code === 'ineligible_assignee'));
  });
}
test('closed lead ownership preserves historical inactive users', () => {
  const tables = fixture();
  tables.Leads[0].values.status = 'Won';
  tables.Users[0].values.active = false;
  assert.deepEqual(inspect(tables), []);
});
test('real Dates and canonical UTC timestamp strings are valid', () => {
  for (const value of [new Date('2026-12-07T06:00:00Z'), '2026-12-07T06:00:00Z', '2026-12-07T06:00:00.123Z']) {
    assert.equal(context.crmValidDate_(value, false), true);
  }
});
test('impossible dates, locale strings and implicit time zones are rejected', () => {
  for (const value of ['2026-02-31T06:00:00.000Z', '07/12/2026', '2026-12-07T06:00:00', new Date('invalid')]) {
    assert.equal(context.crmValidDate_(value, false), false);
  }
  assert.equal(context.crmValidDate_('2026-02-29', true), false);
  assert.equal(context.crmValidDate_('2024-02-29', true), true);
});
test('unsafe integers, fractional paise, zero quantities and invalid discounts fail validation', () => {
  for (const value of [1.1, Number.MAX_SAFE_INTEGER + 1, '100']) {
    assert.equal(context.crmFieldError_(value, { type: 'integer' }), 'integer_required');
  }
  assert.equal(context.crmFieldError_(0, { type: 'integer', minimum: 1 }), 'below_minimum');
  assert.equal(context.crmFieldError_(-1, { type: 'integer', minimum: 0 }), 'below_minimum');
  assert.equal(context.crmFieldError_(10001, { type: 'integer', minimum: 0, maximum: 10000 }), 'above_maximum');
});
test('findings expose coordinates and codes without sensitive field values', () => {
  const tables = fixture();
  tables.Customers[0].values.phone_normalized = 'confidential-invalid-number';
  tables.Users[0].values.email = 'private-invalid-email';
  const findings = JSON.stringify(inspect(tables));
  assert(!findings.includes('confidential-invalid-number'));
  assert(!findings.includes('private-invalid-email'));
});
