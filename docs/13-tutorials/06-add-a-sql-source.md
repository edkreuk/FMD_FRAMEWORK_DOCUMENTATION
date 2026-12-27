---
title: "Tutorial: add a new SQL source"
description: "Create a SQL connection, register a database and table through FMD stored procedures and verify ingestion without rerunning setup."
---

# Add a new SQL source

**Outcome:** a new SQL database/table is ingested without cloning an FMD pipeline or rerunning setup. Use Azure SQL or a supported SQL Server connection; SQL Managed Instance has a different [connector type](../04-metadata-and-onboarding/02-supported-sources.md).

## 1. Prepare a small source table

In a development **source SQL database**, create this new table once:

```sql
CREATE TABLE dbo.FmdTutorialCustomers (
    CustomerId INT NOT NULL PRIMARY KEY,
    CustomerName NVARCHAR(100) NOT NULL
);
INSERT INTO dbo.FmdTutorialCustomers (CustomerId, CustomerName)
VALUES (1, N'Example Customer One'),
       (2, N'Example Customer Two'),
       (3, N'Example Customer Three');
```

Alternatively select an existing read-only table with a stable unique key, then change all names and verification counts below accordingly.

```mermaid
flowchart LR
    A["Create Fabric SQL connection"] --> B["sp_UpsertConnection<br/>Type SQL"]
    B --> C["sp_UpsertDataSource<br/>Type ASQL_01"]
    C --> D["Register table and primary key"]
    D --> E["Verify lookup and run PL_FMD_LOAD_ALL"]
    E --> F["Check 3 Silver keys"]
```

## 2. Create the Fabric connection

Use **Manage connections and gateways** to create a connection to the source server/database. Configure the appropriate gateway for private/on-premises access. Test it, grant the pipeline execution identity access and record its Fabric connection GUID.

This GUID is not a workspace ID, database item ID or metadata `ConnectionId`. The credentials remain in the connection, not the FMD SQL metadata.

## 3. Register connection, database and table

Run the following in the **FMD configuration database**. Replace the GUIDs and `TutorialDatabase` with the actual source database name:

```sql
DECLARE @ConnectionGuid UNIQUEIDENTIFIER = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
DECLARE @DataWorkspaceGuid UNIQUEIDENTIFIER = 'ffffffff-0000-1111-2222-333333333333';
DECLARE @DatabaseName NVARCHAR(100) = N'TutorialDatabase';
DECLARE @ConnectionId INT, @DataSourceId INT;

EXEC integration.sp_UpsertConnection
    @ConnectionGuid = @ConnectionGuid, @Name = N'CON_FMD_TUTORIAL_SQL',
    @Type = 'SQL', @IsActive = 1;

SELECT @ConnectionId = ConnectionId
FROM integration.Connection WHERE ConnectionGuid = @ConnectionGuid;
SELECT @DataSourceId = DataSourceId
FROM integration.DataSource
WHERE ConnectionId = @ConnectionId AND Name = @DatabaseName AND Type = 'ASQL_01';

EXEC integration.sp_UpsertDataSource
    @ConnectionId = @ConnectionId, @DataSourceId = @DataSourceId,
    @Name = @DatabaseName, @Namespace = 'tutsql', @Type = 'ASQL_01',
    @Description = N'Tutorial SQL source', @IsActive = 1;

SELECT @DataSourceId = DataSourceId
FROM integration.DataSource
WHERE ConnectionId = @ConnectionId AND Name = @DatabaseName AND Type = 'ASQL_01';

EXEC integration.sp_UpsertLandingzoneBronzeSilver
    @DataSourceId = @DataSourceId, @WorkspaceGuid = @DataWorkspaceGuid,
    @SourceSchema = N'dbo', @SourceName = N'FmdTutorialCustomers',
    @TargetSchema = N'tutorial', @TargetName = N'sql_customers',
    @SourceCustomSelect = NULL, @CustomNotebookName = NULL,
    @FileName = N'sql_customers', @FilePath = N'tutorial',
    @FileType = N'parquet', @IsIncremental = 0,
    @IsIncrementalColumn = NULL, @PrimaryKeys = N'CustomerId';
```

The data-source lookup reuses an existing ID on subsequent registrations. The entity procedure returns three layer IDs; record them.

`SQL` is the connection routing type; `ASQL_01` is the copy routing type. Multiple databases/connections can reuse `ASQL_01`. You do not need `ASQL_03` for a third database.

## 4. Verify and run

```sql
SELECT EntityId, ConnectionGuid, ConnectionType, DataSourceType,
       SourceSchema, SourceName, SourceDataRetrieval, ScheduleGroupName
FROM execution.vw_LoadSourceToLandingzone
WHERE SourceSchema = 'dbo' AND SourceName = 'FmdTutorialCustomers';
```

Expect the new connection GUID, `SQL`, `ASQL_01`, and a query against the source table. Verify the Data workspace and schedule group, then run `PL_FMD_LOAD_ALL` in the Code workspace.

Check Landing Zone Parquet and three current Silver keys. The schema-enabled Silver path ends with `Tables/tutsql/tutorial_sql_customers`; for a non-schema lakehouse it ends with `Tables/tutsql_tutorial_sql_customers`.

## 5. Observe a change

In the source database, update `CustomerName` for `CustomerId = 2`, then repeat the load. Bronze should retain three keys; Silver should retain three current, non-deleted keys and an expired prior version for the changed customer. Inspect the audit trail and history rather than relying only on the pipeline status.

For larger onboarding, use [the bulk metadata pipeline](../04-metadata-and-onboarding/07-bulk-onboarding.md). For incremental extraction, first review [watermark and delete semantics](../05-pipelines-and-notebooks/04-full-and-incremental-loads.md).

Sources: framework SQL procedures/copy pipeline at `2ac7246`; [edkreuk/FMD_FRAMEWORK#136](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/136), [edkreuk/FMD_FRAMEWORK#109](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/109).
