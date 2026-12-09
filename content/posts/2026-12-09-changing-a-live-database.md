---
date: 2026-12-09T04:00:00
title: Changing a database people are using
description: Add the column before the code needs it, keep status as text, and count your connection pool before it counts you.
template: post
slug: changing-a-live-database
categories:
  - Notes
series: The pipeline
tags:
  - postgres
comments_off: true
---

The database outlives the deploy. A process swap takes a minute. A column you renamed is still renamed tomorrow, and every client that remembered the old name is wrong. I treat schema changes as their own release, with rules I stopped re-deciding in review.

## Shape the table before you need the exception

Third normal form is the default. A fact lives in one row. If a name can change, it does not also live, copied, on every order, unless the copy is the point.

The copy is sometimes the point. A public page should not join six tables on every request to render a snapshot of a site at the moment it was published. That read model is a table of precomputed JSON, written when someone publishes, not on every ordinary update. It is allowed to be redundant because it is a cache with a primary key, and because I can rebuild it from the source tables. A column I duplicated because the join was annoying, and that I cannot rebuild, is not a read model. It is two sources of truth.

## Identifiers

Rows that show up in an API get a UUID. Integer ids are easy to walk: if `/orders/41` exists, so does `/orders/42`. A UUID does not give you that sequence. I store it as the native UUID type, not as a free string, so a bad value fails at the database instead of in a log line three weeks later.

High-volume tables that never leave the server can use a big integer. An event log that nobody addresses by id benefits from small, sequential keys. The insert pattern is append-only, and a random UUID primary key makes that index write randomly. I don't take that cost for a table a user will never see.

Foreign keys use the same type as the parent key. A UUID parent with an integer child is a bug, not a shortcut.

## Types I will argue for every time

**Time is `timestamptz`.** A timestamp without a zone is a timestamp in whatever zone the server happened to be set to. Store UTC. Convert at the edge, for the person reading it.

**Status is `varchar`, checked in the application.** A database enum looks tidy until you add a value. Adding a value is a migration that takes a lock and that you cannot easily undo. A string with an allow-list in the API contract is a code change. The contract is where status already has to be listed, because the phone and the admin screen both switch on it.

**Money is not a float.** Use `numeric`, or an integer of the smallest unit. I have seen a total that could not be reconciled because two rows rounded differently. The column type was the bug.

**JSON that you query is `jsonb`.** Plain `json` is stored text. `jsonb` can be indexed. If you will never filter on it, a `text` column is honest. If you will, say so in the type.

**Strings with a real maximum get `varchar(n)`.** Email fits in 254 characters. A display name does not need `text`. `text` is for the body of a document.

**Every table has `created_at` and `updated_at`.** Both are `timestamptz`. I have debugged too many "which row is newer" questions with a missing timestamp to leave them off.

Files do not go in the database. The row holds a path or a key. The bytes live in storage that is good at bytes.

## A change that can ship while the app is up

Migrations run against the database the live app is using. They do not run inside a process that is also installing packages. Those are two outages stapled together.

The safe sequence for a column people already depend on:

1. Add the new column, nullable, or add the new table. Old code does not read it, so the old code keeps working.
2. Deploy code that writes both the old and the new shape, and still reads the old.
3. Backfill. This is the step that can lock a hot table. It does not belong in the same minute as the process swap. Run it on its own, and know how long it took on a copy.
4. Deploy code that reads the new shape.
5. Later, when nothing reads the old column, drop it. Dropping is its own migration. It is not a cleanup commit on Friday.

Renaming in place is steps 1 through 5 performed by someone who thought it was one step. I would rather leave `total` in the JSON and add `amount` than teach every installed client a new word. That is the same rule as [the API contract](/the-api-contract). The database column and the JSON field are allowed to differ. The JSON field is the one that is hard to take back.

A migration should also be willing to notice that it already ran halfway. If a column exists, skip adding it. A retry after a failed deploy is normal. A migration that only works on a pristine database will be hand-edited on the server, and the hand-edit will not be in git.

## The pool will lie to you

A connection pool is a per-process budget. I have used SQLAlchemy with a pool of 10 and an overflow of 20. That is 30 connections for one process. An API with two workers and a background worker with two processes is four processes. Four times 30 is 120. The server was configured for 100.

The symptom is not "the pool is exhausted" in a dashboard I was watching. The symptom is requests timing out, usually while a migration or a backup is also connected. The app looks down. The database is doing what it was told.

Count it before you copy a pool config from a tutorial.

| Process | How many | Connections each | Total |
| --- | --- | --- | --- |
| API workers | 2 | 30 | 60 |
| Background workers | 2 | 30 | 60 |
| Migrations, admin, health | a few | 1 | a few |
| **Against a limit of 100** |  |  | **already over** |

Lower the pool, or raise the limit, before you add the fifth process. A pool sized for a laptop is not a pool sized for two workers. And a limit raised to silence the error, with no idle timeout, is how a leak becomes the new normal instead of an alarm.

I keep the migration, the pool math, and the deploy in the same head. The pipeline can ship a schema change. It cannot notice that four processes were never going to fit.
