---
title: "Silver data quality"
---

# Silver data quality

Silver data quality (DQ) is a metadata-driven check applied to the rows `NB_FMD_LOAD_BRONZE_SILVER` is about to merge into a Silver table. Rules are rows in `integration.SilverLayerDataQualityRule`, one set per Silver entity. The engine is `NB_FMD_DQ_SILVER`, which the Silver loader includes with `%run`.

It is separate from [data cleansing](./05-data-cleansing.md). Cleansing **changes** data; DQ **measures** it and, depending on severity, logs, quarantines or stops the load.

## Where it runs

After the Bronze changes are read and cleansed, and before the Silver merge, the loader:

1. Calls `execution.sp_GetSilverDataQualityRule` for the entity (active rules only).
2. Calls `run_data_quality_rules`, which evaluates every rule and returns the clean rows, the quarantined rows and one result per rule.
3. Writes one row per rule to `logging.DataQualityExecution` through `logging.sp_AuditDataQuality`.
4. Raises an error if any rule with severity `Fail` was breached. Otherwise it appends quarantined rows to `<silver table>_DQ_Quarantine` and merges the clean rows.

## Rule table

`integration.SilverLayerDataQualityRule`

| Column | Notes |
|---|---|
| `DataQualityRuleId` | Identity key. |
| `SilverLayerEntityId` | Foreign key to `integration.SilverLayerEntity`. |
| `RuleName` | Unique per entity. Upserts match on `(SilverLayerEntityId, RuleName)`. |
| `RuleType` | One of the eight types below (check constraint). |
| `Columns` | Semicolon-separated column list. Not used by `custom_expression` and `row_count`. |
| `Parameters` | JSON (check constraint `ISJSON`). Shape depends on the rule type. |
| `Severity` | `Warn` (default), `Quarantine` or `Fail`. |
| `Description` | Free text. |
| `IsActive` | `0` disables a rule without deleting it. |

Register or change a rule with `integration.sp_UpsertSilverDataQualityRule`.

## Rule types

| `RuleType` | `Parameters` | A row fails when |
|---|---|---|
| `not_null` | none | any listed column is `NULL`. Empty strings are not `NULL`. |
| `unique` | none | the combination of the listed columns is not unique. |
| `range` | `{"min": 0, "max": 100}` (either optional) | a non-null value is outside the range. |
| `regex` | `{"pattern": "^[A-Z]{3}[0-9]{4}$"}` | a non-null value does not match. |
| `accepted_values` | `{"values": ["A", "B"]}` | a non-null value is not in the list. Values are compared as strings, so a list of integers works against a boolean or numeric column. |
| `length` | `{"min": 1, "max": 10}` | the string length is outside the range. |
| `custom_expression` | `{"expression": "Amount > 0 AND Currency IS NOT NULL"}` | the Spark SQL expression, which describes a **valid** row, is false. |
| `row_count` | `{"min": 1, "max": 1000000}` | the table level row count is outside the range. |

## Severity

| `Severity` | Effect | Logged `Status` |
|---|---|---|
| `Warn` | Rows are loaded. The result is logged only. | `Warned` |
| `Quarantine` | Failing rows are removed from the load and appended to `<silver table>_DQ_Quarantine` with `DQ_FailedRules` and `DQ_QuarantinedDate`. | `Quarantined` |
| `Fail` | The notebook raises `Data quality check failed: ...` and the entity is not merged. | `Failed` |

A rule with no failing rows is logged as `Passed`. A rule that cannot be evaluated (a missing parameter, an unknown column, invalid JSON) raises an error and stops the entity's load before anything is logged. `row_count` is table level, so `Quarantine` behaves as `Fail`, and a breach is logged with `FailedRows = 1`.

## Logging and reporting

`logging.DataQualityExecution` holds one row per rule per run: `WorkspaceGuid`, `PipelineRunGuid`, `NotebookGuid`, `SilverLayerEntityId`, `DataQualityRuleId`, `RuleName`, `RuleType`, `Severity`, `TotalRows`, `FailedRows`, `Status`, `Details` and `LogDateTime`.

The `reporting` schema exposes it to the **FMD Data Quality** Power BI report (semantic model `SM_FMD_DATA_QUALITY`):

| View | Purpose |
|---|---|
| `reporting.vw_DataQualityEvaluation` | One row per audit row, with a normalised status label. |
| `reporting.vw_DataQualityRule` | Rule definitions. |
| `reporting.vw_DataQualityRuleCoverage` | Which entities have rules. |
| `reporting.vw_DataQualityEntity` | Entity dimension, including workspace. |
| `reporting.vw_DataQualityDate` | Date dimension. |

The report has three pages: estate overview, quality trends, and entity and rule detail. The setup notebook deploys it into the configuration workspace.

## Related

- [Configure Silver data quality rules](../02-how-to/10-configure-silver-data-quality.md)
- [Data model](./01-data-model.md)
- [Logging and auditing](./02-logging-and-auditing.md)
- [Notebooks](./04-notebooks.md)
