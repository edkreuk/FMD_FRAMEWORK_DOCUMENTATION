---
title: "Import the FMD taskflow"
description: "Import FMD_FABRIC_TASKFLOW.json and assign deployed Fabric items to its tasks without changing pipeline scheduling."
---

# Import the FMD taskflow

The framework ships `Taskflow/FMD_FABRIC_TASKFLOW.json`. This workspace taskflow visualizes the deployed framework items; it does not replace pipeline dependencies, scheduling or schedule-group metadata.

## Import and assign

1. Deploy the framework items before assigning tasks.
2. Download `FMD_FABRIC_TASKFLOW.json` from the same framework revision you deployed.
3. Import it through the Fabric workspace taskflow interface.
4. Assign the deployed items to the corresponding tasks. Use your workspace's actual items, not source-repository GUID placeholders.
5. Review the taskflow and confirm that each assignment points to the correct environment.

![FMD taskflow overview](../img/fmd-taskflow-overview.png)

![FMD taskflow item assignment](../img/fmd-taskflow-assignment.png)

The setup notebooks do not import this taskflow automatically. Recheck assignments after replacing or moving items. The taskflow is a navigation aid: use [pipeline execution](./02-pipelines.md) and [Schedule groups](../06-schedule-groups/00-overview.md) to control actual processing.

---

Source: framework `Taskflow/FMD_FABRIC_TASKFLOW.json` and wiki `Taskflow.md`, reviewed at `2ac7246`.
