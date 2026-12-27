---
title: "Data cleansing reporting"
description: "The reporting views, DirectQuery semantic model and FMD Data Cleansing Power BI report built on logging.CleansingExecution."
---

# Data Cleansing reporting

Part of the [Data Cleansing Framework](./01-overview.md). `logging.CleansingExecution` is exposed through four reporting views, a DirectQuery semantic model and the **FMD Data Cleansing** Power BI report.

| Item | Name | Notes |
|---|---|---|
| SQL views | `reporting.vw_CleansingExecution`, `vw_CleansingEntity`, `vw_CleansingRule`, `vw_CleansingDate` | Shipped in the framework database DACPAC. |
| Semantic model | `SM_FMD_DATA_CLEANSING` | DirectQuery over the execution, entity, rule and date views. |
| Report | `RPT_FMD_DATA_CLEANSING` (FMD Data Cleansing) | Four pages. |

## Report pages

1. **Cleansing Overview**: platform operations and governance; execution activity, measurement coverage, paired quality outcomes and trends, including domain, function and dataset breakdowns.
2. **Cleansing Rule Analysis**: data engineers; invocation and modification counts, correction outcomes, errors and duration by dataset, layer, function and rule ordinal.
3. **Data Quality and Stewardship**: data stewards and domain owners; unresolved observations, correction outcomes, paired quality trends and coverage by domain/dataset. Silver Data Quality remains a separate process.
4. **Cleansing Execution Details**: engineering and operations; attempt history, run identifiers, configuration snapshots, invocation and measurement details, and aggregate outcomes.

The report synchronizes date and layer slicers and provides filters for function, status, run, domain and measurement status. Timestamps use database time.

## Demo report

The demo is populated by the `demo_Sales.Orders` entities and `CleansingRules_demo_Sales_Orders.sql` configuration described in [Audit logging and worked example](./03-audit-and-examples.md). The examples below use the synthetic demo data and intentionally configured outcomes; they are not production measurements.

### Cleansing Overview

![Cleansing Overview showing demo cleansing activity, affected records and measured outcomes](../img/cleansing-overview.png)

The overview combines platform operations with governance: 96 rule observations, 86 affected records and an 89.6% cleansing rate for the selected demo period. It also shows the functions and entities that produced the observations. The `Quality Before` and `Quality After` cards remain 100% when the demo records pass the associated validation in both stages.

### Cleansing Rule Analysis

![Cleansing Rule Analysis showing rule applications, modifications and invocation duration](../img/cleansing-rule-analysis.png)

The rule analysis page separates invocation results from record outcomes. In the demo, `normalize_text` accounts for the largest number of modified observations, followed by `parse_datetime` and `fill_nulls`. The table also exposes the configured-column snapshot and 1-based rule ordinal, so a data engineer can reconcile a result with the entity's cleansing rule array.

### Data Quality and Stewardship

![Data Quality and Stewardship showing paired outcomes and measurement coverage](../img/data-quality-stewardship.png)

The stewardship page uses demo cleansing observations only. It shows unresolved records and paired quality outcomes by domain, dataset and function. It does not create open issues, Silver DQ observations or upstream owner assignments.

### Cleansing Execution Details

![Cleansing Execution Details showing rule-attempt history and run configuration](../img/cleansing-execution-details.png)

The execution details page provides traceability for the demo's rule attempts: entity, layer, function, configured columns, rule ordinal, invocation time and duration. Use it to distinguish a successful function invocation from a later failed Spark write or pipeline action.

## How to read the measures

- **Application rate** is Applied attempts divided by all attempts. It is not a data-quality score or overall pipeline-success rate. With no attempts it is blank; when all selected attempts are errors it is zero.
- **Cleansing Rate (%)** is modified observations divided by evaluated observations across measured attempts. It is not the percentage of distinct source records changed.
- **Failed Cleansing Runs** counts distinct nonblank notebook runs with a recorded invocation or measurement error. It does not include unlogged downstream Spark or pipeline failures.
- Outcome counts are per rule attempt. Repeated rules, retries and executions can count the same source record more than once.
- Disabled, unsupported or failed measurement is not a zero correction result. Blank outcomes mean unknown or unmeasured; measured zero is a valid observation.
- The report does not claim rejected-record/reference counts, repeated record-level corrections, open-issue lifecycle, severity, SLA compliance, data-product ownership or recurring upstream issues. The aggregate audit does not identify individual records across runs.

## Deployment and access

Set this in `NB_SETUP_FMD.ipynb` to create or update the cleansing model and report in the configuration workspace:

```python
deploy_data_cleansing_reporting = True
```

This switch controls reporting deployment only; it does not disable loader auditing. Deploy the updated SQL database, utility notebook, both loaders, cleansing notebook and Silver DQ notebook together. Setup deploys the model before the report, substitutes the actual SQL server/database and model reference, preserves existing item IDs on reruns, and stops on deployment or binding errors.

Setup does not configure SQL credentials or verify live queries. The loader's SQL identity needs `EXECUTE` on `logging.sp_AuditCleansing`; the report's source identity needs `SELECT` on the four reporting views. Configure credentials under the semantic model's **Settings > Gateway and cloud connections** if Fabric requires them, then open the report and confirm live results.

The model adds no row-level security and does not inherit each viewer's source-system permissions. Entity names, rule configuration and error details can be sensitive; limit workspace/app access and grant Build permission only when required.

---

Source: `src/Config_Database/reporting/Views/`, `src/SM_FMD_DATA_CLEANSING.SemanticModel/`, `src/RPT_FMD_DATA_CLEANSING.Report/`, and `FMD_FRAMEWORK_DEPLOYMENT.md` @ [FMD_FRAMEWORK PR #294](https://github.com/edkreuk/FMD_FRAMEWORK/pull/294)
