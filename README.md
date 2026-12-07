# Paint Company CRM

AppSheet + Google Sheets pilot for customer enquiries, sales follow-ups, quotations, and controlled WhatsApp communication.

## Current status

Discovery and implementation preparation started on 7 December 2026. The owner selected **AppSheet + Google Sheets**. The directory initially contained only [the implementation guide](paint_company_crm_agent_guide.md); there is no existing application, Git repository, Google workbook, or AppSheet deployment verified in this workspace.

The files here are local preparation assets. They do not create an AppSheet app or connect to Google, IndiaMART, or WhatsApp. First-release scope, user count, catalogue size, budget, and account access still need confirmation. Phase 1 starts after scope approval, as required by the guide.

## Project contents

| Location | Purpose |
| --- | --- |
| [Requirements](docs/requirements.md) | Proposed release scope and acceptance criteria |
| [Architecture](docs/architecture.md) | Pilot components, workflow, and security boundaries |
| [Data model](docs/data-model.md) | Sheet relationships, field conventions, and invariants |
| [Decisions](docs/decisions.md) | Confirmed choices and unanswered business questions |
| [Implementation plan](docs/implementation-plan.md) | Phases, effort estimates, and software costs |
| [AppSheet setup](docs/appsheet-setup.md) | Configuration plan for the first usable milestone |
| [Runbook](docs/runbook.md) | Setup prerequisites, integration checklist, and operations |
| [Sheet templates](templates/sheets/) | Header-only CSVs, with no customer data |

## First milestone

An invited salesperson can sign in, create a customer and manual lead, find assigned leads, update progress, set a follow-up, and see activity history. An admin or manager can assign leads. Roles and access are tested with separate accounts.

IndiaMART ingestion, product pricing, quotation PDFs, and WhatsApp are later milestones. Integration access must be verified before implementing provider adapters. Customer messages require an explicit authorized action.

## Next owner input

Confirm the number of users, approximate product count, monthly software budget, and whether IndiaMART API access and a WhatsApp Business Platform account/number are available. Review the proposed milestone and estimates in [the implementation plan](docs/implementation-plan.md).

Do not put API tokens, customer exports, or service-account credentials in this repository or chat. There is no application install or launch command at this stage.
