# AppSheet configuration plan

Status: preparation instructions, not a configured app. Follow this plan after approval of Phase 1. The files here cannot be imported as a complete AppSheet application definition.

## Workbook preparation

1. Use a company-controlled Google account and confirm its AppSheet Core entitlement.
2. Create a restricted pilot workbook. Import the relevant [header-only CSVs](../templates/sheets/) into separate tabs, using the filename stems as tab names. Preserve phone, ID and code columns as Text.
3. Initially connect only Users, Customers, Leads and Activities. Keep later-phase tabs out of the live application until implemented.
4. Add approved test users administratively. Do not grant sales users direct workbook access. Use synthetic records for acceptance testing.
5. Connect an AppSheet app to the workbook and explicitly review every inferred column type and reference.

## Phase 1 column configuration

| Table / column | AppSheet configuration |
| --- | --- |
| Each `*_id` primary key | Text, Key, Initial value `UNIQUEID("UUID")`, not editable, never reset on edit |
| Users.email | Email, required, unique, normalized; changes restricted to administrator |
| Users.role | Enum: Admin, Sales Manager, Salesperson, Read-only; admin-controlled |
| Users.active | Yes/No; admin-controlled |
| Customers.customer_name | Text, required, Label |
| Customers.phone_raw / phone_normalized | Text; retain original; validated normalized value used for messaging later |
| Leads.customer_id | Ref → Customers, required |
| Leads.assigned_user_id | Ref → Users; active user validation; assignment restricted to authorized roles |
| Leads.status | Enum from requirements; Initial value `New` |
| Leads.priority | Proposed Enum: Low, Normal, High; confirm before setup |
| Leads.requirement | LongText; missing product details must not prevent a lead from being saved |
| Leads.next_follow_up_at | DateTime; explicit local display/time-zone testing |
| Activities.lead_id / customer_id | Ref → Leads / Customers; validate matching customer |
| Activities.note_internal | LongText; internal-only; never used in customer-facing templates |
| Activities.actor_user_id | Derive from authenticated identity; verify trustworthy capture before treating as an audit record |

The authoritative authorization mechanism must be tested. `Editable_If`, `Show_If`, hidden views and slices alone do not establish data-layer permissions.

## Views and actions

| View / action | Intended behavior |
| --- | --- |
| My Leads | Permitted assigned leads; search and filter by status/priority |
| Team Leads | Authorized manager/admin scope; approve team boundary before broad visibility |
| Customers | Only customers accessible through the user's permitted records or explicit ownership rules |
| Today's Follow-ups | Open leads due today in company time zone |
| Overdue Follow-ups | Open leads with a past follow-up time |
| Lead Detail | Customer, requirement, owner, status, next follow-up, chronological activities |
| Add Customer / Lead | Required field and reference validation; stable initial keys |
| Assign Lead | Active assignee; manager/admin only; log change and refresh related access |
| Record Interaction | Link activity, identify actor, optionally schedule next follow-up |

No action in Phase 1 calls IndiaMART or WhatsApp, generates a customer-facing PDF, or makes a purchase.

## Access test plan

Use distinct signed-in accounts. Verify denied reads and writes directly, not just missing controls. Check Customers, Leads and Activities together, especially when customers have multiple enquiries assigned to different employees. Define whether customer-level visibility grants access to all its leads; do not assume it does.

Test role escalation, unauthorized reassignment, inactive assignees, uninvited sign-in, inactive users, direct links to another salesperson's record, and reassignment after a device has synced. Review local caching/offline access during revocation: disabling access does not remotely erase previously downloaded data.

Record any platform limitation and resolve it before claiming the guide's access-control acceptance criteria are met.

## Official references

- [Stable AppSheet keys](https://support.google.com/appsheet/answer/10106672)
- [UNIQUEID function](https://support.google.com/appsheet/answer/10108209)
- [Security filters and their limits](https://support.google.com/appsheet/answer/10104488)
- [Security filters versus slices](https://support.google.com/appsheet/answer/10104706)

Configuration guidance checked on 7 December 2026; verify the editor's current settings and deployed behavior while implementing.
