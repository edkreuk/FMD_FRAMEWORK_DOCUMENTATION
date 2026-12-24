---
title: "Data quality reference"
description: "Reference for FMD Silver data quality: rule parameters, execution and severity behaviour, audit columns and the Power BI report."
---

# Silver data quality

The **Data Quality Framework in FMD** helps teams evaluate and handle quality issues in Silver-bound data. It checks each entity's incoming rows against metadata-defined rules before the Silver merge, records each rule result, and applies the configured `Warn`, `Quarantine`, or `Fail` behavior.

Rules are stored in `integration.SilverLayerDataQualityRule`, one set per Silver entity. `NB_FMD_DQ_SILVER` evaluates the active rules after cleansing and before the Silver merge. It measures the cleansed values; it does not transform them.

It is separate from [data cleansing](../09-data-cleansing-framework/05-data-model-reference.md). Cleansing **changes** data; DQ **measures** it and, depending on severity, logs, quarantines or stops the load.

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

A rule with no failing rows is logged as `Passed`. A rule that cannot be evaluated (a missing parameter, an unknown column, invalid JSON) raises an error and stops the entity's load before per-rule DQ result rows are written. `row_count` is table level, so `Quarantine` behaves as `Fail`, and a breach is logged with `FailedRows = 1`.

## Audit logging and reporting

`logging.DataQualityExecution` records each evaluated rule: `WorkspaceGuid`, `PipelineRunGuid`, `NotebookGuid`, `SilverLayerEntityId`, `DataQualityRuleId`, `RuleName`, `RuleType`, `Severity`, `TotalRows`, `FailedRows`, `Status`, `Details` and `LogDateTime`. All rules are evaluated before the notebook decides whether a `Fail` result should stop the entity, so the audit can show every rule result from that evaluation. Writes through `logging.sp_AuditDataQuality` are best effort per rule; an audit-write failure is reported but does not itself fail the load.

When a `Fail` result stops the load, `NB_FMD_DQ_SILVER` writes an error `EndNotebookActivity` row to `logging.NotebookExecution` before raising. If rule evaluation itself raises, the per-rule result-writing step is not reached, so there are no `DataQualityExecution` result rows for that evaluation.

The `reporting` schema exposes it to the **FMD Data Quality** Power BI report (semantic model `SM_FMD_DATA_QUALITY`):

| View | Purpose |
|---|---|
| `reporting.vw_DataQualityEvaluation` | One row per audit row, with a normalised status label. |
| `reporting.vw_DataQualityRule` | Rule definitions. |
| `reporting.vw_DataQualityRuleCoverage` | Which entities have rules. |
| `reporting.vw_DataQualityEntity` | Entity dimension, including workspace. |
| `reporting.vw_DataQualityDate` | Date dimension. |

The `RPT_FMD_DATA_QUALITY` report has three pages:

1. **Estate overview** shows rule coverage and the latest status per entity and rule.
2. **Quality trends** shows pass rates and non-passing evaluations over time, by severity and rule type.
3. **Entity and rule detail** shows the logged status, failed rows, and details for one entity and rule.

The report covers Silver entities registered in FMD, not all data in the tenant. For date-filter behavior, audit-data caveats, deployment, and sharing guidance, see [Data quality reporting](./04-reporting.md).

## Related

- [Configure Silver data quality rules](./06-configure-rules.md)
- [Data quality reporting](./04-reporting.md)
- [Data model](../04-metadata-and-onboarding/01-data-model.md)
- [Logging and auditing](../06-logging-and-operations/01-logging-and-auditing.md)
- [Notebooks](../05-pipelines-and-notebooks/03-notebooks.md)

---

Source: `src/NB_FMD_DQ_CLEANSING.Notebook/notebook-content.py`, `src/NB_FMD_DQ_SILVER.Notebook/notebook-content.py`, and `src/NB_FMD_LOAD_BRONZE_SILVER.Notebook/notebook-content.py` @ [FMD_FRAMEWORK `2ac7246`](https://github.com/edkreuk/FMD_FRAMEWORK/commit/2ac724670f8cbb6259c34c1edac586a5c77c67dd)
Source: `src/Config_Database/logging/Tables/DataQualityExecution.sql`, `src/Config_Database/logging/StoredProcedures/sp_AuditDataQuality.sql`, `src/SM_FMD_DATA_QUALITY.SemanticModel/`, and `src/RPT_FMD_DATA_QUALITY.Report/` @ [FMD_FRAMEWORK `2ac7246`](https://github.com/edkreuk/FMD_FRAMEWORK/commit/2ac724670f8cbb6259c34c1edac586a5c77c67dd)
Source: [FMD_FRAMEWORK_DEPLOYMENT.md, "Silver data quality reporting"](https://github.com/edkreuk/FMD_FRAMEWORK/blob/2ac724670f8cbb6259c34c1edac586a5c77c67dd/FMD_FRAMEWORK_DEPLOYMENT.md#silver-data-quality-reporting)
