# Implementation plan and estimate

Status: local Phase 1 work authorized by the owner's instruction to continue. AppSheet + Google Sheets has been selected. User/product counts, budget, licences, and integration availability are unknown. No services have been purchased; the estimates below remain unconfirmed.

## Minimal release and phased work

Estimates below are planning allowances for one experienced implementer, including configuration, verification, and handover. They are not fixed-price quotes or guaranteed delivery dates. Account approvals and owner review add elapsed time.

| Phase | Goal and assets to change | Estimated effort | Acceptance / dependency |
| --- | --- | --- | --- |
| 0 | Requirements, architecture, decisions, schema templates and access checklist in this repository | 4–8 hours | Owner approves first milestone, scale, budget and plan |
| 1 | Configure AppSheet users, customer/lead forms, assignment, follow-ups, activity history and security filters | 16–24 hours | Salesperson completes the manual lead workflow; separate-account permission checks pass |
| 2 | Apps Script official IndiaMART adapter, mapping, deduplication, integration log and replay tests | 12–20 hours | Repeated/concurrent test event creates exactly one lead; API access/documentation required |
| 3 | Product administration, exact calculations, quotation preview/approval, Docs template, private PDFs and versioning tests | 20–32 hours | Accountant/owner verifies examples; revisions preserve prior documents |
| 4 | Official WhatsApp adapter, authenticated confirmation, consent/templates, delivery log and reconciliation tests | 16–24 hours | Authorized send to a designated test recipient; required account/template approval available |
| 5 | Reports, backup/restore, access regression checks, monitoring and training | 12–20 hours | Isolated restore and end-to-end owner acceptance |

Estimated total: **80–128 hours**. At an illustrative, unconfirmed implementation rate of ₹1,000/hour, the allowance would be **₹80,000–₹128,000**, before software costs and taxes. This rate is a budgeting example, not an agreed charge. Integration complications can change the estimate; re-estimate after official API and account review.

Phase 1 alone is **16–24 hours** (₹16,000–₹24,000 at that same illustrative rate). The initial configuration connects only manual lead management; later phases have their own approval and acceptance points.

## Recurring software costs

Vendor prices checked on 7 December 2026. Preserve the vendor's published currency; no exchange rate is assumed.

| Item | Budget basis | Notes |
| --- | --- | --- |
| AppSheet Core | **US$10 per user/month** list price; `users × US$10` | Security filters require Core or above. Existing eligible Workspace plans may already include Core; verify entitlement before purchase. [Official pricing](https://about.appsheet.com/pricing/), [security-filter availability](https://support.google.com/appsheet/answer/10104488) |
| Google Workspace / Drive | Existing entitlement or vendor quote | Storage, account ownership and current plan unknown; do not assume a new paid licence is necessary |
| Apps Script processing | Within actual account quotas or revise architecture | No paid automation subscription proposed initially; verify workload/quotas during integration review |
| IndiaMART | Account-specific quote / existing entitlement | Seller plan and official API access unconfirmed |
| WhatsApp / BSP | Provider quote and usage estimate | Depends on selected provider, approved templates and expected traffic; no rate invented |
| Backups and maintenance | Storage/retention quote plus agreed support effort | Excluded from the licence-only example |

**Illustration only:** five users would have an AppSheet Core list-price subtotal of **US$50/month**, before taxes, currency conversion, other services and any Workspace entitlement. This is not the complete operating cost and does not assume five users are confirmed.

## Proposed Phase 1 implementation boundary

- Start with a new company-controlled pilot workbook and restricted Drive folder.
- Configure Users, Customers, Leads and Activities using the supplied schema contract.
- Require sign-in and allowlisted accounts; configure table security filters and permitted writes.
- Provide Customers, My Leads, Team Leads (authorized managers), Follow-ups Today, Overdue and Activity History views.
- Use synthetic records and separate admin/manager/sales test accounts.
- Record test evidence and limitations before enabling real customer records.

Assumptions awaiting confirmation: one team, online-first use, IST display, no custom language requirements, Core entitlement available, and no requirement for inventory/accounting. Resolve any assumption that changes access, cost or workflow before configuring that area.

## Owner confirmation needed

1. Number of CRM users and their roles.
2. Approximate number of products.
3. Monthly software budget and one-time implementation allowance.
4. Google Workspace/account ownership and existing AppSheet entitlement.
5. IndiaMART API availability and WhatsApp Business Platform account/number status; answer yes/no/unknown without sending credentials.
6. Approval of the Phase 1 milestone above.

The owner's subsequent instruction to continue authorizes local Phase 1 development. This does not approve every assumption or illustrative cost. Live configuration, separate-account access checks, and owner acceptance remain outstanding; see [acceptance status](acceptance.md).
