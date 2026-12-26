---
title: "FAQ: ingestion troubleshooting"
description: "Diagnose empty successful loads, SQL discovery failures, private-source connectivity, duplicate executions and deployment errors."
---

# Ingestion troubleshooting

## Why is PL_FMD_LOAD_ALL green but no data arrived?

Start with `execution.vw_LoadSourceToLandingzone` for the exact entity, Data workspace and schedule group. A wrong data-source type can select no entities even when the connection route succeeds. A wrong workspace/group or inactive/missing metadata can also produce no extraction.

Then check the source table/file, the copy source binding, Parquet output and pending queues. Audit rows show which activity actually ran. Use [the failure runbook](../07-operations/03-diagnose-a-failed-load.md), not repeated setup runs.

## Why can the bulk pipeline not find my connection or tables?

Create the Fabric connection **and** register it in `integration.Connection` first. Use the Fabric connection GUID, the actual source database name and schema-qualified `Tables`. The source execution identity must read both the catalog metadata and table data.

Inspect discovered primary keys, particularly for views. SQL catalog queries depend on the database's supported SQL features and compatibility level; do not treat a historic suggested level as a universal fix. A green metadata run does not prove an entity can load.

Sources: [edkreuk/FMD_FRAMEWORK#109](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/109), [edkreuk/FMD_FRAMEWORK#136](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/136).

## Why does a private SQL source work in my notebook but time out in Copy?

Notebook Spark connectivity and pipeline Copy connectivity are different execution paths. Verify the specific connector, gateway/private-network support, connection identity and permissions for the Copy activity. A Spark managed private endpoint is not automatically a Copy connection.

SQL Managed Instance uses `AZURESQLMI`/`SQLMI_01` in the reviewed framework, not the Azure SQL pair. If a supported Copy path is unsuitable, use a tested custom notebook or expose readable mirrored/OneLake tables.

Sources: [edkreuk/FMD_FRAMEWORK#113](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/113), [edkreuk/FMD_FRAMEWORK#177](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/177).

## Why do I see 429 errors or unexpectedly repeated copy pipelines?

First count lookup rows and child invocations. One reported incident changed schedule filters and lost grouping: fourteen entity rows started fourteen copies of a pipeline that itself copied fourteen entities. That is a specific topology/cardinality defect, not evidence that every 429 is caused by FMD logging.

Check command lookup grouping, duplicate memberships and overlapping schedules before raising concurrency. If cardinality is correct, investigate the actual throttled service, capacity and retry behavior using the error details and audit trail.

Source: [edkreuk/FMD_FRAMEWORK#229](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/229).

## Can parallel runs process the same entity out of order?

Do not assume parallelism guarantees ordering. Repeated extraction can leave multiple pending files for one entity, and overlapping schedules can compound this. Inspect pending work and timestamps before replaying an incremental entity; avoid concurrent loads of the same entity while recovering.

The historical discussion reports this failure mode, not a general ordering guarantee. Review your deployed queue/notebook implementation and [the production runbook](../07-operations/02-run-fmd-in-production.md) before clearing or reordering work.

Source: [edkreuk/FMD_FRAMEWORK#69](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/69).

## Why does setup fail to create a workspace or domain?

Verify the configured capacity name exactly matches the available capacity, that it is running, and that the execution identity has the required workspace/capacity permissions. Creating a domain requires Fabric Administrator; use `create_domains = False` when domain creation is not part of your role.

Do not assume Trial versus F2 alone explains the failure. One discussion's workspace issue was resolved by correcting a capacity-name mismatch. See [deployment prerequisites and pitfalls](../03-deployment-and-configuration/01-deploy.md).

Sources: [edkreuk/FMD_FRAMEWORK#113](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/113), [edkreuk/FMD_FRAMEWORK#103](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/103).

## Should Bronze and Silver payload hashes always match?

No. Silver cleansing and the columns used for change detection can differ. Check the exact hash input columns and ordering for your deployed version; technical audit/hash columns should not accidentally create a business-data change.

The hash discussion identified technical columns in an older Silver calculation. Compare schemas and hashes before and after upgrades, and use [version differences](../03-deployment-and-configuration/04-version-differences.md) rather than assuming an old snippet is still the current implementation.

Source: [edkreuk/FMD_FRAMEWORK#233](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/233).

---

These are diagnostic starting points, not substitutes for the actual error and deployment revision. Never delete the configuration database, watermarks or pending queues as a blanket troubleshooting step.
