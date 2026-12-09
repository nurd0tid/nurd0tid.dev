---
date: 2026-12-08
title: Releasing a web app without dropping the current one
description: Typecheck on every push. Promote by hand. The new process starts beside the old one, and the old one leaves only after the new one answers.
template: post
slug: releasing-without-a-gap
categories:
  - Notes
series: Shipping software
tags:
  - next
  - devops
comments_off: true
---

The failure I kept seeing was small and rude. A deploy would stop the process that was answering requests, and the new process was not listening yet. For a few seconds, sometimes longer, the app was simply gone. Refreshing did not help. The people using it did not care that the new build was "almost up."

I split the pipeline so that "the code compiles" and "people are now on this build" are different events.

## What runs on its own

Every pull request, and every push to the main branch, runs a typecheck. That job does not deploy. A green check means the TypeScript still agrees with itself. It does not mean the release is a good idea, and it does not mean the database migration has been applied.

I want that job to be boring. If it fails, the branch does not move forward. If it passes, nothing in production has changed yet.

## What I start by hand

Promotion is manual, and it happens twice.

First, a staging release, after the typecheck is green. I use staging the way a user would: sign in, do the task the change was for, and look at the adjacent task I did not mean to touch.

Then production, after staging has had that pass. Production is not a second copy of the staging button that I hit because the first one worked. It is a separate decision.

Automatic deploy on every green main branch felt faster until the first time a green branch was still the wrong release. Putting a person between "merged" and "users have it" costs a minute and saves the outage.

## Overlap, then handoff

The production step does not kill the process that is currently serving. It starts the new process beside it. The old process keeps answering. When the new process responds with a healthy status, the old one is stopped.

The order matters more than the tooling.

1. The current process is healthy and still taking traffic.
2. The new process starts and is not in the path yet.
3. Something asks the new process for a page and gets a real response, not a connection error.
4. Traffic moves.
5. The old process stops.

If step 3 fails, step 5 never happens. The release is aborted and the previous process is still the one people are using. That is the whole feature. A failed release should look like nothing happened.

## What I leave out of the script

I don't put secrets in the repository, and I don't print them in the job log. The app reads them from the environment on the machine that runs it. The pipeline's job is to start a process, not to become a second copy of the config.

I also don't treat a database migration as part of the same breath as the process swap. A migration that rewrites a busy table will hurt people even if the new process is healthy. Those run on their own, reviewed, and usually before the app that depends on them.

## A release note I can actually use

Before I promote, I write four lines:

- what changed for a person using the app
- what I checked on staging
- whether a migration has to run first
- how I would know the new process is the one answering

If I can't fill those in, the build can stay green and unshipped. That has turned out to be the useful default.
