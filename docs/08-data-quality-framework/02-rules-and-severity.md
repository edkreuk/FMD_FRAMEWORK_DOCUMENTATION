---
title: "Data quality rule types, severity and quarantine"
description: "The eight data quality rule types, the Warn, Quarantine and Fail severities, and how the quarantine table works in FMD."
---

# Rules, severity, and quarantine

Part of the [Data Quality Framework](./01-overview.md).

## Rule types

| `RuleType` | Level | `Columns` | `Parameters` | A row violates the rule when |
| --- | --- | --- | --- | --- |
| `not_null` | row | required | none | any listed column is null |
| `unique` | row | required | none | the combination of the listed columns occurs more than once. All rows in a duplicate group are flagged. |
| `range` | row | required | `min` and/or `max` | a non-null value is below `min` or above `max`. Nulls are ignored. |
| `regex` | row | required | `pattern` | a non-null value, cast to string, does not match the pattern (`rlike`) |
| `accepted_values` | row | required | `values`: non-empty list | a non-null value is not in the list |
| `length` | row | required | `min` and/or `max` | the string length of a non-null value is outside the bounds |
| `custom_expression` | row | not used | `expression`: Spark SQL | the expression, which describes a *valid* row, is false or null |
| `row_count` | table | not used | `min` and/or `max` | the number of rows being loaded is outside the bounds |

With several columns in `Columns`, a row violates the rule if **any** of the columns violates it.

Examples of `Parameters`:

```json
{ "min": 0, "max": 100 }
{ "pattern": "^[A-Z]{3}[0-9]{4}$" }
{ "values": ["A", "B", "C"] }
{ "expression": "IsOrderLineFinalized = false OR LastReceiptDate IS NOT NULL" }
```

A rule that is misconfigured (unknown column, missing required parameter, unsupported `RuleType`) raises an error and fails the notebook. It is not skipped silently. Note that `unique` and the other row rules are evaluated on the whole incoming snapshot, not per partition.

## Severity

| `Severity` | What happens to the failing rows | What happens to the load |
| --- | --- | --- |
| `Warn` | stay in the load | continues. The failure count is logged. |
| `Quarantine` | removed from the load and written to the quarantine table | continues with the clean rows |
| `Fail` | n/a | the notebook logs the failure and raises, so nothing is written to Silver |

`row_count` is a table-level rule. There are no failing rows to move, so `Quarantine` on a `row_count` rule behaves as `Fail`.

All rules are evaluated and logged before the notebook decides to fail, so one failed run records every rule that was breached, not only the first.

### The quarantine table

Rows are appended to a Delta table next to the Silver table, named `<silver table path>_DQ_Quarantine`. It contains the Silver columns plus:

| Column | Meaning |
| --- | --- |
| `DQ_FailedRules` | semicolon-separated `RuleName`s of the Quarantine rules the row violated |
| `DQ_QuarantinedDate` | timestamp of the load that quarantined the row |

The table is written with `mergeSchema`, so it follows schema changes in the Silver table. It is appended on every run, so the same bad row appears once per load for as long as it stays bad.

