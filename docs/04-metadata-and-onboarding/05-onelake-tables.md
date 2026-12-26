---
title: "Ingest OneLake tables"
description: "Register OneLake table metadata, verify the source lakehouse binding and run the FMD Landing Zone to Silver flow."
---

# Ingest OneLake tables

Use `ONELAKE` connections and `ONELAKE_TABLES_01` data sources to read lakehouse Delta tables through `PL_FMD_LDZ_COMMAND_ONELAKE` and `PL_FMD_LDZ_COPY_FROM_ONELAKE_TABLES_01`.

For a worked three-row example, start with [CSV preparation](../01-getting-started/04-load-a-csv.md) and [the ingestion tutorial](../01-getting-started/03-ingest-a-table.md).

## Workflow

```mermaid
flowchart TD
    A["Deploy FMD<br/>Prepare source access and destination lakehouses"] --> B["Register ONELAKE connection<br/>and ONELAKE_TABLES_01 data source"]
    B --> C["Register Landing Zone, Bronze and Silver entities<br/>Verify keys and schedule-group membership"]
    C --> D{"Copy activity bound to<br/>the intended source lakehouse?"}
    D -->|No| E["Configure source workspace and lakehouse IDs<br/>Keep the destination sink unchanged"]
    E --> D
    D -->|Yes| F["Run PL_FMD_LOAD_ALL<br/>Data_WorkspaceGuid + ScheduleGroupName"]
    F --> G["OneLake command and copy pipeline<br/>Read SourceSchema + SourceName"]
    G --> H["Landing Zone Parquet files"]
    H --> I["Bronze merge"]
    I --> J["Silver processing"]
    J --> K["Verify records, queues and audit trail"]
```

The source-binding check is essential: the shipped activity uses destination metadata for its source lakehouse too. This flow does not imply SQL-watermark filtering on the OneLake table connector.

## 1. Prepare the source and destination

Deploy FMD and register the Data workspace and its three lakehouses first. Create or reuse the Fabric OneLake connection and ensure the execution identity can read the source table and write Landing Zone files. Keep the source workspace/lakehouse IDs separate from the FMD destination workspace/lakehouse IDs.

## 2. Register metadata

Run this in the configuration database, replacing the GUIDs and names. The example uses full extraction.

```sql
DECLARE @ConnectionGuid UNIQUEIDENTIFIER = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
DECLARE @DataWorkspaceGuid UNIQUEIDENTIFIER = 'ffffffff-0000-1111-2222-333333333333';

EXEC integration.sp_UpsertConnection
    @ConnectionGuid = @ConnectionGuid,
    @Name = N'CON_FMD_ONELAKE_SALES', @Type = N'ONELAKE', @IsActive = 1;

DECLARE @ConnectionId INT;
SELECT @ConnectionId = ConnectionId
FROM integration.Connection WHERE ConnectionGuid = @ConnectionGuid;

EXEC integration.sp_UpsertDataSource
    @ConnectionId = @ConnectionId, @DataSourceId = 0,
    @Name = N'LH_GOLD_SALES', @Namespace = 'sales',
    @Type = 'ONELAKE_TABLES_01', @Description = N'Sales lakehouse tables',
    @IsActive = 1;
```

Capture the returned `DataSourceId` and use it below. `@DataSourceId = 0` creates a new data source; supply the existing ID on subsequent updates instead of repeatedly creating rows.

```sql
DECLARE @DataSourceId INT = 1; -- replace with the returned ID
DECLARE @DataWorkspaceGuid UNIQUEIDENTIFIER = 'ffffffff-0000-1111-2222-333333333333';
EXEC integration.sp_UpsertLandingzoneBronzeSilver
    @DataSourceId = @DataSourceId, @WorkspaceGuid = @DataWorkspaceGuid,
    @SourceSchema = N'dbo', @SourceName = N'FactSales',
    @TargetSchema = N'sales', @TargetName = N'fact_sales',
    @SourceCustomSelect = NULL,
    @FileName = N'fact_sales', @FilePath = N'onelake_tables',
    @FileType = N'parquet', @IsIncremental = 0,
    @IsIncrementalColumn = NULL, @CustomNotebookName = NULL,
    @PrimaryKeys = N'SalesId';
```

The procedure returns the three layer entity IDs and adds default schedule-group membership. Primary keys must exist in the source and be unique and non-null.

## 3. Verify the deployed copy activity

Open `CP_SOURCE_datalandingzone` in `PL_FMD_LDZ_COPY_FROM_ONELAKE_TABLES_01` before running:

| Setting | Current framework definition |
| --- | --- |
| Source workspace | `@item().WorkspaceGuid` |
| Source lakehouse | `@item().TargetLakehouseGuid` |
| Source schema | `@item().SourceSchema` |
| Source table | `@item().SourceName` |
| Sink | FMD Landing Zone `Files` |

The current source binding uses the destination metadata's workspace and lakehouse. Registering a different data-source name does **not** select another source lakehouse. If reading from a different lakehouse, configure the source linked service to that source's workspace and item ID, leaving the sink unchanged. A shared copy pipeline has one source binding: do not change it without checking other registered entities and preserve the customization across redeployment.

The old wiki instructed readers to name tables `<SourceSchema>_<SourceName>`. Current code passes schema and table separately. Inspect your deployed revision rather than renaming tables to match the older example.

## 4. Run and verify

Run `PL_FMD_LOAD_ALL` with the destination `Data_WorkspaceGuid` and the desired `ScheduleGroupName` (`Default` unless changed). Confirm group membership, Landing Zone Parquet files, Bronze/Silver tables and the copy/notebook audit rows. See [Schedule groups](../06-schedule-groups/01-schedule-groups.md) and [failure diagnosis](../07-operations/03-diagnose-a-failed-load.md).

The OneLake table source does not use the SQL `SourceDataRetrieval` query. Do not assume setting an incremental column adds a SQL watermark predicate to this connector.

---

Source: framework `src/PL_FMD_LDZ_COPY_FROM_ONELAKE_TABLES_01.DataPipeline/pipeline-content.json`, `src/Config_Database/integration/StoredProcedures/` at `2ac7246`.
