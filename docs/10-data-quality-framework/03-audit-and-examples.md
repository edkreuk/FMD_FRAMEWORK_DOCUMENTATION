---
title: "Data quality audit logging and worked example"
description: "The logging.DataQualityExecution audit table and a complete worked data quality rule set for a Silver entity."
---

# Audit logging and worked example

Part of the [Data Quality Framework](./01-overview.md).

## Logging

Each evaluated rule writes one row to `logging.DataQualityExecution` through `logging.sp_AuditDataQuality`.

| Column | Meaning |
| --- | --- |
| `WorkspaceGuid`, `PipelineRunGuid`, `NotebookGuid` | the same identifiers the notebook audit rows carry, for joining to `logging.NotebookExecution` |
| `SilverLayerEntityId`, `DataQualityRuleId`, `RuleName`, `RuleType`, `Severity` | the rule that was evaluated |
| `TotalRows` | rows evaluated |
| `FailedRows` | rows that violated the rule (for `row_count`, 1 when the bounds are breached) |
| `Status` | `Passed`, `Warned`, `Quarantined`, or `Failed` |
| `Details` | extra context, for example the row count and bounds of a `row_count` rule |
| `LogDateTime` | time the row was written |

Audit writes are best effort per rule. A failure to write one audit row is printed and does not fail the load.

When a `Fail` rule stops the load, the notebook also writes an `EndNotebookActivity` row to `logging.NotebookExecution` with `{"Action":"Error", ...}`, so the failure shows up in the usual [failed-load diagnosis](../07-operations/03-diagnose-a-failed-load.md) query.

Latest results per entity:

```sql
SELECT TOP (50) SilverLayerEntityId, RuleName, RuleType, Severity,
       Status, FailedRows, TotalRows, LogDateTime
FROM   [logging].[DataQualityExecution]
WHERE  Status <> 'Passed'
ORDER  BY LogDateTime DESC;
```

## Worked example: `wwi.Purchasing_PurchaseOrderLines`

The framework repository contains `demodata/SilverDataQualityRules_PurchaseOrderLines.sql`, which registers rules for the WideWorldImporters purchase order lines table. It looks the entity up by schema and name, so adjust `@Schema` and `@Name` to match your `SilverLayerEntity` row.

| Rule | Type | Severity | Definition |
| --- | --- | --- | --- |
| Keys not null | `not_null` | Quarantine | `PurchaseOrderLineID;PurchaseOrderID;StockItemID` |
| PurchaseOrderLineID unique | `unique` | Quarantine | `PurchaseOrderLineID` |
| OrderedOuters positive | `range` | Quarantine | `{"min": 1}` on `OrderedOuters` |
| ReceivedOuters not negative | `range` | Warn | `{"min": 0}` on `ReceivedOuters` |
| ExpectedUnitPricePerOuter not negative | `range` | Warn | `{"min": 0}` on `ExpectedUnitPricePerOuter` |
| Description length | `length` | Warn | `{"min": 1, "max": 100}` on `Description` |
| Finalized lines have receipt date | `custom_expression` | Warn | `IsOrderLineFinalized = false OR LastReceiptDate IS NOT NULL` |
| ReceivedOuters within tolerance | `custom_expression` | Warn | `ReceivedOuters <= OrderedOuters * 1.1` |
| Table not empty | `row_count` | Fail | `{"min": 1}` |

## Demo report values

The demo report can show the following synthetic and configured values:

| Area | Example demo value | Meaning |
| --- | ---: | --- |
| Active Silver entities | `20` | Registered Silver entities in the selected metadata estate |
| Rule coverage | `20%` | Entities with at least one active rule divided by active Silver entities |
| Latest active-rule pass rate | `74.1%` | Passed latest active-rule outcomes divided by all latest active-rule outcomes |
| Latest passed rules | `20` | Rules currently passing at their latest observation |
| Latest warned rules | `4` | Rules currently warned at their latest observation |
| Latest quarantined rules | `3` | Rules currently quarantined at their latest observation |
| Logged passed evaluations | `23` | Passed evaluation rows in the selected history |
| Logged warned evaluations | `7` | Warned evaluation rows in the selected history |
| Logged quarantined evaluations | `6` | Quarantined evaluation rows in the selected history |

WideWorldImporters is shown with 2080 row/rule violations and `LH_DATA_LANDINGZONE` with 12 in the trend screenshot. The detail screenshot shows 9 configured rules for `demo_Purchasing.PurchaseOrderLines`, 1 for `demo_Sales.Orders`, 9 for `Purchasing.PurchaseOrderLines` and 8 for `Purchasing.PurchaseOrders`.

Change the data source, workspace, entity, rule or evaluation-date filter and rerun `PL_FMD_LOAD_ALL` to replace the demo state. Active-rule coverage, latest status and historical evaluation counts are different report concepts and should not be interpreted as an estate-wide quality score.

## Things to know

- **Columns refer to the data being loaded**, after cleansing. The technical columns added later (`HashedNonKeyColumns`, `IsCurrent`, `RecordStartDate`, and so on) do not exist yet and cannot be used in a rule. `HashedPKColumn` and `RecordLoadDate` come from Bronze and can be.
- **Quarantine and change detection interact.** A row that was valid, then becomes invalid and is quarantined, disappears from the incoming set and is soft-deleted in Silver. When it becomes valid again it is inserted as a new version.
- **Rules cost a pass over the data.** The DataFrame is persisted once and all rules are counted in a single aggregation. `unique` uses a window over the listed columns, which shuffles the data. Prefer it on key columns.
- **Deployment.** The tables and procedures ship in the compiled DACPAC, and `NB_FMD_DQ_SILVER` is part of the deployed item set. Redeploy the framework to get them, then register rules.

---

Source: `src/Config_Database/integration/Tables/SilverLayerDataQualityRule.sql`
Source: `src/Config_Database/integration/StoredProcedures/sp_UpsertSilverDataQualityRule.sql`
Source: `src/Config_Database/execution/StoredProcedures/sp_GetSilverDataQualityRule.sql`
Source: `src/Config_Database/logging/{Tables/DataQualityExecution,StoredProcedures/sp_AuditDataQuality}.sql`
Source: `src/NB_FMD_DQ_SILVER.Notebook/notebook-content.py`
Source: `src/NB_FMD_LOAD_BRONZE_SILVER.Notebook/notebook-content.py`
Source: `demodata/SilverDataQualityRules_PurchaseOrderLines.sql` (framework PR [#293](https://github.com/edkreuk/FMD_FRAMEWORK/pull/293))
