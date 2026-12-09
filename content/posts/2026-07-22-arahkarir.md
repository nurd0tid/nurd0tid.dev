---
date: 2026-07-22
title: ArahKarir
description: A learning portal with a question bank, a timed tryout, a live ranking, and class after the test.
template: post
slug: arahkarir
categories:
  - Projects
tags:
  - laravel
  - php
  - postgres
comments_off: true
---

ArahKarir is a portal for people who study and then sit a timed test. Lessons, a question bank, a clock, a ranking, live class, and flashcards. The repository is private, so this note is about the shape of the product, not its configuration.

The session I am designing for is one sitting. Read, answer while the clock runs, see where you placed. If those three steps live in three apps, the tryout becomes a form.

Visitors from search get pages that can be read without an account. Members get study and the tryout. Admins get the question bank, reports of bad questions, and class operations. The admin menu does not leak into the member session.

The stack is Laravel, Blade, Livewire, and Alpine, with Tailwind. Postgres is the durable store. Redis holds sessions, queues, rate limits, and the hot leaderboard.

I am not splitting the tryout into its own service. The question, the answer, the clock, and the rank are one moment: time is up, the answer locks, the rank moves. Splitting that early would only add a second place for the numbers to disagree.

The visual direction is green, and the layout references I collected are not there to be copied pixel for pixel. When there is something other people can try, it will be linked from [projects](/projects).
