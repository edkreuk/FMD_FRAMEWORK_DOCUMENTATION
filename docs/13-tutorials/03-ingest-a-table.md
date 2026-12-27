---
title: "Tutorial: ingest a table through FMD"
description: "Register a OneLake tutorial table, run the FMD load pipeline and verify Landing Zone, Bronze and Silver results."
---

# Ingest a table through FMD

**Outcome:** a three-row source table becomes Landing Zone Parquet, current-state Bronze and historical Silver data. This tutorial uses a development workspace and the table created in [Load a CSV file](./04-load-a-csv.md). It does not deploy FMD or modify a production source.

## Prerequisites

Deploy FMD using the [deployment guide](../03-deployment-and-configuration/01-deploy.md). Record your development Data workspace GUID and the GUIDs of `LH_DATA_LANDINGZONE`, `LH_BRONZE_LAYER` and `LH_SILVER_LAYER`. The Code workspace contains `PL_FMD_LOAD_ALL`; its configuration variable library must point to the correct configuration database.

The source is `tutorial.customers` in the Landing Zone lakehouse (`tutorial_customers` on a non-schema lakehouse). Complete the CSV tutorial first.

```mermaid
flowchart LR
    A["tutorial.customers<br/>3 source rows"] --> B["Register source entity"]
    B --> C["Verify metadata and source binding"]
    C --> D["PL_FMD_LOAD_ALL"]
    D --> E["Landing Zone Parquet"]
    E --> F["Bronze merge"]
    F --> G["Silver history"]
    G --> H["Verify 3 current keys and audit records"]
```

## 1. Find the OneLake data source

In the **configuration SQL database**, not the lakehouse SQL endpoint:

```sql
SELECT DS.DataSourceId, DS.Name, DS.Namespace, C.ConnectionGuid
FROM integration.DataSource DS
JOIN integration.Connection C ON C.ConnectionId = DS.ConnectionId
WHERE C.Type = 'ONELAKE' AND DS.Type = 'ONELAKE_TABLES_01';
```

Use the deployment-created data source for `LH_DATA_LANDINGZONE`. If it is missing, follow [OneLake registration](../04-metadata-and-onboarding/05-onelake-tables.md); do not create duplicate data-source rows.

## 2. Register the tutorial entity

Replace both values below with your actual metadata ID and Data workspace GUID:

```sql
DECLARE @DataSourceId INT = 1; -- replace with the selected ID
DECLARE @DataWorkspaceGuid UNIQUEIDENTIFIER = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
EXEC integration.sp_UpsertLandingzoneBronzeSilver
    @DataSourceId = @DataSourceId, @WorkspaceGuid = @DataWorkspaceGuid,
    @SourceSchema = N'tutorial', @SourceName = N'customers',
    @TargetSchema = N'tutorial', @TargetName = N'customers',
    @SourceCustomSelect = NULL, @CustomNotebookName = NULL,
    @FileName = N'tutorial_customers', @FilePath = N'tutorial',
    @FileType = N'parquet', @IsIncremental = 0,
    @IsIncrementalColumn = NULL, @PrimaryKeys = N'CustomerId';
```

Record the returned `LandingzoneEntityId`, `BronzeLayerEntityId` and `SilverLayerEntityId`. Do not infer them from each other.

## 3. Check the extraction lookup

```sql
SELECT EntityId, ConnectionType, DataSourceType, SourceSchema, SourceName,
       WorkspaceGuid, TargetLakehouseGuid, ScheduleGroupName
FROM execution.vw_LoadSourceToLandingzone
WHERE SourceSchema = N'tutorial' AND SourceName = N'customers';
```

Expect `ONELAKE`, `ONELAKE_TABLES_01`, your Data workspace and default membership. Open the OneLake table copy activity and verify the source workspace/lakehouse and schema/table. For a non-schema source, configure its actual table name rather than assuming schema-aware lookup works unchanged. See [the source-binding check](../04-metadata-and-onboarding/05-onelake-tables.md).

## 4. Run the load

Run `PL_FMD_LOAD_ALL` in the **Code** workspace with `Data_WorkspaceGuid` set to your **Data** workspace and `ScheduleGroupName = Default`.

`Default` can include other entities. In a shared development environment, use a dedicated [schedule group](../06-schedule-groups/01-schedule-groups.md) and explicitly review membership before running. Bronze and Silver still consume shared pending queues.

## 5. Verify the result

Find the Parquet output under Landing Zone Files using `TargetFilePath` and `TargetFileName` from the lookup. In Bronze and Silver, FMD names the table from the data-source namespace plus `tutorial_customers`: schema-enabled paths use `Tables/<Namespace>/tutorial_customers`, and non-schema paths use `Tables/<Namespace>_tutorial_customers`.

In a Spark notebook, use the actual Silver lakehouse GUID and namespace:

```python
silver_path = (
    "abfss://<data-workspace-guid>@onelake.dfs.fabric.microsoft.com/"
    "<silver-lakehouse-guid>/Tables/<namespace>/tutorial_customers"
)
silver = spark.read.format("delta").load(silver_path)
assert silver.filter("IsCurrent = 1 AND IsDeleted = 0").count() == 3
assert silver.filter("IsCurrent = 1 AND IsDeleted = 0").select("CustomerId").distinct().count() == 3
```

Use the non-schema path when applicable. Confirm successful pipeline, copy and notebook audit records, not just a green top-level run. For missing results, follow [failure diagnosis](../07-operations/03-diagnose-a-failed-load.md).

## Next

Use [the SQL source tutorial](./06-add-a-sql-source.md) for a database source or [the custom extractor tutorial](./05-custom-extraction-notebook.md) for Python/API ingestion.

These steps follow framework `2ac7246`; they are a reproducible walkthrough, not a claim that this tutorial was executed in your tenant.
