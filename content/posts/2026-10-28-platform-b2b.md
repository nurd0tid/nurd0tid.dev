---
date: 2026-10-28
title: One B2B product, several jobs
description: Marketplace, site builder, omnichannel, and invoicing. Shared accounts and data, separate jobs, no single menu that tries to be all of them.
template: post
slug: a-b2b-platform
categories:
  - Work
tags:
  - next
  - laravel
  - postgres
comments_off: true
---

A wholesale business does not do one thing online. They look for a supplier. They publish a site. Their sales team lives in WhatsApp. They send a quote and then an invoice. I have been building those as one product, with a shared account and a shared database, and with navigation that does not dump all four jobs on one screen.

The storefront is for finding a product and a supplier. The builder is for a domain, a template, hosting, and company email, started from one desk. Omnichannel is the sales desk: contacts, a pipeline, and the team's WhatsApp numbers. Invoicing is quotes, invoices, payments, and the client book, so the number that was sent and the number that was recorded are the same number.

## Why they are not one homepage

A person looking for a supplier is not shopping for a domain. A person publishing a site is not opening a pipeline. If I stack every module on the first screen, none of them get finished. The modules share an account, a language for the API, and Postgres. They don't share a menu.

The front of the product is Next.js. The services behind it are Laravel. I use Laravel where the rules, the queues, and the permissions want to live on the server, and Next.js where the interface is what someone came to use.

Publishing a client site from the builder has one rule I don't bend. The first publish may create that site's configuration. A later template update must not overwrite secrets that are already there. Getting that wrong locks a client out of their own site.

The interesting engineering is not the list of modules. It is the contract between them, which is the same problem as [one database and two clients](/one-database-two-clients): one row, more than one reader, and no quiet renames.
