---
date: 2026-12-09T16:00:00
title: Should you set up CI/CD?
description: A pipeline is worth it when a green check and a release are different decisions. It is not worth it when the script is still shorter than the workflow file.
template: post
slug: should-you-set-up-ci-cd
categories:
  - Notes
series: The pipeline
tags:
  - devops
comments_off: true
---

People ask this as if CI/CD were a personality. It isn't. It is a split between "the code still agrees with itself" and "users are now on this build." I run that split at work, on a repository that holds more than one application. I would not bother for a single script I deploy by copying a file.

## When I would skip it

Skip the pipeline when all of these are true.

- One person merges.
- The production build takes seconds and does not compete with the process that is serving users.
- You can undo a bad release by checking out the previous commit and restarting one process, and you have done that recently without sweating.
- There is no second application that has to be built with the same commit.

A workflow file you do not understand is worse than a shell script you do. The script at least fails in a terminal you are watching.

## When I stopped skipping it

The repository grew a frontend, an API, and more than one server-rendered app that share dependency locks. A push could break the typecheck in one of them and leave the others looking fine. Building the frontend on the machine that answers requests made that machine worse at answering requests. And a green test run was still not the same thing as "this is the release I want in front of people."

That last point is the part tutorials skip. Automatic deploy on every green main branch feels fast until the first green branch is the wrong release. I kept the checks automatic and the promotion manual.

## What runs on its own

Every pull request, and every push to the main branch, runs the same gate. A second workflow, started by hand, deploys. The deploy workflow calls the gate again, because the main branch may have moved, and then it builds.

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  validate:
    uses: ./.github/workflows/validate.yml
```

`cancel-in-progress` matters more than it looks. Without it, a force-push leaves three pipelines fighting, and you read the log of the one that no longer matches your branch.

The gate I actually trust is boring:

- the test suite
- a typecheck
- lint that fails the job on errors, not on style nits
- a production-shaped build, so a missing environment variable fails here
- a secret scan over the history, and an audit of locked dependencies

If any of those is red, nothing else runs. I do not "deploy the backend anyway."

## What a green check does not mean

I have shipped bugs through a green pipeline. The gate is a minimum, and I keep a list of what it refuses to pretend.

| Green means | Green does not mean |
| --- | --- |
| The tests that exist passed | The paths a customer uses are tested |
| Types and the linter agree | A query against a real database works |
| The bundle compiled | The bundle is the right product change |
| Known secrets are not in git | The app is safe |
| Locked dependencies have no known advisory at this level | You have no dependency risk next week |

The gap that bit me was the database. Unit tests that mock the session will pass a query the real engine rejects. I do not have a Postgres service in that pipeline yet. Until I do, a green API job is "the Python ran," not "the migration matches the model."

There is also no browser test. A page can typecheck and still ship a button that posts to the previous shape of the JSON. That class of bug is why the contract is written down before the handler, and why I still click through staging myself. I wrote the contract habit up separately. The pipeline does not replace it.

## The order I will not invert

1. Push. CI runs. I do nothing else while it is red.
2. When it is green, I start the staging deploy on purpose.
3. I use staging for the task the change was for, and for the task next to it.
4. Production is a second click, not a copy of the first one I hit because the first one worked.

Staging and production are different decisions. Collapsing them because "the workflow is the same YAML" is how a rehearsal becomes an outage.

## A pipeline that made things worse

I have also seen the failure mode that makes people hate this. Every commit rebuilds every app, including the ones the commit did not touch. The job takes twenty minutes. People stop waiting and start deploying from a laptop. At that point you have CI and a shadow process, and the shadow process is the real one.

If the expensive step has inputs you can hash, skip it when the hash matches. That is the next note. The short version: a pipeline you wait on for no reason will be routed around, and a routed-around pipeline is decoration.
