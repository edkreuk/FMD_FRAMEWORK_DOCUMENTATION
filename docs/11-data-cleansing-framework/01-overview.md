---
title: "Data Cleansing Framework overview"
description: "Metadata-driven Bronze and Silver cleansing in FMD: where it runs in the load, rule auditing and opt-in outcome measurement."
---

# Data Cleansing Framework

The Data Cleansing Framework is the part of FMD that transforms configured Bronze and Silver data, records which rules ran, and can measure exact record outcomes when that measurement is explicitly enabled.

Its pages:

1. **Overview** (this page): where cleansing runs and how the framework fits into a load.
2. [Rules and functions](./02-rules-and-functions.md): the rule format, built-ins and custom extension point.
3. [Audit and worked example](./03-audit-and-examples.md): execution records, optional outcome measurement and the Sales Orders demo.
4. [Reporting](./04-reporting.md): the semantic model and Power BI report.
5. [Reference](./05-data-model-reference.md): the full rule, function, audit and measurement reference.
6. [Custom column splitting](./06-custom-column-splitting.md): a registered custom recipe replacing the old wiki utility example.

Cleansing is separate from the [Data Quality Framework](../10-data-quality-framework/01-overview.md). Cleansing **changes** values using functions such as trimming, filling nulls or parsing dates. Data Quality **evaluates** cleansed values against validation rules and, depending on severity, logs, quarantines or stops the Silver load.

## Where cleansing runs

FMD stores cleansing rules on each Bronze or Silver entity. The loaders retrieve the layer's rules and pass them to `NB_FMD_DQ_CLEANSING`, which dispatches each rule by its registered function name.

```mermaid
flowchart LR
    LZ["Landing Zone"] --> LB["NB_FMD_LOAD_LANDING_BRONZE"]
    LB -->|"Bronze rules"| BC["NB_FMD_DQ_CLEANSING"]
    BC --> BR["Bronze Delta table"]
    BR --> BS["NB_FMD_LOAD_BRONZE_SILVER"]
    BS -->|"Silver rules"| SC["NB_FMD_DQ_CLEANSING"]
    SC --> DQ["NB_FMD_DQ_SILVER"]
    DQ --> SL["Silver Delta table"]
    BC -.-> AUD["logging.CleansingExecution"]
    SC -.-> AUD
    DQ -.-> DQA["logging.DataQualityExecution"]
```

The two layers use separate rule lists:

- **Bronze:** `NB_FMD_LOAD_LANDING_BRONZE` fetches the rules with `execution.sp_GetBronzeCleansingRule`. Cleansing runs after the primary-key and duplicate checks and `HashedPKColumn` are computed, but before the payload hash is computed. A Bronze cleansing rule cannot change the primary-key hash, but it can affect change detection.
- **Silver:** `NB_FMD_LOAD_BRONZE_SILVER` fetches rules with `execution.sp_GetSilverCleansingRule`. Cleansing runs after the Bronze snapshot is read and before the payload hash and SCD Type 2 columns are computed. A non-deterministic Silver transformation can make rows appear changed on every run.
- **Silver Data Quality:** the Silver loader evaluates its separate DQ rules after Silver cleansing and before the merge. Bronze does not load the Silver DQ notebook.

An entity with no cleansing rules does not run any cleansing function. With execution auditing enabled, an empty rule configuration produces no cleansing-attempt rows.

## Rule configuration

The rule lists are stored in `CleansingRules` on `integration.BronzeLayerEntity` and `integration.SilverLayerEntity`. Use `integration.sp_UpsertBronzeCleansingRule` or `integration.sp_UpsertSilverCleansingRule` to set the corresponding list. Rules execute in array order; each function receives the DataFrame returned by the previous function.

The detailed [cleansing reference](./05-data-model-reference.md) covers rule syntax, built-in behavior, notebook ordering and custom-function registration. For a concise guide to the framework's functions, see [Rules and functions](./02-rules-and-functions.md).

---

Source: `src/NB_FMD_DQ_CLEANSING.Notebook/notebook-content.py`, `src/NB_FMD_LOAD_LANDING_BRONZE.Notebook/notebook-content.py`, and `src/NB_FMD_LOAD_BRONZE_SILVER.Notebook/notebook-content.py` @ [FMD_FRAMEWORK PR #294](https://github.com/edkreuk/FMD_FRAMEWORK/pull/294)
