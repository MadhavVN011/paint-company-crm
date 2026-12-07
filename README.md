# Paint Company CRM

AppSheet + Google Sheets pilot for customer enquiries, sales follow-ups, quotations, and controlled WhatsApp communication.

## Current status

Phase 1 local implementation is in progress. The owner selected **AppSheet + Google Sheets** and requested continued development. The [GitHub repository](https://github.com/MadhavVN011/paint-company-crm) contains workbook setup code, integrity validation, AppSheet configuration references, and automated checks.

The initializer can prepare the twelve-tab pilot workbook when the company workbook owner installs and runs it. The AppSheet application still needs configuration in the company's account. No live workbook, AppSheet deployment, IndiaMART connection, or WhatsApp connection has been created or verified. User count, catalogue size, budget, and account access remain open.

## Project contents

| Location | Purpose |
| --- | --- |
| [Requirements](docs/requirements.md) | Proposed release scope and acceptance criteria |
| [Architecture](docs/architecture.md) | Pilot components, workflow, and security boundaries |
| [Data model](docs/data-model.md) | Sheet relationships, field conventions, and invariants |
| [Decisions](docs/decisions.md) | Confirmed choices and unanswered business questions |
| [Implementation plan](docs/implementation-plan.md) | Phases, effort estimates, and software costs |
| [AppSheet setup](docs/appsheet-setup.md) | Configuration plan for the first usable milestone |
| [Workbook setup](docs/workbook-setup.md) | Install, preview and run the bound Apps Script initializer |
| [AppSheet expressions](docs/appsheet-expressions.md) | Copyable security filters, write modes and follow-up slices |
| [Runbook](docs/runbook.md) | Setup prerequisites, integration checklist, and operations |
| [Sheet templates](templates/sheets/) | Header-only CSVs, with no customer data |
| [Workbook schema](schema/workbook.json) | Source of truth for generated CSV headers and script metadata |
| [Apps Script](apps-script/) | Workbook initializer and integrity checks |
| [Acceptance checks](docs/acceptance.md) | Local evidence and outstanding live checks |

## Local development

Use Node.js 22 or later. There are no npm package dependencies to install.

```bash
npm run build
npm run verify
```

`build` regenerates the CSV headers, Apps Script schema and AppSheet configuration reference. `verify` checks generated files, script syntax, permission scopes, documentation links and automated tests. It runs locally with in-memory Sheets adapters and does not access Google or customer services.

## First milestone

The first milestone targets sign-in, customer/manual lead capture, search, follow-ups, activity history and administrator assignment. Managers retain personal scope until team boundaries are confirmed. This workflow still requires live AppSheet configuration and separate-account acceptance checks.

IndiaMART ingestion, product pricing, quotation PDFs, and WhatsApp are later milestones. Integration access must be verified before implementing provider adapters. Customer messages require an explicit authorized action.

## Next owner input

Confirm the number of users, approximate product count, monthly software budget, and whether IndiaMART API access and a WhatsApp Business Platform account/number are available. Review the proposed milestone and estimates in [the implementation plan](docs/implementation-plan.md).

Do not put API tokens, customer exports, or service-account credentials in this repository or chat. The AppSheet configuration reference is a manual setup aid, not an importable app definition.
