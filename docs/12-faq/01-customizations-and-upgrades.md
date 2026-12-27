---
title: "FAQ: customizations and upgrades"
description: "How to use custom notebooks and existing pipelines without losing changes when FMD setup replaces framework-managed artifacts."
---

# Customizations and upgrades

## What should I do when I use a custom extraction notebook?

Copy `NB_FMD_CUSTOM_NOTEBOOK_TEMPLATE` to your own name in the Code workspace. Preserve the parameters, start/end audit logic, Parquet output and exit payload. Register a `NOTEBOOK` connection/data source and set the entity's `CustomNotebookName` to the copied name. Your custom code must produce Spark `output_dataframe`.

Use [the custom notebook tutorial](../01-getting-started/05-custom-extraction-notebook.md). Store the copy in your own source control; editing the shipped template is not safe because it is in the deployment manifest.

Sources: [edkreuk/FMD_FRAMEWORK#226](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/226), [edkreuk/FMD_FRAMEWORK#150](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/150).

## Should my custom notebook loop over every entity?

No. `PL_FMD_LDZ_COPY_FROM_CUSTOM_NB` selects entities and the parent notebook invokes the named extractor once per selected entity. It supplies `EntityId`, the target file/workspace/lakehouse, `LastLoadValue` and audit context.

Start with one dedicated notebook per entity, as in the tutorial. A reusable notebook can resolve additional source configuration from that **one** `EntityId`, but it must still return that entity's output. Do not independently iterate all metadata or merge unrelated entities into one output file. Source schema/table values are not automatically included in the template's parameter list.

Source: [edkreuk/FMD_FRAMEWORK#177](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/177); current landing-zone orchestrator.

## What should I do when I already have an ingestion pipeline?

Keep it as a user-owned pipeline. If it already materializes source data into OneLake Delta tables, register those tables using the [OneLake source guide](../04-metadata-and-onboarding/05-onelake-tables.md). Create your own wrapper pipeline that invokes your ingestion pipeline, waits for success, then invokes `PL_FMD_LOAD_ALL` with the correct Data workspace and schedule group.

```mermaid
flowchart TD
    A["User-owned wrapper pipeline"] --> B["Invoke existing ingestion pipeline"]
    B --> C{"Ingestion succeeded?"}
    C -->|No| D["Fail wrapper<br/>Do not start FMD"]
    C -->|Yes| E["Source Delta tables are ready"]
    E --> F["Invoke PL_FMD_LOAD_ALL<br/>Data workspace + schedule group"]
    F --> G["Verify Bronze, Silver and audit results"]
```

If it only writes raw files, choose a supported file connector and its metadata contract, or convert the output into source Delta tables. Merely placing files in FMD's Landing Zone does not create the pending work needed by Bronze.

Adding your pipeline to `integration.Pipeline` alone does not introduce a new source route. That metadata is used by the framework's existing orchestration. Do not add an arbitrary source type unless you deliberately maintain its command/copy implementation.

## Where should I put custom transformations or pipeline steps?

Use cleansing rules for entity-local Bronze/Silver value transformations and `NB_FMD_CUSTOM_DQ_CLEANSING` for new cleansing functions. Put multi-table joins, unions and facts/dimensions in a user-owned harmonized/Gold process after Silver.

For before/after orchestration, use your own wrapper around FMD rather than editing `PL_FMD_LOAD_ALL`. Registering an extraction notebook does not replace the framework's Bronze/Silver loaders.

Sources: [edkreuk/FMD_FRAMEWORK#113](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/113), [edkreuk/FMD_FRAMEWORK#138](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/138).

## Does running setup overwrite all my pipelines?

**It overwrites the framework pipelines in `config/item_deployment.json` when `deploy_data_pipelines = True`, the current default.** The helper uses force import (`fab import ... -f`). Any changes made inside those items are lost, including custom activities and source-binding edits.

It does not blanket-delete every user pipeline in the workspace. A separately named user item outside the manifest is not part of that import loop. A copied item becomes vulnerable if you add it to the deployment manifest or reuse a framework-owned item name.

The same rule applies to manifest-listed notebooks with `deploy_notebooks = True`; the custom extraction template is included, whereas `NB_FMD_CUSTOM_DQ_CLEANSING` is not.

Sources: [edkreuk/FMD_FRAMEWORK#221](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/221), [edkreuk/FMD_FRAMEWORK#287](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/287); setup and `NB_UTILITIES_SETUP_FMD.deploy_item`.

## How do I preserve changes before running setup?

Pause schedules and overlapping runs. Export or Git-version user code and any framework edits, record your deployed version and environment settings, and compare the new manifest before deployment.

| Setting or item | Action |
| --- | --- |
| Existing variable-library values | Set `overwrite_variable_library = False` if retaining them; deliberately review new variables afterward |
| Demo entities/source tables | Set `load_demo_data = False` for a real deployment unless explicitly refreshing the demo |
| Edited framework pipelines/notebooks | Move custom logic to user-owned items or maintain a versioned fork and reapply reviewed changes |
| Current pipeline/notebook deployment flags | `False` skips those import loops; this is a selective setup run, not a complete code upgrade |
| SQL metadata and audit data | Back up and compare; setup upserts framework metadata and deploys database objects rather than guaranteeing every value stays unchanged |

Do not use selective flags on a fresh deployment. Do not assume skipping pipeline imports makes a database/code version mismatch safe. After a full upgrade, check source bindings, schedules, variable values and a representative load before enabling production.

## How do I obtain upgrades and deploy my custom code to production?

Import the setup notebook for the intended framework revision, retain your environment configuration and pin its downloaded `branch` to a reviewed release/ref. Test in development, then follow [the upgrade runbook](../03-deployment-and-configuration/03-upgrade-the-framework.md).

Promote user-owned notebooks, wrappers and reports separately using supported Fabric deployment pipelines or your Git-based CI/CD process. Rebind environment-specific connections, workspace IDs and variables, and deploy user extractors before scheduling entities that reference them. FMD setup provisions the foundation; it is not an automatic CI/CD solution for all your custom artifacts.

Sources: [edkreuk/FMD_FRAMEWORK#127](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/127), [edkreuk/FMD_FRAMEWORK#71](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/71), [edkreuk/FMD_FRAMEWORK#224](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/224).

## Can I add arbitrary dependencies to the generated notebook DAG?

Not by assuming a source-entity relationship becomes a DAG dependency. The framework orchestrates its own layer work; an arbitrary many-to-one dependency graph is not configured by the entity registration procedure. Put custom dependent work in your own pipeline/notebook DAG and invoke it at the appropriate boundary.

The dependency discussion is a question, not evidence of a shipped metadata dependency feature. See [the notebook reference](../05-pipelines-and-notebooks/03-notebooks.md).

Source: [edkreuk/FMD_FRAMEWORK#231](https://github.com/edkreuk/FMD_FRAMEWORK/discussions/231).

---

Implementation checked against setup, item manifest, template and orchestrator at `2ac7246`. Older releases may not have the selective deployment flags.
