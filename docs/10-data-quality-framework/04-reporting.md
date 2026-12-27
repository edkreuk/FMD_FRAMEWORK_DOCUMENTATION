---
title: "Data quality reporting"
description: "The semantic model and Power BI report built on the FMD data quality audit trail, deployed by NB_SETUP_FMD."
---

# Data quality reporting

Part of the [Data Quality Framework](./01-overview.md). The audit rows written to `logging.DataQualityExecution` (see [Audit logging](./03-audit-and-examples.md)) are exposed through a semantic model and a Power BI report, both deployed by `NB_SETUP_FMD`.

| Item | Name | Notes |
| --- | --- | --- |
| SQL views | `reporting.vw_DataQualityEntity`, `Rule`, `RuleCoverage`, `Evaluation`, `Date` | in `SQL_FMD_FRAMEWORK`, shipped in the DACPAC |
| Semantic model | `SM_FMD_DATA_QUALITY` | DirectQuery over the five views: five tables, five relationships |
| Report | `RPT_FMD_DATA_QUALITY` (FMD Data Quality) | three pages |

It covers the Silver entities registered in this framework, not all data in the tenant.

## Report pages

1. **Estate overview**: rule coverage (entities with active rules, rules never evaluated), latest status per entity and rule.
2. **Quality trends**: pass rate and non-passing evaluations over time, by severity and rule type.
3. **Entity and rule detail**: one entity and rule at a time, with the logged status, failed rows, and details.

The report uses the FMD branding: teal `#0F766E` as primary colour, navy backgrounds, and the FMD logo and cover image on every page. Status colours stay distinct from the brand palette: Passed `#107C41`, Warned `#8A5700`, Quarantined `#6B3FA0`, Failed `#B42318`.

## Demo report

The demo is populated by the `SilverDataQualityRules_PurchaseOrderLines.sql` configuration and the active Silver entities described in [Audit logging and worked example](./03-audit-and-examples.md). The screenshots show synthetic and sample observations; they are not evidence that tenant data is healthy.

### Estate overview

![FMD Data Quality estate overview showing rule coverage and latest outcomes](../img/data-quality-estate-overview.png)

The estate overview combines current configuration with the latest active-rule observations. In the demo state:

- 20 Silver entities are active.
- Rule coverage is 20%.
- The latest active-rule pass rate is 74.1%.
- 20 rules pass at their latest result, 4 are warned and 3 are quarantined.
- WideWorldImporters, `LH_DATA_LANDINGZONE` and Contoso have active entities without results.

The coverage table is a metadata snapshot. The date slicer does not change active entities or latest status; it affects historical evaluation pages only.

### Quality trends

![FMD Data Quality trends showing pass rate and rule violations](../img/data-quality-trends.png)

The trends page shows daily pass rate and logged evaluation outcomes. In the displayed demo:

- 23 evaluations passed.
- 7 evaluations were warned.
- 6 evaluations were quarantined.
- WideWorldImporters accounts for 2080 row/rule violations.
- `LH_DATA_LANDINGZONE` accounts for 12.

The pass chart is blank where no evaluation results exist. The violation chart counts row/rule pairs, not unique records, and excludes `row_count` rules.

### Entity and rule detail

![FMD Data Quality entity and rule detail showing configured rules](../img/data-quality-entity-detail.png)

The detail page filters by workspace, entity, rule and evaluation date. It shows the all-history configured-rule snapshot and the latest logged row/rule detail. In the demo screenshot:

| Entity | Configured rules |
| --- | ---: |
| `demo_Purchasing.PurchaseOrderLines` | 9 |
| `demo_Sales.Orders` | 1 |
| `Purchasing.PurchaseOrderLines` | 9 |
| `Purchasing.PurchaseOrders` | 8 |

The recorded detail table retains repeated audit rows and their timestamps. It is not a list of source records, and a row/rule pair may represent the same source record in multiple runs.

## How to read the numbers

- **Coverage is not history.** Coverage and *latest status* describe the current configuration and the latest observation per entity and rule. The date filter does not change them. It applies only to historical evaluations.
- **Never Evaluated is not healthy.** An active rule without audit rows is shown as *Never Evaluated*. Conflicting observations at the latest timestamp are *Ambiguous*.
- **Latest is not a complete run.** Latest results are per entity and rule across all history. They do not prove a full pipeline run succeeded.
- **Row checks count per rule.** Row-rule checks and violations count a record once per evaluated rule, not once per distinct record.
- **`row_count` is table level.** Its breaches are shown separately and excluded from the row pass rate.
- **Audit-data issues.** Invalid counters and unknown statuses are flagged, and corrupt rows cannot add to the pass-rate numerator.
- **Sentinel key `-1`.** Audit rows that cannot be matched to an entity or rule map to key `-1` and show as unknown rather than disappearing.
- **Timestamps use database time.**

## Deployment

Set `deploy_data_quality_reporting = True` in `NB_SETUP_FMD.ipynb`. Setup deploys the database first, then the model, then the report:

1. The model is imported with the actual SQL server and database name substituted for placeholders. No connection ID, password, or token is stored.
2. The report is imported with its `definition.pbir` converted from a path reference to a reference to the deployed model.
3. Reruns update the existing items.

After deployment, open the model's **Settings > Gateway and cloud connections** and set credentials if Fabric asks. The querying identity needs `SELECT` on the `reporting` views. Setup does not verify credentials, so open the report and confirm live results.

The model adds no row-level security. Entity names and rule configuration can be sensitive: share the report through the configuration workspace or an app, and give Build permission only to those who need it.

---

Source: `src/Config_Database/reporting/Views/`, `src/SM_FMD_DATA_QUALITY.SemanticModel/`, `src/RPT_FMD_DATA_QUALITY.Report/`
Source: `FMD_FRAMEWORK_DEPLOYMENT.md` (section "Silver data quality reporting")
