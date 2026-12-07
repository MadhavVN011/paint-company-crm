# AppSheet configuration plan

Status: local Phase 1 implementation is in progress; no app has been configured. The [configuration reference](../appsheet/foundation.json) contains column settings, views and actions; [copyable expressions](appsheet-expressions.md) cover security filters, write modes and follow-up slices. These files are not an importable AppSheet application definition.

## Workbook preparation

1. Use the personal Google account that owns the workbook and start in AppSheet prototype/testing mode. Google Workspace is optional; review deployment feature/licence requirements only when needed. See [personal-account setup](workbook-setup.md).
2. Prepare a restricted pilot workbook using [the tested initializer](workbook-setup.md). Alternatively, import the [header-only CSVs](../templates/sheets/) into separate tabs with matching names. The initializer applies text formatting and rejects schema conflicts; CSV import alone does not apply those controls.
3. Initially connect only Users, Customers, Leads and Activities. Keep later-phase tabs out of the live application until implemented.
4. Add the owner's active Admin row first. Additional test accounts are optional until sharing is tested. Keep any sales test users out of direct workbook access and use synthetic customer records.
5. Connect an AppSheet app to the workbook and apply the column, table, view and action settings in the configuration reference. Require Google sign-in and explicit sharing; configure both security filters and table write modes. Explicitly review every inferred column type and reference.

Users is read-only in the sales app, including for administrators. The workbook owner provisions/deactivates user rows through the restricted workbook. Set built-in AppSheet Admin membership separately from the business role stored in Users; both are needed for administrative CRM scope.

Managers initially have personal scope; team-wide visibility and manager assignment are pending confirmed team rules. Read-only/Accounts reporting scope is also pending. Customer creators retain access to contact details they created, while reassigned leads and their activities follow the new assignee.

## Phase 1 column configuration

| Table / column | AppSheet configuration |
| --- | --- |
| Each `*_id` primary key | Text, Key, Initial value `UNIQUEID("UUID")`, not editable, never reset on edit |
| Users.email | Email, required, unique, normalized; changes restricted to administrator |
| Users.role | Enum: Admin, Sales Manager, Salesperson, Read-only; controlled by workbook owner, read-only in the app |
| Users.active | Yes/No; admin-controlled |
| Customers.customer_name | Text, required, Label |
| Customers.phone_raw / phone_normalized | Text; retain original; validated normalized value used for messaging later |
| Leads.customer_id | Ref → Customers, required |
| Leads.assigned_user_id | Ref → Users; eligible active user validation; initial assignee is the current user; cross-user assignment starts with approved administrators |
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
| All Leads | Approved administrator scope; managers retain personal scope until team boundaries are confirmed |
| Customers | Only customers accessible through the user's permitted records or explicit ownership rules |
| Today's Follow-ups | Open leads due today in company time zone |
| Overdue Follow-ups | Open leads with a past follow-up time |
| Lead Detail | Customer, requirement, owner, status, next follow-up, chronological activities |
| Add Customer / Lead | Required field and reference validation; stable initial keys |
| Assign Lead | Eligible active assignee; approved administrator initially; related access must refresh and trusted change auditing remains a live acceptance item |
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
