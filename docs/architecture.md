# Pilot architecture

Status: AppSheet + Google Sheets confirmed; local Phase 1 development authorized. Live account configuration and acceptance are pending.

## Components

| Component | Proposed responsibility | Implementation status |
| --- | --- | --- |
| AppSheet | Signed-in CRM forms, lists, role-scoped data, follow-ups, explicit actions | Local configuration reference and copyable expressions; not deployed |
| Google Sheets | Separate related tabs with stable keys | Schema-driven initializer and CSV templates; no live workbook |
| Apps Script | Owner-only workbook bootstrap and read-only integrity checks; later import and quotations | Bootstrap/validation implemented and tested with local adapters; provider processing not implemented |
| Google Docs + restricted Drive | Later branded template and versioned private PDFs | Use synthetic branding first; live details/access pending |
| IndiaMART official interface | Lead ingestion after account/documentation verification | Unverified |
| WhatsApp Business Platform/BSP | Explicit authorized document delivery after provider verification | Unverified |

The personal Google account owns the workbook, bound script and AppSheet prototype. Google Workspace is optional. Start with the owner alone and synthetic records. If test users are added, invite them to AppSheet without granting direct workbook/script access. Review source access mode and licensing when configuring sharing or deployment. [AppSheet individual-account and prototype support](https://about.appsheet.com/pricing/).

## Workflow

```mermaid
flowchart TD
    Manual[Signed-in owner or invited tester: manual enquiry] --> CRM[AppSheet CRM]
    CRM --> Data[(Google Sheets)]
    Official[Official IndiaMART API: Phase 2] --> Import[Validate, deduplicate, record outcome]
    Import --> Data
    Data --> Quote[Approved catalogue and quotation draft: Phase 3]
    Quote --> Preview[Recalculate and preview]
    Preview --> Approval[Required approval and finalization]
    Approval --> PDF[Versioned PDF in restricted Drive]
    PDF --> Confirm[Authorized user confirms recipient, version, message: Phase 4]
    Confirm --> Sender[Trusted sender validates authority and consent]
    Sender --> WA[Official WhatsApp provider]
    WA --> Events[Delivery and reconciliation records]
    Events --> Data
```

## Access boundaries

Require authentication, explicit app sharing, active-user checks, and table security filters. A sales user must not receive another salesperson's restricted rows, including child activities and quotation lines. Slices, hidden columns, and display expressions are presentation tools, not security boundaries. Google documents that security filters require Core or above and are not a complete security solution: [security filters](https://support.google.com/appsheet/answer/10104488), [filters versus slices](https://support.google.com/appsheet/answer/10104706).

Keep Users and Settings administration out of the sales editing surface. Treat role and pricing changes as privileged operations. Test writes as well as reads; if AppSheet + Sheets cannot enforce a required permission at the data/backend layer, stop that operation from shipping and implement a trusted service or revise the architecture.

Do not store confidential cost/margin data in tables distributed to sales devices. PDFs use an explicit allowlist of customer-facing snapshot fields. Drive files remain private; recipient delivery must use a provider-supported authorized upload or another explicitly approved access method.

## Concurrency and reliability

Sheets is a pilot datastore with no database-enforced unique constraints or multi-table transactions. AppSheet and Apps Script must not compete as writers for a system-controlled record. Disable offline writes to approval, numbering, and sending operations.

In Phase 2, one controlled import service owns imported event IDs and lead creation. It checks external IDs under a lock, records recoverable progress, and rechecks on replay. Apps Script locks only coordinate cooperating script executions; they do not lock out AppSheet or manual sheet edits. [Google LockService reference](https://developers.google.com/apps-script/reference/lock/lock-service).

In Phase 3, one service owns quotation finalization/number allocation and finalized rows. Persist recovery steps for PDF creation and multi-tab writes; do not claim atomic commits. In Phase 4, a trusted sender owns provider calls and idempotency. A timeout after submission is an uncertain result requiring reconciliation before resend.

Request authentication between AppSheet and any privileged service must be designed and verified before those services ship. A row containing a user's email or a boolean confirmation is not sufficient evidence of an authorized send.

Move to a transactional database when concurrency, access requirements, audit guarantees, or measured sync performance exceed what the pilot can reliably support. User/product volume and acceptable performance are still open decisions.
