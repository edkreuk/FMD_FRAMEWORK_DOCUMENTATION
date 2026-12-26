---
title: "Configure Silver data quality rules"
description: "How-to: add data quality rules to a Silver entity through metadata and read the result in the audit trail."
---

# Configure Silver data quality rules

This page shows how to add data quality rules to a Silver entity and read the result. For the rule types, parameters and severities, see the [Silver data quality reference](./05-data-model-reference.md).

## Before you start

- The entity is registered in `integration.SilverLayerEntity`. Note its `SilverLayerEntityId`.
- The database includes `integration.SilverLayerDataQualityRule`. It is created by the setup notebook; an older deployment gets it by [re-running the setup](../03-deployment-and-configuration/03-upgrade-the-framework.md).

## 1. Find the entity id

```sql
SELECT SilverLayerEntityId, [Schema], Name
FROM integration.SilverLayerEntity;
```

## 2. Add rules

Call `integration.sp_UpsertSilverDataQualityRule` once per rule. Running it again with the same `@RuleName` updates the rule.

```sql
EXEC integration.sp_UpsertSilverDataQualityRule
     @SilverLayerEntityId = 1, @RuleName = 'CustomerId not null',
     @RuleType = 'not_null', @Columns = 'CustomerId', @Severity = 'Quarantine';

EXEC integration.sp_UpsertSilverDataQualityRule
     @SilverLayerEntityId = 1, @RuleName = 'Status is known',
     @RuleType = 'accepted_values', @Columns = 'Status',
     @Parameters = '{"values": ["Open", "Closed"]}', @Severity = 'Warn';

EXEC integration.sp_UpsertSilverDataQualityRule
     @SilverLayerEntityId = 1, @RuleName = 'Amount is positive',
     @RuleType = 'custom_expression',
     @Parameters = '{"expression": "Amount > 0"}', @Severity = 'Fail';
```

Start with `Warn`. Move a rule to `Quarantine` or `Fail` once you have seen how many rows it flags.

## 3. Disable a rule

```sql
EXEC integration.sp_UpsertSilverDataQualityRule
     @SilverLayerEntityId = 1, @RuleName = 'Status is known',
     @RuleType = 'accepted_values', @Columns = 'Status',
     @Parameters = '{"values": ["Open", "Closed"]}', @IsActive = 0;
```

The upsert replaces every column, so repeat the other values when you change one.

## 4. Run the load and check the result

Run `PL_FMD_LOAD_SILVER` (or `PL_FMD_LOAD_ALL`), then query the log:

```sql
SELECT RuleName, RuleType, Severity, TotalRows, FailedRows, Status, Details
FROM logging.DataQualityExecution
WHERE SilverLayerEntityId = 1
ORDER BY LogDateTime DESC;
```

- `Quarantined` rows are in `<silver table>_DQ_Quarantine` in the Silver lakehouse.
- A `Failed` rule stops the entity. The pipeline run shows `Data quality check failed: <rule> (<n> rows)`.
- The **FMD Data Quality** report shows the same data per entity and rule.

## Try it with demo data

The repository contains two ready-made rule sets in `demodata/`:

| File | Entity |
|---|---|
| `SilverDataQualityRules_PurchaseOrderLines.sql` | `wwi.Purchasing_PurchaseOrderLines` |
| `SilverDataQualityRules_demo_PurchaseOrders.sql` | `demo_Purchasing.PurchaseOrders`, loaded from `demo_Purchasing_PurchaseOrders.csv` with deliberate issues |

The `demo_` prefix keeps the demo tables from overwriting existing ones. The setup notebook can create and load the demo entity.

## Troubleshooting

| Symptom | Cause |
|---|---|
| The call fails with `SilverLayerEntity not found.` | Wrong `@SilverLayerEntityId`. |
| Insert fails on a check constraint | `RuleType` or `Severity` is not one of the allowed values, or `Parameters` is not valid JSON. |
| The Silver notebook stops with a `ValueError` naming the rule | A required parameter is missing, for example an empty `values` list, or a listed column does not exist in the Silver DataFrame. |
| `custom_expression` flags every row | The expression must describe a **valid** row. |
