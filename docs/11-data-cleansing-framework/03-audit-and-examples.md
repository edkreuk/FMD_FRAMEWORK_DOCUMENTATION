---
title: "Data cleansing audit logging and worked example"
description: "The logging.CleansingExecution audit records, optional record-level measurement and the Sales Orders worked example."
---

# Audit logging and worked example

Part of the [Data Cleansing Framework](./01-overview.md).

## Execution audit

Each attempted rule is written by `logging.sp_AuditCleansing` to `logging.CleansingExecution`. The audit includes:

| Information | Columns |
|---|---|
| Entity and run context | `WorkspaceGuid`, `PipelineRunGuid`, `NotebookGuid`, `EntityLayer`, `EntityId` |
| Rule identity and snapshot | `RuleOrdinal`, `ConfigurationHash`, `RuleJson`, `FunctionName`, `ConfiguredColumns`, `Parameters` |
| Invocation outcome | `Status`, `DurationMs`, `Details`, `LogDateTime` |
| Optional measurement context and outcomes | `DomainName`, `MeasurementStatus`, `MeasurementDetails`, `RecordsEvaluated`, `AffectedRecords`, `CorrectedRecords`, `UnresolvedRecords`, `FailedRecordsBefore`, `FailedRecordsAfter`, `ValidationRules`, `MeasurementConfiguration` |

`Applied` means the function returned a DataFrame; it does not certify that deferred Spark work, a later Delta write, or the overall pipeline succeeded. `Error` records an immediate configuration or invocation failure. Each retry is a separate attempt, and rule configuration is snapshotted for traceability. If the audit write itself fails, the invocation fails explicitly; when a rule was already failing, its original error is retained with the audit failure as diagnostic context.

An empty rule list creates no attempt audit rows. Invalid rule configuration is not silently skipped. A failure during later Spark evaluation or table writing remains visible through the existing notebook and pipeline logs, not as an invocation error in this table.

## Opt in to exact record measurement

Execution auditing does not require record measurement. Exact before/after comparison is opt-in per entity through `integration.CleansingObservability` and `integration.sp_UpsertCleansingObservability`. Without a configuration row, or when `Enabled = 0`, FMD does not run Spark actions solely to measure outcomes.

The configuration requires a Bronze or Silver entity ID, an explicit business `DomainName`, and a JSON `ValidationRules` array. Use each rule's **1-based ordinal** in the entity's cleansing rule list. An inline validation definition can be used for either layer. Silver associations can instead reference an active configured Silver DQ rule by `DataQualityRuleId`; that reference supplies a validation definition and does not run or record a DQ evaluation.

For example, after replacing the entity ID and aligning the ordinal and column names with the configured Silver cleansing rule:

```sql
DECLARE @SilverLayerEntityId BIGINT = 1;

EXEC integration.sp_UpsertCleansingObservability
    @EntityLayer = 'Silver',
    @EntityId = @SilverLayerEntityId,
    @Enabled = 1,
    @DomainName = N'Sales',
    @ValidationRules = N'[
      {"ordinal":2,"rules":[
        {"RuleName":"Backorder flag present","RuleType":"not_null",
         "Columns":"IsUndersupplyBackordered","Parameters":null}
      ]}
    ]';
```

Supported record-level validation types are `not_null`, `unique`, `range`, `regex`, `accepted_values`, `length` and `custom_expression`. Table-level `row_count` is not supported for record outcome measurement. If no validation is associated with a cleansing rule, affected records can still be counted, but corrected and unresolved outcomes remain unknown.

Measurement requires stable, unique, non-null primary keys from the linked Bronze entity and row-preserving transformations. Missing or changed keys, added/dropped records, missing columns, or unsupported validation produce `Unsupported` measurement with null counts. Configuration, Spark, or validation errors produce `Error`, are audited and raised. Measurement stores aggregate counts and configuration, not source records or before/after values.

## Reading the measured outcomes

- **Affected Records** counts records where at least one configured column changed.
- **Corrected Records** counts affected records that pass every associated validation after cleansing.
- **Unresolved Records** counts all records that still fail any associated validation after cleansing; it is not restricted to affected records.
- **Failed Records Before/After** count records failing the associated validations in each paired evaluation. **Quality Before/After** are pass rates for those validations, not estate-wide scores; improvement is the difference in percentage points.
- Null means unknown or unmeasured; a measured zero is a real result. Totals are observations per rule attempt, not distinct records across rules, retries or runs.

Cleansing measurement does not apply DQ severity, quarantine rows, or write `logging.DataQualityExecution` records. The Silver DQ process remains a separate step after cleansing.

## Worked example: Sales Orders

The feature includes a synthetic `demo_Sales.Orders` dataset and `demodata/CleansingRules_demo_Sales_Orders.sql`. The sample configures five Bronze and two Silver cleansing rules, associates validations with selected cleansing-rule ordinals, and assigns the entities to the `Sales` domain. Its companion CSV is invented demo data, not an export of WideWorldImporters.

To exercise the sample, deploy the revision with `load_demo_data = True` and `deploy_data_cleansing_reporting = True`, then run `PL_FMD_LOAD_ALL` for the `Demo Sales Cleansing` schedule group in an isolated development workspace. Setup registers the demo entities and rules but does not run the ingestion pipelines. The report is populated by actual loader attempts; applying the SQL configuration alone does not create report observations.

The optional deliberate-error mode in the demo script appends an unregistered Silver function to demonstrate an audited invocation error. It deliberately fails that run; leave it disabled in shared or production workloads.

## Demo report values

After running the demo, the report can show the following example totals for an unchanged date and layer selection:

| Area | Example demo value | Meaning |
|---|---:|---|
| Records Evaluated | `96` | Rule observations with a measurement result |
| Affected Records | `86` | Observations where at least one configured column changed |
| Cleansing Rate | `89.6%` | Modified observations divided by evaluated observations |
| Rule Applications | `11` | Cleansing rule attempts for the selected demo data |
| Error Applications | `1` | A recorded invocation or measurement error |
| Average Invocation Duration | `98.5 ms` | Mean duration across the eight measured demo applications |
| Failed Cleansing Runs | `2` | Distinct notebook runs with a recorded invocation or measurement error |

The demo includes three entities in its report selection:

| Entity | Example totals |
|---|---|
| `demo_Sales.Orders` Bronze | 7 rule applications, 71 affected records, 24 corrected records |
| `demo_Sales.Orders` Silver | 3 rule applications, 15 affected records, 12 corrected records |
| `Sales.Customers` Silver | 1 rule application |

These values describe the synthetic report state in the screenshots in [Data cleansing reporting](./04-reporting.md). Re-running the demo, changing the date range, changing the layer or enabling the deliberate-error mode can change the totals. The date slicer selects audit rows by database time and the layer slicer filters the entity layer.

---

Source: `src/Config_Database/integration/Tables/CleansingObservability.sql`, `src/Config_Database/integration/StoredProcedures/sp_UpsertCleansingObservability.sql`, `src/Config_Database/logging/Tables/CleansingExecution.sql`, `src/Config_Database/logging/StoredProcedures/sp_AuditCleansing.sql`, and `demodata/CleansingRules_demo_Sales_Orders.sql` @ [FMD_FRAMEWORK PR #294](https://github.com/edkreuk/FMD_FRAMEWORK/pull/294)
