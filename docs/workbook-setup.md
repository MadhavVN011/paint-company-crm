# Workbook setup

The bound Apps Script initializer creates or verifies the twelve CRM tabs. It preserves matching existing rows, applies header styling, text formats, enum/boolean/integer validation and managed protections. It does not create an AppSheet app, change Drive sharing, set a new workbook time zone, seed customers/users, install triggers or contact external providers.

## Installation in a personal Google account

1. Sign into the personal Google account that will own the project, then create a private prototype spreadsheet in My Drive. A Gmail/individual Google account is sufficient; Google Workspace is optional. The script requires the executing account to own the workbook. Shared-drive setup remains unsupported.
2. Open **Extensions → Apps Script** from that spreadsheet. Create script files named `Schema`, `Validation` and `Bootstrap`, copying the corresponding `.gs` files from [apps-script](../apps-script/). Their order does not matter.
3. In project settings, enable display of `appsscript.json`, then replace its content with the supplied manifest. The proposed script time zone is Asia/Kolkata; confirm it and the spreadsheet/device time zones before date-based acceptance.
4. Save and run `previewPilotSetup`. Google will request permission for the current spreadsheet and the executing account's email. The email scope is required by [Session.getEffectiveUser](https://developers.google.com/apps-script/reference/base/session); it identifies the operator for owner checks and protected-range configuration.
5. Review the returned `plan` and `issues`. On a new workbook, the twelve actions should be `create`. A blank existing CRM tab is `initialize`; a matching populated tab is `keep`.
6. Run `initializePilotWorkbook` against that prototype workbook. A document lock coordinates simultaneous initializer runs; preflight conflicts stop setup before any writes. Existing unrelated tabs remain untouched.
7. Run `inspectPilotWorkbook`. After setup, `missingTables` and `issues` should be empty. This checks structural integrity, not live AppSheet authorization or quotation calculations.

An existing workbook with conflicting headers, spreadsheet formulas in managed data, invalid records or inaccessible protections fails preflight. The initializer does not repair, merge or delete those records automatically. Google service failures during setup can leave partially configured tabs; correct the cause and rerun. Only matching rows and managed protections are reused; the process is not a database transaction.

## Start with the owner account

Add one Users row for the personal account: a permanent unique user_id, name, lowercase Google sign-in email, role `Admin` and boolean active value `TRUE`. The ID may be a UUID generated locally and pasted as text. Keep it stable; the Users table stays read-only inside the app.

Give the same account AppSheet's built-in Admin role. The owner can then exercise all prototype views without provisioning a company or a sales team. Keep the app in prototype/testing state while building; Google describes [free prototype testing](https://support.google.com/appsheet/answer/10104499) and [individual-account support](https://about.appsheet.com/pricing/).

AppSheet's separate **Personal use only?** setting has its own eligibility rules and three-user limit. The project being personal does not automatically choose that setting; use it only if the intended app usage fits Google's requirements. Check current feature/licence availability before deploying or adding premium automation.

When testing sharing, add explicitly invited test accounts with the appropriate business roles and run the multi-user checks. Test sales accounts should not have direct workbook/script access. Revoke app sharing as well as source access when removing a tester; active=false alone does not erase cached data.

Create synthetic customer/lead records through the app after configuring [the AppSheet foundation](appsheet-setup.md). The initializer never inserts real or sample customer records.

## Protection limits

Users and future-phase system/catalogue tables receive full-sheet protection; Customers, Leads and Activities receive protected headers. The workbook owner remains the permitted writer, matching AppSheet's proposed creator-based source access. Existing protections from other tools are retained.

Protected sheets are an editing control, not a confidentiality boundary. Review workbook sharing, Google Group permissions and AppSheet source access separately; [Google notes that group/domain grants affect protection behavior](https://developers.google.com/apps-script/reference/spreadsheet/protection). Sales access belongs in AppSheet security filters and tested table write modes. Header protection does not enforce per-column privileges against AppSheet acting as the workbook owner.

Validation and formatting apply to the current sheet grid. Rerun setup after extending it if sheet-level validation is needed on new rows. Core validation remains diagnostic; trusted business services are still required for sensitive operations.

## Local verification

`npm run verify` uses Node's built-in test runner and in-memory Google service adapters. It exercises the actual `.gs` functions for conflict prevention, record preservation, owner checks, locks, field validation and reference integrity. It does not exercise Google's runtime permissions, group access, editor UI or AppSheet expression engine. Run the outstanding [live acceptance checks](acceptance.md) before enabling customer data.
