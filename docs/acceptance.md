# Foundation acceptance status

Updated: 7 December 2026. Local implementation is testable; live configuration of the personal AppSheet prototype is pending.

## Personal prototype check

Use the personal owner account to initialize a private workbook, configure AppSheet, create a synthetic customer and manual lead, find it through search, record an interaction and check today's/overdue follow-ups in the chosen time zone. This single-account check is the first live milestone. The role matrix below becomes necessary before sharing with additional test users.

## Local automated evidence

Run `npm run verify`. It verifies:

- Canonical schema agreement with generated CSVs, Apps Script metadata and AppSheet references.
- Apps Script syntax, explicit permission scopes and local documentation links.
- Preview without writes; owner-only initialization; rejection of standalone/shared-drive execution and concurrent setup.
- Creation of all twelve tabs; existing data and unrelated tabs preserved; repeat runs reuse protections.
- Preflight rejects conflicting headers, worksheet formulas, invalid data and protections the operator cannot edit.
- Duplicate stable IDs, duplicate normalized user emails, missing references and inconsistent activity/customer links are reported.
- Repeated source/external enquiry IDs are detected; different enquiries for the same customer remain separate. This is diagnostic detection, not an implemented IndiaMART ingestion guarantee.
- Invalid normalized phones, ambiguous national numbers, impossible dates, unsafe integers and out-of-range scaled values are rejected.
- Inactive/read-only/unknown-role users are ineligible assignees on open leads; historical closed-lead ownership remains intact.
- Failure reports contain coordinates/codes without echoing sensitive field values.

These checks execute local service adapters. They do not prove Google/AppSheet runtime or integration behavior.

## Live acceptance matrix

| Check | Expected outcome | Status |
| --- | --- | --- |
| Owner runs setup and reruns it with synthetic records | Correct tabs, preserved data, no duplicate managed protections | Pending personal Google setup |
| Non-owner tries setup; group/domain sharing reviewed | Setup denied; intended source permissions verified independently | Pending |
| Uninvited and inactive accounts | CRM access denied after sharing/active-state changes and sync | Pending |
| Salesperson A creates customer/lead and records an interaction | Valid references, stable keys, current actor, searchable chronological timeline | Pending |
| Administrator assigns lead to salesperson B | B receives it; A loses lead/activity access after sync; contact retention follows documented creator policy | Pending |
| Salesperson submits unauthorized assignee/actor/creator changes | Rejected at an authoritative boundary; if AppSheet controls cannot enforce this, privileged writes remain disabled until a trusted service exists | Pending; required before production |
| Read-only user attempts adds, edits and deletes | Denied by table write modes; reporting visibility remains closed until approved | Pending |
| User edits own business role or app membership | Users writes denied; built-in role controlled separately by administrator | Pending |
| Direct links and shared-customer child records | No exposure of another user's restricted lead/activity data | Pending |
| Two devices edit/reassign the same lead | Conflict behavior documented in project notes | Pending before multi-user testing |
| Today/overdue follow-ups across midnight | Correct selected local date on each device | Pending |
| Account revocation and offline/local cache review | New access blocked, cache exposure understood, owned leads reassigned | Pending |

No deployed app URL or workbook ID has been supplied. Complete the personal prototype check first, then the applicable role checks before sharing. Formal company sign-off is not part of this personal project. Later phases retain the separate integration, calculation, revision, sending and restore checks from [requirements](requirements.md).
