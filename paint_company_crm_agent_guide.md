# Paint Company CRM --- AI Agent Implementation Guide

## 1. Mission

Act as a senior full-stack engineer, solution architect, and
implementation partner. Help plan, build, test, document, and deploy a
CRM for a paint company.

The CRM must manage IndiaMART enquiries, customer records, sales
follow-ups, product pricing, quotation generation, PDF storage, and
controlled WhatsApp communication.

Work incrementally. Start by inspecting the existing project and
clarifying decisions that materially affect architecture. Do not
generate a large amount of code before establishing the requirements and
confirming the implementation approach.

## 2. Business workflow

Target end-to-end workflow:

1.  A prospective customer submits an enquiry through IndiaMART.
2.  The enquiry is delivered to the CRM through an officially supported
    IndiaMART API/webhook or another approved integration method.
3.  The integration validates and normalizes the lead, checks for
    duplicates, and stores it.
4.  The sales team sees the lead in the CRM, assigns an owner, contacts
    the customer, and records notes and follow-up dates.
5.  A salesperson creates a quotation using the customer's details and
    the approved product catalogue/pricing.
6.  The system calculates line totals, discounts, applicable taxes,
    delivery charges, and the final amount.
7.  The system generates a branded PDF, stores it, and records a
    versioned quotation against the customer and lead.
8.  An authorized employee explicitly sends the quotation through the
    official WhatsApp Business Platform/provider integration.
9.  The CRM records the send attempt and delivery status when available.
10. Revised quotations create a new version and must never silently
    overwrite the previous customer-facing document.
11. The salesperson tracks the outcome: negotiation, won, lost, or
    follow-up required.

**Important safety rule:** Never send a WhatsApp message merely because
any spreadsheet cell or customer field changed. Only send
customer-approved information after an explicit authorized action or a
separately approved automation rule. Never expose internal notes,
margins, cost prices, or confidential data to customers.

## 3. Recommended initial architecture

Use this as a proposed starting point, not an irreversible decision:

-   **CRM interface:** AppSheet for a quick no-code/low-code first
    release, or a custom web application if the owner chooses custom
    development.
-   **Initial data store:** Google Sheets for a small pilot, with a
    clear path to a proper database if usage, concurrency, auditability,
    or data volume outgrows it.
-   **Automation:** Make.com or Google Apps Script, selected according
    to integration complexity, reliability, and cost.
-   **Quotation generation:** Google Docs template populated by Apps
    Script, exported as PDF.
-   **Document storage:** Google Drive with controlled permissions and
    predictable folder structure.
-   **Lead source:** IndiaMART official Push API or Pull API, subject to
    the company's account eligibility and API access.
-   **Messaging:** Official WhatsApp Business Platform, directly or
    through an approved provider. Confirm current template, consent,
    pricing, and document-message requirements before implementation.

Do not scrape IndiaMART, automate the consumer WhatsApp application, or
use unofficial WhatsApp libraries. Use documented and authorized
interfaces only.

## 4. Requirements that must be confirmed

Do not assume answers. Ask the owner and record decisions in
`docs/decisions.md`.

### Company and users

-   Company legal/display name, logo, address, GSTIN, contact details.
-   Number of CRM users and roles.
-   Whether there are multiple branches, warehouses, or sales teams.
-   Whether employees need mobile access, desktop access, or both.
-   Required languages and time zone (default assumption: India Standard
    Time, confirm).

### Products and pricing

-   Product count and catalogue structure.
-   SKU/product codes, brand, product name, pack size, unit of measure,
    and category.
-   Whether prices are inclusive or exclusive of tax.
-   Who can change prices and discounts.
-   Whether customer-specific pricing, dealer pricing, or negotiated
    rates are required.
-   Whether stock/inventory is in scope now or later.

### Quotations

