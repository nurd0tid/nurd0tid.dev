---
date: 2026-12-09T08:00:00
title: Build the app somewhere else
description: The machine that answers requests should unpack a build, not compile one. Swap only after the new process is healthy.
template: post
slug: build-it-somewhere-else
categories:
  - Notes
series: The pipeline
tags:
  - devops
comments_off: true
---

I used to build on the server. Edit, push, pull, compile, restart. It is one place to look, and it is how a small app should ship. It stopped being acceptable when the compile competed with the people using the app. A frontend build wants a lot of memory for a few minutes. Those are the same minutes the server was supposed to spend answering.

So the compile moved to the CI runner. The server's job is to unpack an artifact and to keep answering while it does that.

## What the runner builds

The cloud job installs dependencies from the lockfile, builds the frontend for the environment it is about to enter, and uploads an archive. The archive is the build output. It is not the compiler cache, and it is not `node_modules`. Those are large, they are not the product, and copying them is how a deploy spends an hour on a stalled transfer.

The API is not "built" in the same way. Its code arrives with the git checkout. What must not happen on a normal release is a package install *inside the process that is serving*. Installing packages there means imports change underneath live workers. If dependencies changed, that is a different, louder release, and I say so explicitly instead of hiding it in the default path.

## What the server does

The order is the whole design. I got it wrong in both directions before it settled.

1. Download the archive next to the live folders. Do not extract it onto the directory that is serving.
2. Check out the same commit the archive was built from. An archive from commit A and a checkout of commit B is a deploy that cannot be described.
3. Run database migrations against the database the live app is already using. Do that before you swap processes, and do not combine it with a package install.
4. Replace API workers one at a time. Start a new one, wait until it has finished booting, then stop the oldest. Restarting every worker in one signal leaves a gap while the new ones import the app, and it can run a startup task twice.
5. Start a second frontend from the new build. Point the proxy at it. Then put the new build in the live directory.
6. Ask both the API and the frontend for a real response. If either check fails, stop. The previous process is still the one users hit.

A normal release does not recreate the database, the proxy, or the cache. Recreating them is not a deploy. It is an incident you scheduled.

## Why the standby exists

Swapping a directory that a process has already loaded does not reliably change what that process serves, and it does change what a *new* process would serve. For a while I had both. An open tab asked for a chunk from the old build, the disk had the new build, and the response was a bare 404.

Two fixes, both required.

The proxy moves to the new process in one write. The old process and the new process are not both advertised as the same site at the same time, or a single page load mixes chunks from two builds. The write that moves the proxy has to be atomic. A partial file is a proxy with no upstream, which presents as a 404 that has nothing to do with your application.

Old static files stay on disk for a few days. A tab that was open this morning still has the old HTML, and that HTML names the old chunks. Deleting them at the moment of deploy punishes anyone who did not refresh. A week is enough. Forever is how the disk fills up.

## The loud release

Sometimes the default path is wrong. New Python dependencies, a new environment variable the process only reads at boot, a change to the process manager's flags. A reload will not pick those up. For that release I start a second API first, on its own port, sharing nothing but the database. It has to answer before the primary is recreated. While the primary is installing packages and booting, the second one is already in the proxy's list of addresses. When the primary is healthy again, the second one stops.

I do not make that the default. It is slower, it does install packages, and it is easy to leave the standby running so you now have two producers for a job that must run once. Background workers are the sharp edge. Two of them starting together will both decide they own the same scheduled task. Stop the old workers before the new ones start, or make the task safe to run twice. I do the first. The second is a better design and a larger change than a deploy script should smuggle in.

## How I know it worked

A deploy log that ends in "script finished" is not a health check. The check requests the API and the frontend on the machine itself and expects a normal response, not a connection error and not the proxy's default page.

Before I start the workflow I can already fill in four lines. What a person will notice. What I will click on staging. Whether a migration has to run first. What the healthy response looks like. If the fourth line is "the container is up," I do not know enough to ship.

This is the same idea as [releasing without dropping the current app](/releasing-without-a-gap), one level down. That note is the rule. This one is where the rule sits in a pipeline that builds in one place and serves in another.
