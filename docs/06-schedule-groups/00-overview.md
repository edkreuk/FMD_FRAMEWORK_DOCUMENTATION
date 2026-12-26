---
title: "Schedule groups overview"
description: "Configure metadata-based landing-zone extraction groups for FMD schedules and cadences."
---

# Schedule groups

Schedule groups control which landing-zone entities are extracted by a pipeline run. They are metadata filters, not Fabric schedules and not separate end-to-end processing lanes.

Its pages:

1. **Overview** (this page): the purpose and scope of schedule groups.
2. [Configure and use schedule groups](./01-schedule-groups.md): group tables, memberships, lookup behavior and setup steps.

## How a group works

```mermaid
flowchart TD
    A["Fabric schedule or manual run"] --> B["PL_FMD_LOAD_ALL<br/>Data_WorkspaceGuid + ScheduleGroupName"]
    B --> C["Metadata lookup<br/>active landing-zone entities in the group"]
    C --> D{"Matching entities?"}
    D -->|Yes| E["Source command and copy pipelines<br/>extract Landing Zone files"]
    D -->|No| F["No extraction<br/>no fallback to Default"]
    E --> G["Shared Bronze pending queue"]
    F --> G
    G --> H["Bronze loader"]
    H --> I["Shared Silver pending queue"]
    I --> J["Silver loader"]
```

The group filters extraction only. Bronze and Silver consume shared pending work and can process files queued by another group or an earlier run. Adding an entity to `Hourly` does not remove its `Default` membership; review memberships before creating overlapping schedules.
