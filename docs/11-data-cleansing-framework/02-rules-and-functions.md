---
title: "Data cleansing rules and functions"
description: "The FMD cleansing rule JSON format, built-in functions and how to register custom Python cleansing functions."
---

# Rules and functions

Part of the [Data Cleansing Framework](./01-overview.md).

## Rule format

`CleansingRules` is a JSON array. Each rule names a registered function, the semicolon-separated columns to pass to it, and an object of function parameters:

```json
[
  {
    "function": "normalize_text",
    "columns": "CustomerName;City",
    "parameters": { "case": "title", "collapse_spaces": true }
  },
  {
    "function": "parse_datetime",
    "columns": "OrderDate",
    "parameters": { "target_type": "date", "formats": ["yyyy-MM-dd", "dd/MM/yyyy"] }
  }
]
```

Include `parameters` even when the function needs no options; use `{}` for defaults. It is required by the cleansing functions at runtime. `columns` should name the columns the function is expected to change. Missing columns or invalid parameters can fail rule execution. The engine applies rules in array order.

## Built-in functions

FMD registers three built-ins in `NB_FMD_DQ_CLEANSING`:

| Function | What it does |
|---|---|
| `normalize_text` | Trims text and can collapse whitespace, change case, and turn empty strings into nulls. |
| `fill_nulls` | Replaces nulls using per-column defaults or configured defaults for supported Spark types. |
| `parse_datetime` | Tries configured Spark datetime formats and converts strings to a date or timestamp. Unmatched values become null. |

The full parameter tables, defaults, type-matching behavior and examples are in the [Data cleansing reference](./05-data-model-reference.md).

Column splitting is not a registered built-in. Use the [custom column-splitting recipe](./06-custom-column-splitting.md) and register it in the custom notebook.

## Add a custom function

`NB_FMD_CUSTOM_DQ_CLEANSING` is the extension point included by the cleansing notebook. Define and register a function with the shared signature `(df, columns, args)` and return the resulting DataFrame:

```python
def strip_non_numeric(df, columns, args):
    from pyspark.sql.functions import col, regexp_replace
    pattern = args.get("pattern", r"[^0-9]")
    for column in columns:
        df = df.withColumn(column, regexp_replace(col(column), pattern, ""))
    return df

register_cleansing_function("strip_non_numeric", strip_non_numeric)
```

Then reference the registered name in the entity's JSON rule:

```json
{
  "function": "strip_non_numeric",
  "columns": "PhoneNumber;PostalCode",
  "parameters": { "pattern": "[^0-9]" }
}
```

Use a distinct name for each custom function. The custom notebook is included before the built-ins are registered; registering a built-in name can cause a duplicate-registration error, and a custom function cannot call a built-in by name while it is being registered. Function details and further ordering caveats are in the [Data cleansing reference](./05-data-model-reference.md#the-custom-extension-slot).

---

Source: `src/NB_FMD_DQ_CLEANSING.Notebook/notebook-content.py` and `src/NB_FMD_CUSTOM_DQ_CLEANSING.Notebook/notebook-content.py` @ [FMD_FRAMEWORK PR #294](https://github.com/edkreuk/FMD_FRAMEWORK/pull/294)
