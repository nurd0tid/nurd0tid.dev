---
date: 2026-08-18
title: GlobeWise
description: A risk index computed from the news. Python does the work, Go serves it, Next.js shows it. The output is append-only.
template: post
slug: globewise
categories:
  - Projects
series: Open source
tags:
  - python
  - go
  - next
comments_off: true
---

[GlobeWise](https://github.com/nurd0tid/globewise-monorepo) is a monorepo I am building for one complaint. People who have to make a decision from global news spend hours before they know which sector actually moved. I want a number and a paragraph that can be audited, not a summary with no source.

It is not a finished product. The tree in the repository is a restructuring of version 4.2. I am not claiming anyone trades on it.

## Three layers

Python is the engine. It takes articles, extracts text, and rolls them into a weekly, monthly, and yearly index. There is smoothing, a comparison against years with a similar shape, and a short narrative in Indonesian built from those metrics. The narrative is assembled from the numbers. It is not a model asked to invent a story and then pasted on top.

Go is the API. It serves what the engine already wrote. It does not recompute the index on a request.

Next.js is the dashboard: the index, the articles, and the narrative for a sector. If a number is not in the engine's output, the page does not fill it in.

## Why the output only grows

A period that has been written is not overwritten. I want to compare this month with last month without wondering whether yesterday's job changed last month's file. Each run leaves a manifest: model version, schema version, and a hash of the config. Weights for source and recency live in that config, so the argument about them is a diff, not a memory.

Python, Go, and Next.js are three languages because they are three jobs. I stopped trying to make the pipeline look like the website.

The code is at [nurd0tid/globewise-monorepo](https://github.com/nurd0tid/globewise-monorepo).
