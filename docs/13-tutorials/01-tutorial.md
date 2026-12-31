---
title: "Tutorial: from an empty capacity to a loaded Silver table"
description: "Step-by-step walkthrough of a first FMD deployment in Microsoft Fabric, from an empty capacity to a loaded Silver table, with the checks that prove each step worked."
---

# From an empty capacity to a loaded Silver table

This tutorial takes you through a complete first deployment of FMD. The timings, values and screenshots come from a real deployment into a Fabric tenant on 2026-07-13, using release `2026.07` (commit `1ba7974`).

By the end you will have five workspaces, a configuration database, 50 pipelines, 16 notebooks, six lakehouses, and six rows of `customer` data historised in Silver with a full SCD Type 2 record.

Allow **about 90 minutes**, most of it waiting for deployment and Spark sessions.

:::note Which version are you deploying?
On `2026.07` a first deployment needs three extra steps: a second setup pass, a connection you create by hand, and loading the demo table yourself. Each step below shows what to do.

On `main` these steps are no longer needed. The setup creates the connection itself ([#248](https://github.com/edkreuk/FMD_FRAMEWORK/pull/248)), the demo table is loaded for you ([#268](https://github.com/edkreuk/FMD_FRAMEWORK/pull/268)), and a failed layer fails the run ([#250](https://github.com/edkreuk/FMD_FRAMEWORK/pull/250), [#253](https://github.com/edkreuk/FMD_FRAMEWORK/pull/253)), so the deployment is a single pass. Follow the steps and skip the ones marked **2026.07 only**.
:::

## Before you start

| Requirement | Details |
|---|---|
| A Fabric capacity | An F-SKU or a Trial, **running, not paused**. This tutorial used a Trial (FTL64). |
| Fabric Administrator | Only if you want the setup notebook to create a domain. Otherwise set `create_domains = False`. |
| A free SQL database slot | A **Trial capacity is limited to three Fabric SQL databases**, and FMD creates one. ([Learn](https://learn.microsoft.com/fabric/database/sql/limitations#database-level-limitations)) |
| `NB_SETUP_FMD.ipynb` | From the framework's `setup/` folder. |

:::warning Do not delete and recreate the database
Fabric does not allow a deleted SQL database's name to be reused in the same workspace ([Learn](https://learn.microsoft.com/fabric/database/sql/limitations#database-level-limitations)). The setup notebook names the database `SQL_<domain_name>_FRAMEWORK`. If a deployment goes wrong, change `domain_name` and run again instead of deleting the database, or that name can no longer be used.
:::

## Overview of the steps

```mermaid
flowchart TB
    A["1. Create a bootstrap workspace<br/>import NB_SETUP_FMD"] --> B["2. Edit the configuration cells<br/>capacity, domain, principals"]
    B --> C["3. Run the notebook<br/>about 35 minutes"]
    C --> D{"2026.07 only:<br/>CON_FMD_FABRIC_SQL missing"}
    D -->|"create it"| E["4. Create the connection<br/>in the portal"]
    E --> F["5. Run the notebook again<br/>about 24 minutes"]
    F --> G["6. Load the demo table<br/>into the landing zone"]
    G --> H["7. Run PL_FMD_LOAD_ALL<br/>about 19 minutes"]
    H --> I["8. Read Silver"]

    style D fill:#fff3cd,stroke:#664d03
    style E fill:#fff3cd,stroke:#664d03
    style I fill:#d1e7dd,stroke:#0f5132
```

On `2026.07`, deployment is **two passes with a manual step in between**. The SQL connection cannot exist before the first pass, because it points at the database that pass creates. Steps 4 and 5 create the connection and redeploy the pipelines against it.

---

## Step 1: Create a bootstrap workspace

Create a workspace, assign it to your capacity, and import `setup/NB_SETUP_FMD.ipynb`. This workspace is only used to run the setup: the notebook creates all other workspaces itself, and you can delete this one afterwards.

![The bootstrap workspace with the setup notebook](../img/fmd-tut-bootstrap.png)

**Check:** one workspace containing one notebook.

:::tip
Choose **Fabric Trial** (or your F-SKU) as the workspace type, not the default. The framework uses Fabric's Medium Spark pool, which an F2 cannot run.
:::

## Step 2: Edit the configuration cells

Three cells contain values from the framework's development tenant. Change all three before you run anything (see also [#247](https://github.com/edkreuk/FMD_FRAMEWORK/pull/247)).

**Cell 7, the capacity.** Set all three capacity names to your own capacity:

```python
capacity_name_dvlm   = "<your capacity display name>"
capacity_name_prod   = "<your capacity display name>"
capacity_name_config = "<your capacity display name>"
```

**Cell 9, the domain and the principal.** `domain_name` becomes the prefix of every workspace and of the database, so choose a name you can easily find and remove later. Replace the Entra object ID in `domain_contributor_role` and `connection_role` with your own (`az ad signed-in-user show --query id -o tsv`), and change `"type": "Group"` to `"type": "User"` unless you are pointing at a group.

**Cell 14, the workspace roles.** For a first deployment, leave these empty so only your own account gets access:

```python
workspace_roles_code = []
workspace_roles_data = []
```

The configuration workspace reuses `workspace_roles_data` (cell 18). There is no separate `workspace_roles_configuration` variable in the notebook, even though the deployment guide shows one.

:::tip
Check all three cells before you run. Unedited values are the most common reason a first deployment stops early.
:::

## Step 3: Run the notebook

**This takes about 35 minutes.** The notebook downloads the framework from GitHub, creates five workspaces, six lakehouses and a SQL database, deploys 16 notebooks, 4 variable libraries and **50 data pipelines** (25 per environment), and then runs a SQL deployment manifest over `pyodbc`.

Pipelines deploy one at a time, which is where most of the time goes. If you watch the CODE workspace, the pipeline count rises slowly; the notebook is not stuck.

![The CODE workspace after deployment](../img/fmd-tut-workspace-code.png)

The framework workspaces are managed by the setup: running it again overwrites anything you change in them.

![The 19 landing-zone pipelines](../img/fmd-tut-pipelines.png)

**Check:** you should now have these workspaces:

| Workspace | Contents |
|---|---|
| `<DOMAIN> CONFIG` | 1 SQL database, 1 SQL endpoint, 1 Environment (`ENV_FMD`) |
| `<DOMAIN> CODE (D)` and `(P)` | 8 notebooks, 2 variable libraries, 25 data pipelines each |
| `<DOMAIN> DATA (D)` and `(P)` | `LH_DATA_LANDINGZONE`, `LH_BRONZE_LAYER`, `LH_SILVER_LAYER` each |

:::note
On `2026.07`, `ENV_FMD` is deployed once, in CONFIG, and shared by development and production, so resizing it affects both. Later versions deploy an `ENV_FMD` into each CODE workspace and set it as that workspace's default ([#278](https://github.com/edkreuk/FMD_FRAMEWORK/pull/278)). Check which environment your deployment uses.
:::

On `2026.07` the job reports **Completed**, but one connection is still missing. Step 4 creates it.

## Step 4: Create `CON_FMD_FABRIC_SQL` (2026.07 only)

On `2026.07` the setup creates three of the four connections it needs. For `FabricSql` and `AzureDataFactory` connections, `create_or_get_fmd_connection` in `NB_UTILITIES_SETUP_FMD` prints a message that they cannot be created automatically yet, and continues.

This connection matters because every audit activity in every pipeline uses it. Without it, Fabric deploys those activities as inactive, and treats a skipped activity as a success:

```json
"state": "Inactive",
"onInactiveMarkAs": "Succeeded"
```

Until the connection exists and the pipelines are redeployed, the `logging` schema receives no rows and every run reports success. This is expected after the first pass:

![PL_FMD_LOAD_ALL with the audit activities inactive after the first pass](../img/fmd-tut-audit-inactive.png)

**Create the connection.** In the Fabric portal, select the gear icon, **Manage connections and gateways**, **New**, **Cloud**:

| Field | Value |
|---|---|
| Connection name | `CON_FMD_FABRIC_SQL` |
| Connection type | SQL database (Fabric SQL) |
| Server | The `serverFqdn` of your database |
| Database | The database's **full name including its item GUID**, for example `SQL_FMDDEMO_FRAMEWORK-afc43683-...` |
| Authentication | OAuth2 / Organizational account |

:::warning The database name is not the display name
The portal shows the database as `SQL_<DOMAIN>_FRAMEWORK`, but the catalog name is `SQL_<DOMAIN>_FRAMEWORK-<item-guid>`. If you connect with the display name, the connection does not work.
:::

:::info Automating this step
The connection can also be created through the [Fabric REST API](https://learn.microsoft.com/rest/api/fabric/core/connections/create-connection) with a service principal, using `"creationMethod": "FabricSql.Contents"`, provided the service principal has access to the workspace. This is how the setup creates it on `main` ([#248](https://github.com/edkreuk/FMD_FRAMEWORK/pull/248)).
:::

## Step 5: Run the notebook again (2026.07 only)

**This takes about 24 minutes.** This time cell 36 finds the connection, cell 61 registers it in `integration.Connection`, and every pipeline is redeployed with the real connection GUID.

The second run is required: creating the connection alone changes nothing, because the pipelines were deployed without it. Only a redeployment connects them.

**Check:** the audit activities are now active:

```text
SP_START_AUDIT_PIPELINE      state=Active
SP_FAIL_LDZ_AUDIT_PIPELINE   state=Active
SP_FAIL_BRZ_AUDIT_PIPELINE   state=Active
SP_FAIL_SLV_AUDIT_PIPELINE   state=Active
SP_END_AUDIT_PIPELINE        state=Active
```

![PL_FMD_LOAD_ALL with the audit activities active](../img/fmd-tut-audit-active.png)

`integration.Connection` should now hold five rows, including `CON_FMD_FABRIC_SQL`:

```sql
SELECT Name, Type FROM integration.[Connection];
```

## Step 6: Load the demo data (2026.07 only)

On `2026.07`, `load_demo_data = True` **registers** the demo entity but does not **load** its data. It runs three procedures that only write metadata:

```text
sp_UpsertLandingzoneEntity   registers [in].[customer]
sp_UpsertBronzeLayerEntity   registers the Bronze entity
sp_UpsertSilverLayerEntity   registers the Silver entity
```

`execution.vw_LoadSourceToLandingzone` then resolves the entity to:

```sql
SourceDataRetrieval: SELECT * FROM [in].[customer]
DataSourceType:      ONELAKE_TABLES_01
```

It expects a Delta table `in.customer` in `LH_DATA_LANDINGZONE`, which you create yourself from `demodata/customer.csv` in the framework repository. If you run the pipeline before this, it runs for about 36 minutes, loads nothing and still reports `Completed` ([#256](https://github.com/edkreuk/FMD_FRAMEWORK/issues/256); fixed on `main` by [#268](https://github.com/edkreuk/FMD_FRAMEWORK/pull/268)).

**Load the table.** Put `demodata/customer.csv` (6 rows) into `LH_DATA_LANDINGZONE` as a Delta table named `customer` in schema `in`.

*In the portal:* upload `customer.csv` to the lakehouse's **Files** section, right-click it and choose **Load to Tables → New table**. With `lakehouse_schema_enabled = True`, enter `in` as the schema and `customer` as the table name.

*From a notebook:* upload the file to **Files**, attach a notebook to `LH_DATA_LANDINGZONE` as its default lakehouse, and run:

```python
import pandas as pd

df = spark.createDataFrame(pd.read_csv("/lakehouse/default/Files/customer.csv"))
df.write.format("delta").mode("overwrite").saveAsTable("in.customer")
```

`saveAsTable` works because the notebook has a default lakehouse. Without one, you need the full `abfss://` path.

:::tip Check OneLake, not the SQL endpoint
The SQL analytics endpoint syncs asynchronously. Right after the write, `INFORMATION_SCHEMA.TABLES` may not show the table yet, even though it already exists in OneLake.
:::

**Check:** the landing zone holds six rows with twelve source columns.

![The demo source table in LH_DATA_LANDINGZONE](../img/fmd-tut-landingzone-source.png)

## Step 7: Run `PL_FMD_LOAD_ALL`

**This takes about 19 minutes,** mostly Spark session startup for the two loading notebooks.

### Check the outcome in `logging`, not the run status

On `2026.07`, `PL_FMD_LOAD_ALL` has no `Fail` activity: each failure path is an *Upon Failure* branch to a stored procedure that logs the error and then succeeds. As [Microsoft documents](https://learn.microsoft.com/azure/data-factory/tutorial-pipeline-failure-error-handling#error-handling), a pipeline with only an *Upon Failure* path reports **Success** even when an activity fails.

For example, a run without the demo table looked like this: the landing zone failed after 33 minutes, Bronze and Silver ran on empty queues, nothing was loaded, and the job still reported `Completed`:

```text
11:05:25  PL_FMD_LOAD_ALL      StartPipeline    { "Action" : "Start" }
11:38:30  PL_FMD_LOAD_ALL      FailedPipeline   { "Action" : "Error", "Message" : "BRZ failed" }
11:38:46  PL_FMD_LOAD_BRONZE   StartPipeline    { "Action" : "Start" }
11:39:06  PL_FMD_LOAD_BRONZE   EndPipeline      (20 seconds, empty queue)
11:40:11  PL_FMD_LOAD_SILVER   StartPipeline
11:40:43  PL_FMD_LOAD_SILVER   EndPipeline      (32 seconds, empty queue)
11:41:23  PL_FMD_LOAD_ALL      EndPipeline      { "Action" : "End" }
```

![PL_FMD_LOAD_ALL reporting Succeeded with a failed child activity](../img/fmd-tut-run-green-but-failed.png)

`PL_FMD_LOAD_LANDINGZONE` is **Failed**, but the run is **Succeeded**, because the failure branch (`SP_FAIL_LDZ_AUDIT_PIPELINE`) ran successfully.

An alert based on the run status therefore does not fire on `2026.07`. Base it on `logging` instead; see [enterprise integration](../02-architecture/04-enterprise-integration.md#so-alert-on-the-database-not-on-the-run) for the query. On `main`, each failure branch ends in a `Fail` activity, so the run status is reliable ([#250](https://github.com/edkreuk/FMD_FRAMEWORK/pull/250), [#253](https://github.com/edkreuk/FMD_FRAMEWORK/pull/253)).

:::note Known issue in 2026.07: wrong layer in the failure message
When the landing zone fails, `SP_FAIL_LDZ_AUDIT_PIPELINE` logs `"BRZ failed"`. Use the timestamps to see which layer failed. Fixed on `main` by [#255](https://github.com/edkreuk/FMD_FRAMEWORK/pull/255).
:::

### Verify the run

Query the pipeline log:

```sql
SELECT EntityLayer, PipelineName, LogType, LogData, LogDateTime
FROM   logging.PipelineExecution
WHERE  LogDateTime >= DATEADD(hour, -1, GETDATE())
ORDER  BY LogDateTime;
```

A successful run looks like this:

```text
11:47:54  PL_FMD_LOAD_ALL                          StartPipeline
11:48:21  PL_FMD_LOAD_LANDINGZONE                  StartPipeline
11:49:06  PL_FMD_LDZ_COMMAND_ONELAKE               StartPipeline
11:49:42  PL_FMD_LDZ_COPY_FROM_ONELAKE_TABLES_01   StartPipeline
11:50:56  PL_FMD_LDZ_COPY_FROM_ONELAKE_TABLES_01   EndPipeline
11:52:23  PL_FMD_LDZ_COMMAND_ONELAKE               EndPipeline
11:54:24  PL_FMD_LOAD_LANDINGZONE                  EndPipeline
11:57:43  PL_FMD_LOAD_BRONZE                       StartPipeline
11:59:11  PL_FMD_LOAD_BRONZE                       EndPipeline
12:00:48  PL_FMD_LOAD_SILVER                       StartPipeline
12:03:08  PL_FMD_LOAD_SILVER                       EndPipeline
12:06:05  PL_FMD_LOAD_ALL                          EndPipeline
```

The key difference from the failed run is the two `PL_FMD_LDZ_*` lines. If the copy pipelines do not appear, nothing was copied.

Check that the other audit tables have rows:

```sql
SELECT COUNT(*) FROM logging.CopyActivityExecution;   -- 2
SELECT COUNT(*) FROM logging.NotebookExecution;       -- 5
```

![PL_FMD_LOAD_ALL with all activities succeeded](../img/fmd-tut-run-succeeded.png)

And check that the queue is processed:

```sql
SELECT COUNT(*) AS n, SUM(CAST(IsProcessed AS INT)) AS processed
FROM   execution.PipelineLandingzoneEntity;    -- expect 1, 1
```

## Step 8: Read Silver

Bronze and Silver use the lowercased `DataSourceNamespace` as the schema and `<SourceSchema>_<SourceName>` as the table name:

```text
LH_SILVER_LAYER / Tables / onelake / in_customer
```

**Check:** six rows, twenty columns, with a complete SCD Type 2 record:

![The six loaded rows in LH_SILVER_LAYER](../img/fmd-tut-silver-loaded.png)

| CustomerId | FirstName | LastName | IsCurrent | RecordStartDate | RecordEndDate | IsDeleted |
|---|---|---|---|---|---|---|
| `4962fdbE6Bfee6D` | Pam | Sparks | `True` | 2026-07-13 12:02:03 | 9999-12-31 00:00:00 | `False` |
| `39edFd2F60C85BC` | Kristie | Greer | `True` | 2026-07-13 12:02:03 | 9999-12-31 00:00:00 | `False` |

Silver adds **eight technical columns** to the twelve source columns: `HashedPKColumn`, `HashedNonKeyColumns`, `RecordLoadDate`, `IsCurrent`, `RecordStartDate`, `RecordModifiedDate`, `RecordEndDate` and `IsDeleted`. Bronze has only the first three.

`HashedNonKeyColumns` differs between Bronze and Silver for the same row, because Silver recalculates it over its own column set. This is how Silver detects changes.

You now have a loaded, historised Silver table.

## Next steps

- Onboard your own table with [Register a new source entity](../04-metadata-and-onboarding/03-add-an-entity.md).
- Set up a trigger with [Schedule the load](../04-metadata-and-onboarding/04-schedule-the-load.md).
- Prepare for production with [Run FMD in production](../07-operations/02-run-fmd-in-production.md).

## Known issues in 2026.07

The deployment in this tutorial surfaced seven issues in `2026.07`. All of them are fixed on `main`. If you deploy `2026.07`, the workarounds in the steps above apply.

| # | Issue in 2026.07 | Workaround | Fixed by |
|---|---|---|---|
| 1 | The deployment guide's order cannot be followed as written: it asks for the SQL connection before the database exists | Deploy in two passes, creating the connection in between (steps 4 and 5) | [#254](https://github.com/edkreuk/FMD_FRAMEWORK/pull/254) |
| 2 | Without `CON_FMD_FABRIC_SQL`, audit activities deploy inactive and nothing is logged | Create the connection and rerun the setup (steps 4 and 5) | [#248](https://github.com/edkreuk/FMD_FRAMEWORK/pull/248) |
| 3 | The setup does not create the SQL connection, although the API supports it | Create it in the portal or through the REST API (step 4) | [#248](https://github.com/edkreuk/FMD_FRAMEWORK/pull/248) |
| 4 | A failing source is not visible in the run status | Monitor the `logging` schema (step 7) | [#250](https://github.com/edkreuk/FMD_FRAMEWORK/pull/250), [#253](https://github.com/edkreuk/FMD_FRAMEWORK/pull/253) |
| 5 | `HashedPKColumn` changes if the source columns are reordered (composite keys only) | See below | [#252](https://github.com/edkreuk/FMD_FRAMEWORK/pull/252) |
| 6 | The demo entity is registered but its data is not loaded | Load `customer.csv` yourself (step 6) | [#268](https://github.com/edkreuk/FMD_FRAMEWORK/pull/268), closing [#256](https://github.com/edkreuk/FMD_FRAMEWORK/issues/256) |
| 7 | A landing-zone failure is logged as `"BRZ failed"` | Read the timestamps (step 7) | [#255](https://github.com/edkreuk/FMD_FRAMEWORK/pull/255) |

**About issue 5.** On `2026.07`, `NB_FMD_LOAD_LANDING_BRONZE` builds the list of key columns to hash from the order of the incoming columns, not from the `PrimaryKeys` metadata, and `concat_ws` is order-sensitive. If the source column order changes, a composite key gets a different hash, and Silver closes every SCD Type 2 record and inserts new ones. Single-column keys are not affected. For composite keys on `2026.07`, pin the source column order (for example a view with an explicit column list instead of `SELECT *`). To check whether keys changed, compare `SELECT DISTINCT HashedPKColumn` before and after a source change.

---

Source: deployment into Microsoft Fabric on 2026-07-13, framework at `1ba7974`, on an FTL64 Trial capacity
Source: `setup/NB_SETUP_FMD.ipynb` cells 7, 9, 14, 18, 36, 47, 61 @ `1ba7974`
Source: `src/NB_UTILITIES_SETUP_FMD.Notebook/notebook-content.py` lines 712 to 721 @ `1ba7974`
Source: [Limitations in SQL database in Microsoft Fabric](https://learn.microsoft.com/fabric/database/sql/limitations#database-level-limitations)
Source: [Errors and conditional execution](https://learn.microsoft.com/azure/data-factory/tutorial-pipeline-failure-error-handling#error-handling)
Source: [Connections - Create Connection](https://learn.microsoft.com/rest/api/fabric/core/connections/create-connection)
