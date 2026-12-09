---
date: 2026-09-30
title: VibeForge
description: An open-source workspace with an editor, a task board, and an agent that shows its work.
template: post
slug: vibeforge
categories:
  - Projects
series: Open source
tags:
  - next
  - typescript
comments_off: true
---

[VibeForge](https://github.com/nurd0tid/VibeForge) is a coding workspace I maintain in the open. It is an editor, a task board, and an agent in one place. I built it because I was tired of moving from a chat, to an editor, to a board, just to see what had changed.

The editor has a file tree, Monaco, tabs, a terminal, and git. The agent can read and edit files, list a folder, and run a command. Each tool call is a card. A change is a diff. In manual mode I accept or reject it. In automatic mode it applies. I keep both, because not every repository should be treated the same way.

Projects, tasks, and the agent's runs are stored in NocoDB, either hosted or one I run myself. Context has a limit. There is a token meter, and the conversation can be compacted before it silently forgets the first half of the task.

The model provider is not fixed. Anything that speaks a compatible API can be attached. The point of the project is not the model. It is that the steps stay visible. A diff I reject stays rejected. A terminal command stays written down.

The stack is Next.js, React, Tailwind, Zustand, TanStack Query, and Monaco. The code is at [nurd0tid/VibeForge](https://github.com/nurd0tid/VibeForge).
