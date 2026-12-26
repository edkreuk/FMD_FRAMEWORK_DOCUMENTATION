---
title: "Custom column splitting"
description: "Implement and register a Spark column-splitting cleansing rule with named outputs, literal or regex delimiters and null-safe indexing."
---

# Custom column splitting

This is a **custom recipe**, not a shipped FMD built-in. Add it to `NB_FMD_CUSTOM_DQ_CLEANSING`. It uses Spark's zero-based `get` function (Spark 3.4+) so missing parts return null, including with ANSI mode enabled.

```python
import re
from pyspark.sql import functions as F

def split_columns(df, columns, args):
    outputs = args.get("into")
    if len(columns) != 1 or not isinstance(outputs, list) or not outputs:
        raise ValueError("split_columns requires one input and a non-empty into list")
    if any(not isinstance(name, str) or not name for name in outputs):
        raise ValueError("into must contain non-empty column names")
    if len(set(outputs)) != len(outputs) or set(outputs) & set(df.columns):
        raise ValueError("into names must be unique and must not overwrite existing columns")
    delimiter = args.get("delimiter", ",")
    if not isinstance(delimiter, str) or not delimiter:
        raise ValueError("delimiter must be a non-empty string")
    pattern = delimiter if args.get("regex", False) else re.escape(delimiter)
    # A temporary array preserves the source while constructing the output columns.
    temporary = "__fmd_split_parts"
    if temporary in df.columns or temporary in outputs:
        raise ValueError("reserved temporary column name is already in use")
    df = df.withColumn(temporary, F.split(F.col(columns[0]), pattern, len(outputs)))
    for index, name in enumerate(outputs):
        part = F.get(F.col(temporary), F.lit(index))
        df = df.withColumn(name, F.trim(part) if args.get("trim_parts", True) else part)
    df = df.drop(temporary)
    return df if args.get("keep_original", True) else df.drop(columns[0])

register_cleansing_function("split_columns", split_columns)
```

Configure an entity rule:

```json
[
  {
    "function": "split_columns",
    "columns": "Location",
    "parameters": {
      "into": ["City", "State", "Country"],
      "delimiter": ",",
      "keep_original": false
    }
  }
]
```

| Option | Behavior |
| --- | --- |
| `into` | Required list of new, unique output column names |
| `delimiter` | Literal delimiter by default, comma when omitted |
| `regex` | Set true to interpret the delimiter as a Spark regex |
| `trim_parts` | Trim output parts by default |
| `keep_original` | Keep the input column by default |

The number of outputs is also Spark's positive split limit: with two outputs, `A,B,C` becomes `A` and `B,C`. Short inputs produce null for absent parts; a null input produces null outputs. Empty parts remain empty strings unless a later rule normalizes them. For pipe-separated codes, use `"delimiter": "|"` as a literal, or `"delimiter": "\\|"` with `"regex": true`.

Smoke-test the function interactively with `A,B,C`, `A`, an empty string and null, then run it through FMD in your target Spark runtime. The recipe intentionally rejects output-name collisions; it does not silently overwrite existing data. See [rule ordering and registration](./02-rules-and-functions.md).
