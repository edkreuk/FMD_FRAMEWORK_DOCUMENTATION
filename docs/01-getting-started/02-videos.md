---
title: "FMD videos"
description: "Videos introducing the Fabric Metadata-Driven Framework and metadata-driven architecture in Microsoft Fabric."
---

# FMD videos

- [The Data Integration Station: Episode 1](https://www.youtube.com/watch?v=UzqSFajSvtY)
- [Metadata‑Driven Architecture in Fabric | Ep. 39 | MVP](https://www.youtube.com/watch?v=n8Sd_l7XBN4)
- [Fabric Metadata-Driven Framework (FMD) by Erwin de Kreuk, Explained](https://www.youtube.com/watch?v=l4jvW93DTjw)

## Article-derived context

The points below paraphrase a written video guide to FMD by Matthias Falland. They are context for the videos above and are not mapped to individual videos.

- **No per-table pipelines.** FMD stores configuration in a metadata database and reuses a fixed set of pipelines and notebooks, instead of building near-duplicate pipelines for every table.
- **Scope of the data flow.** Data moves from Landing files to Bronze (current state) to Silver (history). The framework flow ends at Silver; business-specific Gold models, metrics and reporting are left to the implementing team.
- **How execution is driven.** Views turn configuration into execution queries, queues link the processing stages, and the watermark is stored after the queue step.
- **Onboarding an entity.** Register a connection, a data source and an entity for the Landing, Bronze and Silver layers.
- **Database schemas.** `integration` holds the configured definitions, `execution` determines the work to do, and `logging` records outcomes. Credentials stay in Fabric and are not stored in configuration rows.
- **Copy job or FMD.** Consider Fabric Copy job first when its supported sources and change handling are enough. Choose FMD when you need configuration-based table registration and history patterns without source CDC. See [Why FMD, and when not to use it](./01-why-fmd.md).
