---
title: "Tutorial: load a CSV file"
description: "Upload a synthetic CSV to OneLake, create a Delta source table and prepare it for FMD ingestion without changing the shipped demo."
---

# Load a CSV file

**Outcome:** a three-row CSV becomes a Delta source table that FMD can ingest. This tutorial uses a new `tutorial.customers` table, not the deployment's `in.customer` demo.

Use a development `LH_DATA_LANDINGZONE` lakehouse. Never overwrite an existing production table for a smoke test.

```mermaid
flowchart LR
    A["Download synthetic customers.csv"] --> B["Upload to Landing Zone Files/tutorial"]
    B --> C["Read CSV as strings<br/>Validate headers and keys"]
    C --> D["Create Delta source table<br/>tutorial.customers"]
    D --> E["Register and load through FMD"]
```

## 1. Upload the example

Download [customers.csv](/examples/customers.csv) and upload it through the lakehouse Files interface to `Files/tutorial/customers.csv`. Its contents are:

```csv
CustomerId,CustomerName,SubscriptionDate
C001,Example Customer One,2026-12-01
C002,Example Customer Two,2026-12-02
C003,Example Customer Three,2026-12-03
```

Uploading a CSV does not create an entity registration, queue entry or Delta table. The following conversion deliberately uses the OneLake **tables** route. Direct file ingestion has a different connector contract.

## 2. Read and validate the file

Create a user-owned Spark notebook in the Code workspace. Replace the GUID placeholders with the Data workspace and Landing Zone lakehouse IDs:

```python
landing_root = (
    "abfss://<data-workspace-guid>@onelake.dfs.fabric.microsoft.com/"
    "<landingzone-lakehouse-guid>"
)
customers = (
    spark.read.option("header", True).option("inferSchema", False)
    .csv(f"{landing_root}/Files/tutorial/customers.csv")
)
assert customers.columns == ["CustomerId", "CustomerName", "SubscriptionDate"]
assert customers.count() == 3
assert customers.filter("CustomerId IS NULL OR trim(CustomerId) = ''").count() == 0
assert customers.select("CustomerId").distinct().count() == 3
```

The date is initially a string. Add cleansing/type rules later if your business model needs a typed date; this smoke test isolates ingestion.

## 3. Create the source table

For a schema-enabled lakehouse:

```python
source_table_path = f"{landing_root}/Tables/tutorial/customers"
customers.write.format("delta").mode("errorifexists").save(source_table_path)
```

For a non-schema lakehouse, use `Tables/tutorial_customers` instead. `errorifexists` prevents accidental replacement. To repeat the tutorial, use a new table name and register it consistently rather than blindly overwriting an existing table.

Refresh the lakehouse table list. The SQL analytics endpoint can lag behind OneLake; validate the Delta table directly:

```python
assert spark.read.format("delta").load(source_table_path).count() == 3
```

## 4. Ingest it with FMD

Continue with [Ingest a table through FMD](./03-ingest-a-table.md), which registers `tutorial.customers`, runs extraction, and checks the three current Silver keys.

If you instead want the shipped `customer.csv` demo, use [the deployment smoke test](../04-metadata-and-onboarding/07-bulk-onboarding.md#csv-deployment-smoke-test). On current framework revisions, `NB_FMD_LOAD_DEMO_DATA` creates the demo source tables when setup has `load_demo_data = True`.

## If something fails

An inaccessible `abfss` path usually means the workspace/lakehouse ID or execution identity is wrong. A missing table in a green FMD run usually means metadata, source schema or source binding is wrong. Keep the CSV upload, Delta conversion and FMD extraction as separate checkpoints.

Source: framework demo loader and OneLake table copy pipeline at `2ac7246`.
