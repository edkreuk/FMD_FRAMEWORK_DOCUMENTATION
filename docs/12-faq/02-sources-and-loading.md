---
title: "FAQ: sources and loading"
description: "Answers about SQL source registration, APIs, CSV and shortcuts, schedule groups, incremental watermarks and Silver history."
---

# Sources and loading

## Do I need to rerun setup to add a SQL source?

No. Create and test its Fabric connection, call `sp_UpsertConnection`, then `sp_UpsertDataSource`, and register its tables using `sp_UpsertLandingzoneBronzeSilver` or the bulk metadata pipeline. Use [the complete SQL tutorial](../01-getting-started/06-add-a-sql-source.md).

Registering a Fabric connection in the portal does not automatically insert FMD metadata. Setup's connection discovery is not a reason to rerun the entire deployment just for a source.

Sources: [edkreuk/FMD_FRAMEWORK#136](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/136), [edkreuk/FMD_FRAMEWORK#127](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/127).

## Do I need ASQL_03 for my third SQL database?

No. Multiple SQL connections/data sources can use `ASQL_01` or `ASQL_02`. Those values select parallel copy lanes, not numbered database instances. `SQL` is the connection type; it is not the SQL data-source type.

Do not invent unsupported `_03` values. Use [supported source pairs](../04-metadata-and-onboarding/02-supported-sources.md).

Source: [edkreuk/FMD_FRAMEWORK#136](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/136).

## Can I ingest a REST API?

Use the `NOTEBOOK` route and a user-owned extraction notebook. Implement authentication, pagination, retries and source-specific incremental boundaries yourself; preserve the FMD template's start/end and output contract. There is no universal native `API` source type in the reviewed switch.

Follow [the custom notebook tutorial](../01-getting-started/05-custom-extraction-notebook.md). Keep credentials in secure Fabric connections/secret mechanisms, not entity SQL, notebook literals or logs.

Source: [edkreuk/FMD_FRAMEWORK#226](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/226).

## Does uploading a CSV start ingestion?

No. The file must have a supported source registration and extraction path. The [CSV tutorial](../01-getting-started/04-load-a-csv.md) converts a synthetic CSV into a OneLake Delta source table; the [ingestion tutorial](../01-getting-started/03-ingest-a-table.md) registers and processes it.

The deployment's `in.customer` example is version/schema dependent. Use the actual source schema/table and verify the copy activity's binding. Current setup can create the shipped demo tables; it is separate from the tutorial's `tutorial.customers`.

Source: [edkreuk/FMD_FRAMEWORK#102](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/102).

## Can I ingest mirrored data or a shortcut?

If it exposes a readable Delta table, use the OneLake table route, with the correct source workspace/lakehouse and schema/table. A shortcut does not eliminate the source-binding and permissions checks.

For Excel files requiring unpivoting or custom parsing, use a custom extractor or a user-owned preparation pipeline to create source Delta tables. Do not treat an older discussion about future shortcut transformations as proof that FMD ships an Excel transformation engine.

Sources: [edkreuk/FMD_FRAMEWORK#177](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/177), [edkreuk/FMD_FRAMEWORK#200](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/200).

## How do I schedule sources at different frequencies?

Create [schedule groups](../06-schedule-groups/01-schedule-groups.md), assign landing-zone entities, and set `ScheduleGroupName` and `Data_WorkspaceGuid` on each Fabric schedule. FMD metadata groups select extraction; Fabric schedules provide the trigger.

Groups are available in the reviewed current code even though early discussion replies said they were not yet supported. Adding an entity to `Hourly` does not remove `Default`, and Bronze/Silver consume shared pending work. Avoid overlapping membership/schedules unless intentional.

Sources: [edkreuk/FMD_FRAMEWORK#198](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/198), [edkreuk/FMD_FRAMEWORK#288](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/288).

## Is SQL timestamp/rowversion a safe incremental column?

Do not confuse SQL Server `timestamp`/`rowversion` with a datetime. The SQL watermark query uses string/date-style conversion; binary rowversion requires a specifically tested comparison/serialization strategy. Use a suitable source modification datetime or implement a custom extractor with a source-correct boundary.

Never substitute the current time as if it proved all source changes were extracted. Validate late-arriving updates and equal-watermark behavior before relying on an incremental strategy. See [load modes](../05-pipelines-and-notebooks/04-full-and-incremental-loads.md).

Source: [edkreuk/FMD_FRAMEWORK#66](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/66).

## Does incremental loading make Bronze or Silver append-only?

No. Bronze merges current state by key; incremental mode preserves keys absent from the delta but still updates changed rows. Silver uses SCD Type 2 and expires prior versions. An append-only fact/event mode is not a metadata switch in the reviewed framework.

For append-only analytics, design a separate user-owned downstream table/process and decide explicitly how updates/deletes are handled. Do not assume an MLV over SCD2 Silver has append-only input.

Source: [edkreuk/FMD_FRAMEWORK#220](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/220).

## Which cleansing functions should I use?

The registered built-ins are `normalize_text`, `fill_nulls` and `parse_datetime`. Include the rule's `parameters` object even when empty. Historical examples named `trim_whitespace`, `replace_nulls` and `standardize_date_format`; those names are not the current registry.

Use [cleansing rules and custom functions](../11-data-cleansing-framework/02-rules-and-functions.md), not unverified old function names. DQ validation is a separate [Silver rule set](../10-data-quality-framework/06-configure-rules.md).

Source: [edkreuk/FMD_FRAMEWORK#25](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/25).

---

Implementation checked against framework `2ac7246`; sources above explain which discussion questions the answers address.
