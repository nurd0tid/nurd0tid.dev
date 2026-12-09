---
date: 2026-03-24
title: From a workshop ledger to a school system
description: Information systems from before Officenow. A motorcycle workshop, a school, a pesantren, and a shipping API.
template: post
slug: earlier-systems
categories:
  - Notes
tags:
  - php
  - laravel
  - node
comments_off: true
---

Before Officenow I wrote systems for very specific desks. A workshop. A school. A pesantren. A shipping counter. The pattern was already there. Roles, a daily transaction, and a report someone asks for at the end of the month. The stack changed. The kind of problem did not.

## The workshop

[Sistem Informasi Bengkel](https://github.com/nurd0tid/Sistem-Informasi-Bengkel) is CodeIgniter 3. It counts daily and monthly service, profit and loss, and groups spare parts by code and motorcycle brand. It is a ledger, not a catalog. If stock and labor don't meet in the same report, the owner cannot tell whether the day made money.

## Records about people

[Kawal Corona](https://github.com/nurd0tid/Kawal-Corona-Codeigniter-3) showed case data, national and global, on a map. [SiPONPES](https://github.com/nurd0tid/SiPONPES) is a pesantren system in Laravel 8. Both taught me the same thing. Data that comes from somewhere else has to stay traceable, and an internal form should be boring. Boring means people fill it in correctly.

## School

[siakad-lara](https://github.com/nurd0tid/siakad-lara) is the academic system I wrote with Laravel. There is an older attempt, [siakad-fullstack](https://github.com/nurd0tid/siakad-fullstack), with a Node API and a React front. The Laravel one is the one people actually cloned. I didn't merge them. They were two tries at the same problem. I kept Laravel because the reports and the permissions were easier to hold in one application.

## Shipping

[ongkirku-nodejs](https://github.com/nurd0tid/ongkirku-nodejs) checks a shipping cost and tracks a package, with an admin desk. The 2022 note on [a REST API with Express and MySQL](/membuat-restful-api-node-js-express-mysql-crud) is still here, marked as an archive. The libraries are old. The order of operations is not. Validate the input, do the one thing, return a shape the client can read.

A good information system is one whose report is trusted by someone who did not write it. That is what I carried into invoicing, attendance, and the B2B client book. The screens are calmer now. The obligation is the same. The number on the screen is the number in the table.
