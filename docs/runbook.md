# Pilot runbook

Status: local foundation tooling implemented; live operations pending. No live Google, IndiaMART or WhatsApp resource has been configured or verified.

## Before configuration

- Record project decisions in [decisions.md](decisions.md); local implementation is already authorized.
- Use a personal Google account as workbook/app owner and develop in AppSheet prototype/testing mode. Google Workspace is optional.
- Establish a restricted pilot workbook/folder with synthetic records.
- Review [the data contract](data-model.md) and [AppSheet setup plan](appsheet-setup.md).
- Start with the owner's Admin account and synthetic records. Check independent roles before sharing with test users.

Run `npm run verify` with Node.js 22 or later to check the local assets and tests. No npm dependencies are required. Follow [workbook setup](workbook-setup.md) for installation under the personal account. There is no deployed script, AppSheet app URL or workbook URL to report yet.

## Workbook integrity checks

The workbook owner can run `previewPilotSetup()` to review the setup plan without writes, `initializePilotWorkbook()` to apply a valid schema, and `inspectPilotWorkbook()` for a read-only integrity report. Reports include row/column coordinates and error codes, not customer values. A healthy report does not certify production permissions or later-phase business invariants.

On `header_mismatch`, compare the affected tab with the canonical schema. Do not rerun after renaming/deleting columns until an explicit migration is reviewed. On duplicate keys or external IDs, reconcile records administratively rather than silently removing them. If setup fails partway through a Google API call, correct the access/quota issue and rerun; setup preserves matching rows but is not transactional. Back up existing data before an approved migration.

## Integration access checklist

| Integration | Required evidence before implementation | Current state |
| --- | --- | --- |
| Google | Personal account, workbook ownership/permissions, prototype availability, actual Apps Script quotas | Personal ownership selected; live setup pending |
| IndiaMART | Account eligibility, official Push/Pull docs, auth requirements, permitted mapping, external enquiry ID, rate/time-window limits, test process | Pending |
| Quotation PDFs | Approved company details/template, tax and rounding rules, private storage/access behavior | Pending |
| WhatsApp | Business account/number, selected official provider, consent evidence, approved templates, document delivery method, webhook verification, idempotency/reconciliation capabilities | Pending |

Do not paste credentials into chat, workbook cells, source files or logs. Use an appropriate credential store. Apps Script Script Properties may be considered for an approved script; script editors can access them, so editor access must remain restricted. Verify provider-specific secret and webhook requirements against official documentation when those integrations are selected.

## Planned routine operations

- Review overdue follow-ups and integration failures each working day.
- Review inactive users, access changes, failed sends and quotations awaiting approval.
- Preserve issued PDFs and record revisions as new versions.
- Keep minimal failure summaries and stable record/event identifiers; do not log full tokens or unnecessary customer payloads.

## Planned failure recovery

- **Lead import failure:** inspect its integration event, repair mapping/access, replay with the same external ID, and confirm one resulting lead.
- **Partial quotation/PDF creation:** inspect finalization state, reconcile stored PDF and version, then resume without reusing a number for a different quotation.
- **Message timeout:** mark the attempt uncertain, reconcile provider state, then decide whether a retry is safe. Do not blindly resend.
- **Drive permission failure:** repair permissions and rerun the failed document step; no public-link workaround is approved.
- **User departure:** revoke app sharing and relevant Google access, mark inactive, transfer lead ownership, and review cached/offline data exposure.

These are required procedures to implement and test, not evidence that working recovery tools already exist.

## Backup and restore acceptance

Agree backup cadence, retention, recovery targets and restricted destination before production. Back up the workbook, private PDFs, Docs template, AppSheet configuration, script source/configuration and access settings. Credential backups need separate protected handling.

Restore into isolated resources with all imports, scheduled jobs and message sending disabled. Verify keys/references, row counts, quotation versions/totals, document access and role restrictions. Record the restore date, operator and result. Spreadsheet version history alone is not a tested restore procedure.
