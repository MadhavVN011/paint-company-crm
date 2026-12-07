# Decisions and open questions

Updated: 7 December 2026. An unanswered question is not an approved default.

## Confirmed

| ID | Decision | Evidence |
| --- | --- | --- |
| D-001 | AppSheet + Google Sheets pilot | Owner selected this approach in chat on 7 December 2026 |
| D-002 | Work incrementally from the supplied guide | Owner requested implementation from that guide |
| D-003 | Continue local Phase 1 implementation from the reviewed pilot plan | Owner instructed continued work after reviewing the preparation assets on 7 December 2026 |
| D-004 | Commit and push to MadhavVN011/paint-company-crm using MadhavVN011 | Owner's repository and account instructions |
| D-005 | Personal project with personal Google account ownership; Google Workspace is optional | Owner clarified the project context on 7 December 2026; replaces the earlier company-account prerequisite |

## Requirements supplied by the guide

Stable record IDs; controlled access; internal activity history; decimal-safe quotation calculations; configurable tax treatment; immutable issued quotation versions; official integrations; duplicate prevention and recoverable failures; private PDFs; and explicit authorized customer-message sending.

These are implementation constraints. They do not confirm company-specific settings or integration eligibility.

## Proposed, awaiting approval

| ID | Proposal | Why it needs confirmation |
| --- | --- | --- |
| P-001 | First milestone: Users, Customers, Leads, Activities, and access controls | Local implementation authorized; live account configuration and acceptance still pending |
| P-002 | Build/test as an AppSheet prototype using a personal account | Check feature/licence requirements when deployment or sharing requires it; no subscription purchase is assumed |
| P-003 | Apps Script for later import and quotation processing | Check quotas and integration requirements before committing |
| P-004 | Display in Asia/Kolkata; integration timestamps stored as UTC ISO 8601 | Confirm the personal account, workbook and device time zones at setup |
| P-005 | No cost prices or margin fields in the pilot workbook | Avoid distributing confidential pricing through the sales app |
| P-006 | Start with one owner account; add role/team scenarios when testing sharing | Personal project confirmed; actual future tester/team count remains unspecified |
| P-007 | Manual follow-ups and explicit quotation sending | Any future automated messaging needs separate approved rules |

## Owner questions

| Priority | Information required | Status |
| --- | --- | --- |
| Before sharing | Additional users, roles and team access boundaries | Deferred; use one owner for the personal prototype |
| Before catalogue import | Approximate product count and catalogue format | Pending; not a local foundation blocker |
| Before spending | Optional monthly software spending limit | Pending; no contractor estimate or purchase required for development |
| Before Google setup | Personal account/workbook to use | Personal ownership confirmed; actual account and workbook not supplied |
| Before Phase 2 live connection | IndiaMART seller account, official API eligibility, and accessible documentation | Pending; local development may use synthetic fixtures |
| Before Phase 4 live connection | WhatsApp Business Platform account, approved number, and direct/BSP preference | Pending; local development may use mock adapters |
| Before branded output | Sample branding and company fields for the CRM scenario | Deferred; synthetic examples can be used during development |
| Before sharing or localization | Teams, mobile/desktop use, language, and time zone | Pending only when relevant to that feature |
| Before Phase 3 | Catalogue fields, price basis, accountant-confirmed tax/HSN details, price/discount permissions | Pending |
| Before Phase 3 | Quotation sample, numbering, validity, freight, rounding, approval thresholds, and terms | Pending |
| Before Phase 4 | Consent evidence, message templates, sender roles, and recipient test process | Pending |
| Before production | Backup location, retention, recovery targets, and access revocation process | Pending |

## Approval record

- Architecture family: **confirmed** (AppSheet + Google Sheets).
- Local Phase 1 development: **authorized by the instruction to continue work**. Personal-project ownership supersedes company-account and procurement prerequisites. Service spending, integration access and live acceptance remain separate decisions.
- Workbook bootstrap implementation: owner-only setup; shared-drive setup is unsupported until a separate administrator authorization path is agreed.
- Initial access model: approved administrators can assign across users; managers have personal scope pending team definitions. Customer creators retain contact-record access after reassignment, while the reassigned lead and its activities leave their scope.
- Live integrations: **not configured or verified**.
- Deployment, paid services, and customer messaging: **not authorized**.

The original implementation guide remains the workflow reference. Company procurement, contractor fees and formal company sign-off do not apply to this personal build. Keep authentication, data protection, exact calculations, revision history and explicit-send controls from the guide.

Record future answers here with the date and source. Do not record secrets.
