---
title: "Data Quality Framework overview"
description: "Metadata-driven Silver data quality in FMD: where the checks run in the load, the rule table and how to register a rule."
---

# Data Quality Framework

The Data Quality Framework is the part of FMD that validates Silver data. Its pages:

1. **Overview** (this page): how it works, where it runs, and how to register a rule.
2. [Rules, severity, and quarantine](./02-rules-and-severity.md): the eight rule types and what each severity does.
3. [Audit logging and worked example](./03-audit-and-examples.md): the audit table and a complete rule set.
4. [Reporting](./04-reporting.md): the semantic model and Power BI report on top of the audit trail.
5. [Reference](./05-data-model-reference.md): rule types, execution behaviour, severity and audit columns.
6. [Configure rules](./06-configure-rules.md): add rules to a Silver entity through metadata and read the result.

Silver data quality (DQ) in FMD is a metadata-driven validation step. Rules are rows in the configuration database, attached to a Silver entity. During the Bronze to Silver load, the framework evaluates every active rule against the incoming DataFrame, logs one result row per rule, and then warns, quarantines the failing rows, or stops the load, depending on the rule's severity.

It is separate from [data cleansing](../11-data-cleansing-framework/05-data-model-reference.md). Cleansing *changes* values (trim, fill nulls, parse dates). Data quality *judges* values and decides what happens to rows that fail.

The engine is `NB_FMD_DQ_SILVER`. `NB_FMD_LOAD_BRONZE_SILVER` includes it with `%run`.

## Where data quality runs

```mermaid
flowchart LR
    BRZ["Bronze Delta table"] --> BS["NB_FMD_LOAD_BRONZE_SILVER"]
    BS --> CL["Cleansing<br/>(NB_FMD_DQ_CLEANSING)"]
    CL --> DQ["Data quality<br/>(NB_FMD_DQ_SILVER)"]
    DQ -->|"sp_GetSilverDataQualityRule"| DB[("Configuration DB<br/>SilverLayerDataQualityRule")]
    DQ -->|"sp_AuditDataQuality"| LOG[("logging.DataQualityExecution")]
    DQ -->|"clean rows"| SCD["Hash + SCD Type 2 merge"]
    DQ -->|"Quarantine rows"| Q["Silver table + _DQ_Quarantine"]
    SCD --> SLV["Silver Delta table"]
```

The checks run immediately after cleansing and before `HashedNonKeyColumns` is computed and the SCD Type 2 columns are added. Two consequences:

- Rules see the *cleansed* values, so a rule on a column that a cleansing rule normalises is evaluated against the normalised value.
- Quarantined rows never reach the merge. Because the merge treats Silver rows that are missing from the incoming set as deleted, a row that is quarantined on a later load is soft-deleted in Silver (`IsDeleted = 1`) and the quarantined copy is kept in the quarantine table.
- The checks also run on the first load of a table, which is the path that writes the Silver table without a merge.

An entity without any active rule behaves exactly as before.

## The rule table

Rules are stored in `integration.SilverLayerDataQualityRule`.

| Column | Type | Meaning |
| --- | --- | --- |
| `DataQualityRuleId` | `INT IDENTITY` | primary key |
| `SilverLayerEntityId` | `BIGINT` | foreign key to `integration.SilverLayerEntity` |
| `RuleName` | `NVARCHAR(200)` | unique per Silver entity, used in logs and in `DQ_FailedRules` |
| `RuleType` | `NVARCHAR(50)` | one of the types below, enforced by a check constraint |
| `Columns` | `NVARCHAR(1000)` | semicolon-separated column names. Not used by `custom_expression` and `row_count`. |
| `Parameters` | `NVARCHAR(MAX)` | JSON object with rule-specific parameters. A check constraint requires valid JSON. |
| `Severity` | `NVARCHAR(20)` | `Warn` (default), `Quarantine`, or `Fail` |
| `Description` | `NVARCHAR(500)` | free text, for people |
| `IsActive` | `BIT` | default 1. Inactive rules are not evaluated. |

`(SilverLayerEntityId, RuleName)` is unique.

### Registering a rule

Use `integration.sp_UpsertSilverDataQualityRule`. It inserts the rule, or updates it when the `(SilverLayerEntityId, RuleName)` pair already exists, and returns the stored row. It raises `SilverLayerEntity not found.` for an unknown entity.

```sql
EXEC [integration].[sp_UpsertSilverDataQualityRule]
     @SilverLayerEntityId = 1,
     @RuleName   = 'CustomerId not null',
     @RuleType   = 'not_null',
     @Columns    = 'CustomerId',
     @Severity   = 'Quarantine',
     @Description = 'Customers without an id are quarantined';
```

To switch a rule off without deleting it, call the procedure again with `@IsActive = 0` (and the same name, type, and parameters).

The loader reads the active rules with `execution.sp_GetSilverDataQualityRule`.