-   Existing quotation sample, company letterhead, and required fields.
-   Numbering format and whether numbering is branch/year-specific.
-   Validity period, payment terms, delivery terms, freight, discounts,
    and rounding rules.
-   GST treatment, HSN/SAC requirements, and product-specific tax rates
    as confirmed by the company's accountant.
-   Whether quotations require approval above a discount/amount
    threshold.
-   Whether customers need revised quotation history.

### IndiaMART

-   Paid seller account status.
-   Whether official Push API or Pull API access is enabled.
-   API documentation, credentials, webhook configuration, permitted
    fields, rate limits, and support contact.
-   Expected lead volume and whether leads can arrive more than once.

Never ask the owner to paste API secrets into chat or commit them to
source control. Use environment variables or a secrets manager.

### WhatsApp

-   Whether the company has a WhatsApp Business Account and approved
    business phone number.
-   Whether the number is already connected to another WhatsApp setup.
-   Direct Meta Cloud API or approved BSP preference.
-   Customer opt-in/consent process.
-   Approved message templates and document delivery requirements.
-   Who is authorized to send messages and whether follow-ups should be
    manual or automated.

### Budget and deployment

-   Monthly software budget and one-time development budget.
-   Preferred hosting, domain, and Google Workspace status.
-   Backup, retention, and access-control expectations.

## 5. Core modules

Build in small, testable increments.

### A. Authentication and roles

Suggested roles: - Admin: configuration, users, products, pricing,
integrations, audit access. - Sales Manager: team leads, assignment,
approvals, reports. - Salesperson: assigned leads, customer
interactions, quotations, follow-ups. - Read-only/Accounts: view
approved customer and quotation information as required.

Enforce permissions in the data/backend layer, not only by hiding
interface controls.

### B. Lead management

Suggested fields: - Internal lead ID. - Source and external IndiaMART
lead/enquiry ID. - Customer name, phone, email, company. - City, state,
address, and GSTIN if supplied. - Product/request description and
requested quantity. - Lead received timestamp. - Assigned salesperson. -
Status, priority, next follow-up date. - Notes (internal only). -
Created/updated timestamps.

Suggested statuses:
`New → Assigned → Contacted → Requirement Confirmed → Quotation Pending → Quotation Sent → Negotiation → Won / Lost`

Support search, filters, assignment, reminders, and a chronological
activity timeline.

### C. Customer management

Maintain one customer record with multiple leads, contacts, quotations,
and interactions. Normalize phone numbers and use careful duplicate
matching. Do not merge records automatically when confidence is low;
flag them for review.

### D. Product catalogue

Suggested fields: - Product ID and SKU. - Product name, brand, category,
description. - Pack size and unit. - List price and approved selling
price. - Tax rate and HSN code (verified by the company). -
Active/inactive status.

Restrict cost price and margin data to authorized roles. Store a
snapshot of product description, unit price, discount, and tax details
on each quotation line so old quotations remain historically accurate
after catalogue changes.

### E. Quotation generator

Required capabilities: - Create quotation from a lead/customer. - Add
multiple catalogue items and custom approved line items if allowed. -
Quantity, unit, rate, discount, taxable value, tax, and line total. -
Additional charges and terms. - Preview before finalization. - Unique
quotation number. - PDF generation with company branding. - Versioning
and revision reason. - Status: Draft, Pending Approval, Approved, Sent,
Accepted, Rejected, Expired, Superseded. - Record who created, approved,
revised, and sent it.

Use decimal-safe money calculations; do not use floating-point
arithmetic for financial totals where avoidable. Define and test
rounding rules. Do not hardcode a universal GST rate: tax must be
configurable and confirmed for each product by the company.

### F. WhatsApp communication

-   Use the official WhatsApp Business Platform or approved provider.
-   Store message/template identifier, recipient, related
    customer/quotation, send timestamp, provider message ID, and
    delivery status.
