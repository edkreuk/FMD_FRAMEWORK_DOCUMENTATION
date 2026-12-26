---
title: "Bulk onboarding and the CSV smoke test"
description: "Use PL_TOOLING_POST_ASQL_TO_FMD to register SQL tables and views, and load customer.csv to verify the deployment."
---

# Bulk onboarding and the CSV smoke test

The wiki's bulk-data page describes **metadata onboarding**, not bulk ingestion. `PL_TOOLING_POST_ASQL_TO_FMD` discovers selected SQL objects and registers their three-layer entities. Run the load pipelines afterward to ingest records.

## Bulk onboarding workflow

```mermaid
flowchart TD
    A["Create and register the SQL source connection<br/>Verify source catalog access"] --> B["Set database, namespace, type<br/>and schema-qualified Tables"]
    B --> C["Run PL_TOOLING_POST_ASQL_TO_FMD"]
    C --> D["Discover tables and views<br/>Read columns and infer primary keys"]
    D --> E["Write intermediate metadata<br/>Landing Zone Files/metadata"]
    E --> F["Upsert data source and three-layer entities<br/>Initialize default group membership"]
    F --> G["Review keys, target names and memberships<br/>Configure incremental mode separately if needed"]
    G --> H["Run PL_FMD_LOAD_ALL<br/>with the Data workspace and schedule group"]
    H --> I["Extract source records to Landing Zone"]
    I --> J["Process Bronze and Silver"]
    J --> K["Verify records and audit trail"]
```

The tooling run discovers and registers metadata; only the subsequent load run ingests source records. Review inferred keys before starting that load.

## Register SQL objects in bulk

Create the Fabric SQL source connection, register it in `integration.Connection` and verify that the execution identity can read the source catalog. Run the tooling pipeline with:

| Parameter | Set to |
| --- | --- |
| `ConnectionGuid` | Registered Fabric SQL source connection GUID |
| `Data_WorkspaceGuid` | FMD Data workspace, not the Code workspace |
| `DatasourceName` | Source database name |
| `DatasourceNamespace` | Stable namespace, for example `wwi` |
| `DatasourceType` | `ASQL_01` or the supported `ASQL_02` slot |
| `Tables` | Comma-separated schema-qualified objects, for example `Sales.Orders,Sales.OrderLines` |
| `ScheduleGroupName` | Landing-zone lookup group, default `Default` |

![SQL bulk onboarding pipeline](../img/PL_TOOLING_POST_ASQL_TO_FMD.png)

The pipeline normalizes quotes/parentheses in `Tables`, reads matching tables/views and their column metadata, writes an intermediate metadata file under Landing Zone `Files/metadata`, and calls `sp_UpsertLandingzoneBronzeSilver` for each selected object.

Table primary keys come from catalog metadata. For a view, the discovery attempts to infer keys from a single base table and includes only key columns exposed by the view. Complex views, renamed keys and tables without a primary key require manual verification.

The registration activity currently uses full-load mode, `FilePath = 'fmd'`, Parquet files and no custom notebook. Configure incremental loading separately after registration. Confirm stored target names and primary keys in the database; do not treat a green tooling run as proof of usable entity metadata. Default membership is initialized during entity registration; verify memberships for non-default schedules.

## CSV deployment smoke test

The original wiki example uses `demodata/customer.csv` from the framework repository:

1. Enable `load_demo_data` during setup to register the demo configuration.
2. Upload `customer.csv` to the development `LH_DATA_LANDINGZONE` Files area.
3. Create the source table expected by your deployed demo metadata: `in_customer` for the older non-schema layout, or `in.customer` for a schema-enabled lakehouse.
4. Run `PL_FMD_LOAD_ALL` in the Code workspace with the Data workspace GUID.
5. Verify Landing Zone output, Bronze and Silver records and the audit trail.

Current revisions can also deploy `NB_FMD_LOAD_DEMO_DATA`; use the [deployment guide](../03-deployment-and-configuration/01-deploy.md) for that path. The simple CSV test is distinct from the synthetic [cleansing report demo](../11-data-cleansing-framework/03-audit-and-examples.md).

---

Source: framework `PL_TOOLING_POST_ASQL_TO_FMD`, `demodata/customer.csv` and wiki `Data-Processing.md`, reviewed against `2ac7246`.
