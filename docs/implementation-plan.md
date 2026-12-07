# Personal project implementation plan

AppSheet + Google Sheets is the selected approach. Local Phase 1 development is authorized. The personal Google account will own the prototype; Google Workspace is optional. Start with the owner account and synthetic records, then add sharing or live services when needed.

## Milestones

| Phase | Work | Completion check |
| --- | --- | --- |
| 0: Foundation design | Requirements, schema and workflow | Local documents and schema are available; record the personal-project context |
| 1: Personal CRM prototype | Workbook setup, customer/lead forms, search, follow-ups, activities | Owner completes the manual workflow in AppSheet; local tools are implemented, live setup remains pending |
| 1 extension: Sharing | Invited test accounts, role boundaries and assignment | Separate-account read/write checks pass before sharing is enabled |
| 2: IndiaMART | Official adapter, normalization, duplicate protection, failure log and replay | Synthetic adapter tests first; official account/docs required for a live connection |
| 3: Quotations | Catalogue, exact calculations, preview, private PDF and revision history | Synthetic quotation examples match independent calculations; prior versions remain unchanged |
| 4: WhatsApp | Official adapter, explicit confirmation, consent/templates, status tracking | Mock-provider tests first; real sending requires account access and explicit authorization |
| 5: Project operations | Reports, backup/restore and usage notes | End-to-end checks and an isolated restore succeed |

Track progress through these milestones and [acceptance notes](acceptance.md). Company procurement, hired-team estimates and formal company sign-off are outside the personal development workflow.

## Development costs and optional services

Local builds and tests require Node.js with no package dependencies or paid service calls. AppSheet provides no-cost prototype development/testing; its pricing page describes up to ten test users, including the creator. Personal Google accounts are supported without purchasing Google Workspace. [Official pricing and individual-account support](https://about.appsheet.com/pricing/).

AppSheet's separate **Personal use only?** setting has its own eligibility rules and a maximum of three users. Choose it only if the intended usage qualifies; the project description does not select that licence setting automatically. Some automation/premium features have additional requirements. [Official free-use guidance](https://support.google.com/appsheet/answer/10104499).

| Service | Personal project approach |
| --- | --- |
| AppSheet | Build in prototype/testing mode first. Check feature/licence availability when deploying or sharing; Core's published paid-plan reference is US$10/user/month, not a required purchase now. [Official pricing](https://about.appsheet.com/pricing/) |
| Google Sheets / Drive | Use the personal account's existing storage and permissions; review capacity when necessary |
| Apps Script | Use the personal account's actual quotas; review them when implementing processing jobs |
| IndiaMART | Develop with synthetic fixtures/mock adapters until official access is available |
| WhatsApp / provider | Use mock sending until a real account/provider and spending choice are supplied |

Service information checked on 7 December 2026. No subscription or development charge is assumed, and no paid services have been enabled.

## Next practical setup

1. Use the personal account to create a private workbook in My Drive.
2. Follow [workbook setup](workbook-setup.md), then add an active Admin row for that account.
3. Configure the AppSheet prototype from the generated references, with sign-in required.
4. Exercise customer creation, manual lead capture, search, follow-ups and activity history with synthetic records.
5. Run role checks only when adding other users, and record live results in [acceptance](acceptance.md).

Product count, extra users and an optional service spending limit can be supplied when they affect a feature. Real business branding/tax details are needed for real quotations; synthetic examples are sufficient during personal development. Deployment and real customer messaging remain separate authorized actions.