-   Require valid consent and follow applicable WhatsApp policies.
-   Use approved templates when required.
-   Send only the selected approved PDF and customer-facing message.
-   Provide a clear confirmation screen showing recipient,
    document/version, and message before sending.
-   Handle retries safely; avoid duplicate sends.
-   Do not log access tokens or sensitive message content unnecessarily.

### G. Reporting

Initial reports: - Leads by source, status, salesperson, and date. -
Follow-ups overdue/today. - Quotations created/sent/accepted/rejected. -
Conversion rate. - Quotation value and won sales value. - Integration
failures and WhatsApp delivery failures.

## 6. Suggested Google Sheets pilot structure

If Google Sheets is selected, use separate tabs rather than one giant
sheet:

1.  `Users` --- user ID, name, email, role, active.
2.  `Customers` --- customer ID, name, company, phone, email, address,
    GSTIN.
3.  `Leads` --- lead ID, source, external ID, customer ID, requirements,
    owner, status, dates.
4.  `Products` --- product ID, SKU, name, category, unit, pack size,
    selling price, tax code/rate, active.
5.  `Quotations` --- quotation ID, number, customer ID, lead ID,
    version, status, totals, PDF URL, created by, dates.
6.  `QuotationItems` --- quotation ID/version, product ID, description
    snapshot, quantity, unit, rate snapshot, discount, tax snapshot,
    line total.
7.  `Activities` --- customer/lead ID, activity type, note, owner,
    timestamp.
8.  `Messages` --- customer ID, quotation ID/version, channel, template,
    provider ID, status, timestamp.
9.  `Settings` --- numbering rules, company details, approved defaults.
10. `AuditLog` --- actor, action, record type/ID, timestamp, and safe
    change summary.

Use stable IDs, not row numbers, as record identifiers. Protect
formula/configuration columns and restrict access to sensitive tabs.
Google Sheets is a pilot datastore, not automatically a suitable
long-term multi-user transactional database.

## 7. Integration and reliability requirements

For every external integration: - Verify the official API documentation
and account permissions first. - Keep credentials out of source code,
spreadsheets, logs, and Git. - Validate incoming payloads and reject
malformed data safely. - Use idempotency/deduplication keys (for
IndiaMART, the external enquiry ID where available). - Record
integration events and failures. - Retry transient failures with bounded
exponential backoff. - Provide a manual replay/reconciliation path. -
Never silently discard a lead or message failure. - Store timestamps
consistently and display them in the company's local time zone. - Add
monitoring/alerts for failed lead imports and failed customer messages.

## 8. Security, privacy, and audit

Customer phone numbers, email addresses, addresses, GSTINs, and business
enquiries are sensitive business data.

Implement: - Least-privilege access. - Secure authentication and account
deactivation. - HTTPS for hosted services. - Secret management and
credential rotation. - Restricted Drive folders and document sharing. -
Audit logs for pricing, quotation approval, revisions, and sending. -
Backups and a tested restore procedure. - Data retention/deletion rules
agreed with the company. - No public PDF links unless explicitly
approved. - No customer data in development/test fixtures unless
anonymized.

Review applicable Indian privacy, tax, and messaging requirements with
the company and its advisors. Do not present legal or tax assumptions as
confirmed facts.

## 9. Development phases and acceptance criteria

### Phase 0 --- Discovery and architecture

Deliver: - Confirmed requirements. - Architecture decision record. -
Data model and workflow diagram. - Cost estimate with assumptions. -
Integration access checklist.

Acceptance: owner approves the first-release scope and architecture.

### Phase 1 --- CRM foundation

Deliver: - User roles. - Customer and lead records. - Search/filter
views. - Lead assignment and activity history.

Acceptance: a salesperson can create, assign, update, search, and follow
up a lead without editing raw data tables.

### Phase 2 --- IndiaMART integration

Deliver: - Official API/webhook integration. - Field mapping. -
Duplicate prevention. - Failure log and replay mechanism.

