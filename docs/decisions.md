# Decisions and open questions

Updated: 7 December 2026. An unanswered question is not an approved default.

## Confirmed

| ID | Decision | Evidence |
| --- | --- | --- |
| D-001 | AppSheet + Google Sheets pilot | Owner selected this approach in chat on 7 December 2026 |
| D-002 | Work incrementally from the supplied guide | Owner requested implementation from that guide |

## Requirements supplied by the guide

Stable record IDs; controlled access; internal activity history; decimal-safe quotation calculations; configurable tax treatment; immutable issued quotation versions; official integrations; duplicate prevention and recoverable failures; private PDFs; and explicit authorized customer-message sending.

These are implementation constraints. They do not confirm company-specific settings or integration eligibility.

## Proposed, awaiting approval

| ID | Proposal | Why it needs confirmation |
| --- | --- | --- |
| P-001 | First milestone: Users, Customers, Leads, Activities, and access controls | Establishes the Phase 1 acceptance boundary |
| P-002 | AppSheet Core, or an existing eligible Workspace entitlement | Security filters are required; confirm actual licence entitlement |
| P-003 | Apps Script for later import and quotation processing | Check quotas and integration requirements before committing |
| P-004 | Display in Asia/Kolkata; integration timestamps stored as UTC ISO 8601 | Company's time zone is not yet confirmed |
| P-005 | No cost prices or margin fields in the pilot workbook | Avoid distributing confidential pricing through the sales app |
| P-006 | Single team access scope initially | Branch/team count is unknown; do not implement broad manager access until confirmed |
| P-007 | Manual follow-ups and explicit quotation sending | Any future automated messaging needs separate approved rules |

## Owner questions

| Priority | Information required | Status |
| --- | --- | --- |
| Before Phase 1 configuration | Number of users and roles | Pending |
| Before scope approval | Approximate product count | Pending |
| Before scope approval | Monthly software and one-time implementation budgets | Pending |
| Before hosted setup | Google Workspace status and company-controlled app/workbook owner | Pending |
| Before Phase 2 | IndiaMART seller account, official API eligibility, and accessible documentation | Pending |
| Before Phase 4 | WhatsApp Business Platform account, approved number, and direct/BSP preference | Pending |
| Before company branding | Legal/display name, address, GSTIN, contact information, and logo | Pending |
| Before access configuration | Branches, teams, mobile/desktop use, language, and time zone | Pending |
| Before Phase 3 | Catalogue fields, price basis, accountant-confirmed tax/HSN details, price/discount permissions | Pending |
| Before Phase 3 | Quotation sample, numbering, validity, freight, rounding, approval thresholds, and terms | Pending |
| Before Phase 4 | Consent evidence, message templates, sender roles, and recipient test process | Pending |
| Before production | Backup location, retention, recovery targets, and access revocation process | Pending |

## Approval record

- Architecture family: **confirmed** (AppSheet + Google Sheets).
- Detailed implementation plan and Phase 1 scope: **pending owner approval**.
- Live integrations: **not configured or verified**.
- Deployment, paid services, and customer messaging: **not authorized**.

Record future answers here with the date and source. Do not record secrets.
