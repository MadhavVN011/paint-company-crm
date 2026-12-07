# Requirements

Status: personal project using the confirmed AppSheet + Google Sheets approach. Local Phase 1 development is authorized. Use synthetic customer/company details and mock external adapters until actual services are configured.

## Personal prototype scope

Start with one personal Google account as workbook owner and active Admin. That account can create customers/leads, search records, record interactions and schedule follow-ups. Google Workspace, company procurement and contractor budgeting are not prerequisites. Extra users, manager/team rules and production company details are deferred until needed.

The roles below describe the CRM being built. Multi-user access checks are required before sharing; the solo prototype can be exercised with its owner account first. Service availability and paid feature requirements remain separate from project ownership.

## Phase 1: usable CRM foundation

- Require sign-in and an explicit list of authorized users.
- Admin manages configuration and user access. Manager assigns and reviews team leads. Salesperson works on permitted leads. Accounts/read-only access is added only when its scope is defined.
- Create a customer independently of a lead; allow multiple enquiries per customer.
- Store raw and normalized phone values. Flag ambiguous customer matches for review; do not automatically merge by name or phone alone.
- Create manual leads; retain source and optional external enquiry ID for later imports.
- Search/filter by customer, requirement, source, status, owner, and follow-up date.
- Assign only to active authorized users; salespeople cannot change their own role or elevate their access.
- Record notes and follow-up activities with actor and timestamp; show chronological history.
- Show today's and overdue follow-ups, excluding closed leads.
- Restrict shared customers, related activities, and child records consistently with lead access.
- Disable hard deletion for normal CRM users; define controlled correction/archive procedures.

Proposed lead statuses: New, Assigned, Contacted, Requirement Confirmed, Quotation Pending, Quotation Sent, Negotiation, Won, Lost. Moving to a status does not itself send a message or finalize a quotation.

## Phase 1 acceptance

1. An invited salesperson creates a customer and lead without editing Sheets directly.
2. Before sharing, an approved administrator assigns a lead to an active salesperson; another salesperson cannot retrieve its protected data after sync. Manager-wide assignment can be added after team rules are defined.
3. The salesperson finds it by search/filter, records an interaction, updates status, and schedules a follow-up.
4. The follow-up appears on the correct local date; its activity history identifies the actor.
5. A read-only, inactive, or uninvited account cannot perform unauthorized changes.
6. Before sharing, role changes, reassignment and concurrent edits are exercised using separate test accounts; record limitations in the project acceptance notes.

## Later milestones

| Phase | Required outcome | Acceptance evidence |
| --- | --- | --- |
| 2: IndiaMART | Official import, normalization, duplicate protection, failure/replay log | One enquiry produces one lead; replay and concurrent retries do not duplicate it |
| 3: Quotations | Approved catalogue, exact money calculations, preview, private PDF, revisions and approval | Verified arithmetic; prior issued PDF and line snapshots survive revisions/catalogue edits |
| 4: WhatsApp | Consent, approved template when required, recipient/version/message preview, explicit authorized send, delivery log | Correct test document sent once; missing consent/authority denied; uncertain provider result reconciled |
| 5: Operations | Reports, access checks, backup/restore, monitoring, usage notes | End-to-end project checks and successful isolated restore |

## Quotation and messaging constraints

Use explicit synthetic tax, HSN, rounding, freight and approval settings for test quotations. Real customer-facing quotations require verified business/accounting settings. No universal GST rate is assumed.

Calculations must use exact scaled values or a reviewed decimal implementation. AppSheet/Sheets formulas may provide draft previews; they are not the authoritative issued total. The quotation service recomputes totals from approved snapshots before PDF generation.

Issued revisions preserve customer/company details, terms, line descriptions, rates, taxes, totals, and a distinct private PDF. A revision reason is required. An issued record is never edited in place.

Only a confirmed, approved quotation version can be selected for sending. Neither a spreadsheet edit, status change, import, nor PDF generation authorizes messaging. Internal notes, cost prices, and margins are excluded from customer documents and messages.

## Outside the initial release

Inventory, warehouse accounting, payment collection, ERP features, scraping, consumer WhatsApp automation, and unapproved messaging automation.