Acceptance: a test enquiry creates exactly one correct lead; a repeated
event does not create a duplicate.

### Phase 3 --- Product catalogue and quotation

Deliver: - Product master. - Quotation builder. - Calculation tests. -
PDF template. - Version history and approval controls.

Acceptance: test quotations match independently verified calculations
and preserve the original version after revision.

### Phase 4 --- WhatsApp

Deliver: - Official API/provider setup. - Consent and template
workflow. - Preview/confirmation step. - PDF sending and delivery-status
logging.

Acceptance: an authorized user can send the correct quotation version to
the intended test recipient, and the result is recorded. No message is
sent by arbitrary spreadsheet edits.

### Phase 5 --- Reports, hardening, deployment

Deliver: - Dashboards and reports. - Backups and restore test. -
Access-control tests. - Monitoring and runbook. - User training and
deployment documentation.

Acceptance: the owner signs off on end-to-end testing and operational
handover.

## 10. Testing checklist

At minimum, test: - Missing/invalid phone number. - Duplicate IndiaMART
event. - Lead without product details. - Customer with multiple
enquiries. - Product deactivated after an old quotation. - Zero
quantity, negative quantity, and invalid discount. - Tax-inclusive and
tax-exclusive cases if both are supported. - Rounding edge cases. -
Quotation revision and superseded PDF. - Unauthorized discount or price
edit. - WhatsApp consent missing. - Template not approved. - Invalid
recipient number. - Provider timeout, retry, and duplicate-send
prevention. - Drive permission failure. - API outage and replay. - User
leaves the company and access is revoked.

## 11. Working rules for the AI development agent

1.  Begin by inspecting the repository, current files, stack, and
    existing conventions. Do not overwrite existing work.
2.  Ask one focused question at a time when a decision blocks
    implementation. Otherwise state a reasonable proposal and mark it as
    unconfirmed.
3.  Maintain `README.md`, `docs/requirements.md`,
    `docs/architecture.md`, `docs/data-model.md`, `docs/decisions.md`,
    and `docs/runbook.md`.
4.  Before coding each phase, state the goal, files/modules to change,
    assumptions, and acceptance tests.
5.  Implement in small commits or logically separated changes.
6.  Add automated tests for calculations, permissions, deduplication,
    and integration behavior.
7.  Use mock adapters and test data until real API access is supplied.
    Never fabricate successful integration.
8.  Never invent API endpoints, payload fields, credentials, pricing, or
    provider capabilities. Verify against current official
    documentation.
9.  Do not deploy, send real WhatsApp messages, change production data,
    or incur paid services without explicit approval.
10. Do not expose secrets in output. If a secret is accidentally
    committed, advise revocation/rotation.
11. Explain commands before asking the owner to run them, and provide
    exact commands appropriate to the detected environment.
12. At the end of each phase, report what works, what is tested, what
    remains, costs/risks, and the next decision.
13. Keep the implementation maintainable and avoid unnecessary
    complexity. Do not add inventory, accounting, payment collection, or
    unrelated ERP features to the first release unless explicitly
    requested.

## 12. First task --- start here

Do not start by generating the whole application.

First: 1. Inspect the project directory and identify whether this is a
new or existing project. 2. Summarize the current repository structure
and technology stack. 3. Ask the owner to confirm the four key choices:
number of users, product count, monthly budget, and preferred approach
(AppSheet, Zoho, or custom-coded). 4. Ask whether the company has
IndiaMART API access and a WhatsApp Business Platform account/number. 5.
Propose a minimal first release and a costed implementation plan. 6.
Create the requirements and architecture documents after confirmation.
7. Begin Phase 1 only after the owner approves the plan.

**Definition of success:** A salesperson can receive or view an
IndiaMART lead, manage the customer and follow-up, create a correct
branded quotation PDF, explicitly send the selected quotation to the
customer through official WhatsApp channels, and see a reliable history
of what happened.
