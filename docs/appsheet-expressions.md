# AppSheet foundation expressions

Built from [the foundation configuration source](../scripts/foundation.mjs). Run `npm run build` after changes.

Copy these settings into the AppSheet editor after connecting the workbook. The [JSON reference](../appsheet/foundation.json) is not an importable app definition. Expressions have not been run in a live AppSheet app.

Require Google sign-in and allowlist sharing. Keep offline writes disabled. Assign the built-in Admin role only to approved administrators, and add a matching active Admin row to Users.

- Start with the personal owner account, an active Admin row and the matching built-in AppSheet Admin role. Extra test users are optional until sharing is exercised.
- Set the built-in AppSheet Admin role only for approved administrators; an Admin value in Users alone does not grant administrative scope.
- Users administration remains in the restricted source workbook. The Users table is READ_ONLY for all app users.
- Managers have personal scope until reporting/team boundaries are confirmed. Only an approved administrator assigns across users.
- Customer creators retain access to their contact record after lead reassignment; access to the reassigned lead and its activities is removed.
- Read-only/Accounts users receive no broader reporting scope until that access is defined.
- AppSheet filters and write expressions require validation in the deployed editor; local tests do not execute the AppSheet expression engine.
- Editable_If is a form control, not a security boundary. Privileged field changes require a trusted service before production if table controls cannot enforce them.
- Activity actors initialized from USEREMAIL are operational attribution, not independently verified audit evidence.

## Users

Security filter:

```text
OR(USERROLE() = "Admin", AND([active] = TRUE, [email] = USEREMAIL()))
```

Are updates allowed?:

```text
"READ_ONLY"
```

## Customers

Security filter:

```text
AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), IN([customer_id], SELECT(Leads[customer_id], OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), OR([assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), AND(ISBLANK([assigned_user_id]), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"))))))))
```

Are updates allowed?:

```text
IF(AND(AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), LOOKUP(USEREMAIL(), "Users", "email", "role") <> "Read-only"), OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"))), "ADDS_AND_UPDATES", "READ_ONLY")
```

## Leads

Security filter:

```text
AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), OR([assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), AND(ISBLANK([assigned_user_id]), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id")))))
```

Are updates allowed?:

```text
IF(AND(AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), LOOKUP(USEREMAIL(), "Users", "email", "role") <> "Read-only"), OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), OR([assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), AND(ISBLANK([assigned_user_id]), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"))))), "ADDS_AND_UPDATES", "READ_ONLY")
```

## Activities

Security filter:

```text
AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), IN([lead_id], SELECT(Leads[lead_id], OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), OR([assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), AND(ISBLANK([assigned_user_id]), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id")))))))
```

Are updates allowed?:

```text
IF(AND(AND(AND(ISNOTBLANK(USEREMAIL()), LOOKUP(USEREMAIL(), "Users", "email", "active") = TRUE, IN(LOOKUP(USEREMAIL(), "Users", "email", "role"), LIST("Admin", "Sales Manager", "Salesperson", "Read-only"))), LOOKUP(USEREMAIL(), "Users", "email", "role") <> "Read-only"), IN([lead_id], SELECT(Leads[lead_id], OR(AND(USERROLE() = "Admin", LOOKUP(USEREMAIL(), "Users", "email", "role") = "Admin"), OR([assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"), AND(ISBLANK([assigned_user_id]), [created_by_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id"))))))), "ADDS_ONLY", "READ_ONLY")
```

## Follow-up slices

Slices organize rows already permitted by security filters. They do not grant or restrict secure access. TODAY() follows the runtime local date; verify test devices use the selected project time zone.

### My Leads

```text
[assigned_user_id] = LOOKUP(USEREMAIL(), "Users", "email", "user_id")
```

### Follow-ups Today

```text
AND(ISNOTBLANK([next_follow_up_at]), NOT(IN([status], LIST("Won", "Lost"))), DATE([next_follow_up_at]) = TODAY())
```

### Overdue Follow-ups

```text
AND(ISNOTBLANK([next_follow_up_at]), NOT(IN([status], LIST("Won", "Lost"))), DATE([next_follow_up_at]) < TODAY())
```

## Column settings and actions

The JSON reference includes column types, keys, references, initial values, enum lists, views and the Record Interaction action. Apply column rules after reviewing inferred AppSheet types. Security filters, write modes, reference validation and separate-account tests are all required.

The sales app must never be treated as the final authority for role changes, catalogue price changes, quotation finalization or messaging. Those operations stay disabled until their trusted authorization path is implemented.

Official references: [table write modes](https://support.google.com/appsheet/answer/10106345), [built-in roles](https://support.google.com/appsheet/answer/10108128), [Editable_If limits](https://support.google.com/appsheet/answer/10107954).
