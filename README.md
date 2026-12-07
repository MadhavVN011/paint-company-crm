# Paint Company CRM

A personal AppSheet + Google Sheets project for learning and building a paint-company CRM: enquiries, customer records, follow-ups, quotations, and controlled WhatsApp communication.

## Current status

Phase 1 local implementation is in progress. The owner selected **AppSheet + Google Sheets** and requested continued development. The [GitHub repository](https://github.com/MadhavVN011/paint-company-crm) contains workbook setup code, integrity validation, AppSheet configuration references, and automated checks.

Use a personal Google account to own the workbook, bound script and AppSheet prototype. Google Workspace is optional. The initializer prepares the twelve CRM tabs when run by the workbook owner; AppSheet configuration happens in the same personal account. No live workbook, AppSheet deployment, IndiaMART connection, or WhatsApp connection has been created or verified.

Start with one owner account and synthetic records. Additional testers, business branding and live integrations can be added when needed. AppSheet supports free prototype development/testing; deployed feature and licence requirements are reviewed when deployment becomes relevant. See [Google's prototype guidance](https://support.google.com/appsheet/answer/10104499) and [individual-account support](https://about.appsheet.com/pricing/).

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

The personal milestone is a single owner signing in, creating a customer and manual lead, searching records, scheduling follow-ups and recording activity. Use an active Admin row and AppSheet's built-in Admin role for that owner. Role separation and team assignment checks become necessary before sharing with other users. This workflow still requires configuration in AppSheet.

IndiaMART ingestion, product pricing, quotation PDFs, and WhatsApp are later milestones. Integration access must be verified before implementing provider adapters. Customer messages require an explicit authorized action.

## Next setup step

Follow [workbook setup](docs/workbook-setup.md) with the personal Google account that will own the prototype. User counts, catalogue scale and service spending can be decided when those choices affect the build; a company account or procurement budget is not a prerequisite for local development.

Do not put API tokens, customer exports, or service-account credentials in this repository or chat. The AppSheet configuration reference is a manual setup aid, not an importable app definition.
