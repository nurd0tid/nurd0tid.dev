---
date: 2026-12-05
title: One database, two clients
description: The admin app and the phone read the same tables. They do not get the same payload, and the phone is allowed to be old.
template: post
slug: one-database-two-clients
categories:
  - Notes
series: Shipping software
tags:
  - api
  - typescript
  - postgres
comments_off: true
---

A product I work on has two clients and one database. One client is the admin web app. The other is a phone. Both need orders, invoices, and the status of a piece of work. I tried, briefly, to make them call the same handlers. It didn't last.

The tables can be shared. The responses should not be a single blob that both sides happen to slice.

## What is actually shared

Postgres is the source of truth. An order has one row. When the admin marks it paid, the phone's next read sees paid. I don't keep a second copy "for mobile" and hope a job syncs them. Two copies is how the desk and the phone disagree about money.

Authentication is different, and that is fine. The admin session and the phone session are not the same credential. They both resolve to a person and an organization, and the query is scoped to that organization. A missing scope is a bug even if the JSON looks right.

## What is deliberately different

The admin payload can be wide. It includes who changed a row, internal notes, and filters the phone will never draw.

The phone payload is the contract from [the previous note](/the-api-contract): an id, a status enum, the few fields the screen renders. A phone on a slow connection should not download the admin table.

I put them on separate route groups so a change to an admin filter doesn't require a mobile release. The route groups are an organizational choice. They are not two products and they are not two databases.

## The rule for change

| Change | What I do |
| --- | --- |
| Add a field the phone can ignore | Ship it. Old builds skip unknown keys. |
| Add a field the phone must show | Ship the app first, or accept that old builds won't show it yet. |
| Rename or remove a field the phone reads | New route. Leave the old response in place until those builds are gone. |
| Change a status meaning | Treat it as a remove-and-add. The installed app has a `switch` in it. |

The painful case is the third one. It is tempting to "just fix the name" because the admin TypeScript failed the build and the phone is a different repository. The phone will not fail a build. It will fail in someone's hand.

So the admin app and the phone are allowed to be on different versions of the contract on the same day. The database is not. There is still one `status` column. The translation into an old response, if I still owe one, happens at the edge.

## What I test

I keep one fixture for the admin response and one for the phone. They are built from the same inserted row. The test fails if those two fixtures disagree about `id` or `status`. They are allowed to disagree about everything else.

That single assertion has caught more real bugs for me than a tour of the UI. The screen can look fine while the phone is reading a different idea of "paid."
