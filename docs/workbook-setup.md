# Workbook setup

The bound Apps Script initializer creates or verifies the twelve CRM tabs. It preserves matching existing rows, applies header styling, text formats, enum/boolean/integer validation and managed protections. It does not create an AppSheet app, change Drive sharing, set a new workbook time zone, seed customers/users, install triggers or contact external providers.

## Installation in an approved pilot account

1. Use a company-controlled Google account to create a restricted pilot spreadsheet in My Drive. The script currently requires the executing account to own the workbook; shared-drive ownership needs a separate administrator path and is unsupported.
2. Open **Extensions → Apps Script** from that spreadsheet. Create script files named `Schema`, `Validation` and `Bootstrap`, copying the corresponding `.gs` files from [apps-script](../apps-script/). Their order does not matter.
3. In project settings, enable display of `appsscript.json`, then replace its content with the supplied manifest. The proposed script time zone is Asia/Kolkata; confirm it and the spreadsheet/device time zones before date-based acceptance.
4. Save and run `previewPilotSetup`. Google will request permission for the current spreadsheet and the executing account's email. The email scope is required by [Session.getEffectiveUser](https://developers.google.com/apps-script/reference/base/session); it identifies the operator for owner checks and protected-range configuration.
5. Review the returned `plan` and `issues`. On a new workbook, the twelve actions should be `create`. A blank existing CRM tab is `initialize`; a matching populated tab is `keep`.
6. Run `initializePilotWorkbook` only against the approved pilot workbook. A document lock coordinates simultaneous initializer runs; preflight conflicts stop setup before any writes. Existing unrelated tabs remain untouched.
7. Run `inspectPilotWorkbook`. After setup, `missingTables` and `issues` should be empty. This checks structural integrity, not live AppSheet authorization or quotation calculations.

An existing workbook with conflicting headers, spreadsheet formulas in managed data, invalid records or inaccessible protections fails preflight. The initializer does not repair, merge or delete those records automatically. Google service failures during setup can leave partially configured tabs; correct the cause and rerun. Only matching rows and managed protections are reused; the process is not a database transaction.

## Provision test accounts

The workbook owner adds approved users to the Users tab with permanent unique IDs, names, lowercase sign-in emails, one of the documented roles, and actual boolean active values. ID values may be UUIDs generated with a trusted local tool and pasted as text. Do not use recalculating formulas. The Users table stays read-only in AppSheet.

Before testing administrator features, give that account both an active Admin row and the built-in Admin role in AppSheet's sharing configuration. Only approved administrators should have that built-in role. Sales users must not have direct workbook or script-editor access. Remove both app sharing and data-source access during revocation; setting active=false alone does not erase cached data.

Create synthetic customer/lead records through the app after configuring [the AppSheet foundation](appsheet-setup.md). The initializer never inserts real or sample customer records.

## Protection limits

Users and future-phase system/catalogue tables receive full-sheet protection; Customers, Leads and Activities receive protected headers. The workbook owner remains the permitted writer, matching AppSheet's proposed creator-based source access. Existing protections from other tools are retained.

Protected sheets are an editing control, not a confidentiality boundary. Review workbook sharing, Google Group permissions and AppSheet source access separately; [Google notes that group/domain grants affect protection behavior](https://developers.google.com/apps-script/reference/spreadsheet/protection). Sales access belongs in AppSheet security filters and tested table write modes. Header protection does not enforce per-column privileges against AppSheet acting as the workbook owner.

Validation and formatting apply to the current sheet grid. Rerun setup after extending it if sheet-level validation is needed on new rows. Core validation remains diagnostic; trusted business services are still required for sensitive operations.

## Local verification

`npm run verify` uses Node's built-in test runner and in-memory Google service adapters. It exercises the actual `.gs` functions for conflict prevention, record preservation, owner checks, locks, field validation and reference integrity. It does not exercise Google's runtime permissions, group access, editor UI or AppSheet expression engine. Run the outstanding [live acceptance checks](acceptance.md) before enabling customer data.
