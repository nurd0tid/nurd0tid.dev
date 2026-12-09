---
date: 2026-11-24
title: OfficeNow
description: Virtual office, orders, materials, and the desk a client team actually uses. What I work on as a full-stack developer at Officenow.
template: post
slug: officenow
categories:
  - Work
tags:
  - next
  - typescript
  - postgres
comments_off: true
---

Officenow is where I have worked as a full-stack developer since September 2022. The product is the operational layer around a virtual office: booking, business material, orders, invoices, courses, services, and the conversation with the team doing the work.

![The OfficeNow app](../images/officenow-app.jpg)

That is the public app. The logged-in desk is the actual job, and it stays off this page.

## Two different jobs

Before someone is a client, the page has to say what Officenow is. Book a room, read the material, ask the team. One screen, one next step.

After they have an account, the work is repetitive. Users and roles, orders, invoices, bookings, courses, announcements, chat. Those modules read the same Postgres database. I care more that "invoice" means the same row everywhere than that each screen has its own visual idea.

The web app is Next.js and React. The phone talks to its own API and reads the same tables. How those two stay in agreement is [a separate note](/one-database-two-clients).

## How it ships

A push runs a typecheck. It does not deploy. Staging is promoted by hand, then production. The new process starts beside the one that is already answering, and the old one stops only after the new one is healthy. I wrote that up in [Releasing a web app without dropping the current one](/releasing-without-a-gap).

Payments and files stay out of the view layer. A paid order shows up on the invoice. An uploaded file is still there the next day. The machinery behind that does not belong in a public note.

Since August 2024 I have also been director at Teknologi Transformasi Asia. Officenow is still a place I write code, not a product I only review.
