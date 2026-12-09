---
date: 2026-12-07
title: I write the API contract before the handler
description: A status enum, a few fields, and the rule that renaming one of them is a new version. The handler comes after the example.
template: post
slug: the-api-contract
categories:
  - Notes
series: Shipping software
tags:
  - api
  - typescript
comments_off: true
---

I used to start an endpoint by opening the router file. The shape of the response showed up later, usually when a screen broke because a field was called `total` in one place and `amount` in another. Now the first artifact is an example, and the handler has to match it.

This is the kind of note I write before the route exists. The path here is illustrative. It is not a map of any live service.

## The example

```json
{
  "id": "ord_1842",
  "status": "waiting_payment",
  "total": 150000,
  "currency": "IDR",
  "customer_name": "Sari"
}
```

And the list around it:

```json
{
  "data": [],
  "page": 1,
  "per_page": 20
}
```

That is enough to argue about. `status` is not a sentence. It is one of a fixed set: `draft`, `waiting_payment`, `paid`, `cancelled`. `total` is an integer in the smallest currency unit, not a formatted string. `customer_name` is a snapshot of the name at the time of the order, because the customer record can change later and the invoice should not.

If two people can read the example and still disagree, the handler is early.

## Rules I don't renegotiate in the pull request

**Clients ignore fields they don't know.** Adding `due_at` is safe. A phone that was shipped last month will skip it. I don't have to version the route for an addition.

**Servers don't rename fields.** `total` does not become `amount` in the same response. If the name was wrong, the new name is a new field, the old one stays until nothing reads it, and then it goes away in a versioned path. Quiet renames are how a mobile build in someone's pocket starts failing on a Tuesday.

**Enums don't grow by accident.** A new status is a product decision. The admin screen, the filter, and the phone all have to know what to do with it. If I add `refunded` and the phone treats every unknown status as an error, I have shipped a bug to the installed app.

**Errors have a shape too.**

```json
{
  "error": {
    "code": "order_not_payable",
    "message": "This order is already paid."
  }
}
```

`code` is for the program. `message` is for a person. I don't make the client parse an English sentence to decide which button to disable.

## Then the handler

Once the example is boring, the handler is small. Validate the input. Read or write the row. Return the example's shape, not the raw row. Database columns and JSON fields are allowed to differ. The contract is the JSON.

I keep a fixture next to the test: the example above, asserted field by field. When someone "cleans up" a name, the test fails before a phone does.

The same habit applies to forms. A required field, its type, and its empty state are part of the contract. I would rather write them down once than discover them separately in the validator, the label, and the error toast.
