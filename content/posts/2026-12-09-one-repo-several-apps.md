---
date: 2026-12-09T12:00:00
title: One repository, several apps
description: A monorepo pipeline should validate what the commit can break, and skip the install whose inputs did not change.
template: post
slug: one-repo-several-apps
categories:
  - Notes
series: The pipeline
tags:
  - devops
comments_off: true
---

A monorepo is one commit for several applications. The pipeline has to respect that, or it becomes a queue. I kept one repository at work because the frontend, the API, and a set of server-rendered apps ship together. I did not keep one job that rebuilds all of them on every README edit.

## Share the gate, don't share the bill

CI and the deploy workflow both need the same checks. I put those checks in a reusable workflow and call it from both places. If the deploy workflow grows its own copy of "run the tests," the copies drift, and one of them goes soft.

The bill is separate from the gate. Validating is cheap enough to run on every push. Installing a full dependency tree for an app the commit did not touch is not. Those installs become their own jobs, and each job has a reason to run.

```text
pull request or push to main
  └── validate          backend, frontend, dependency and secret scan
        └── build       only the apps this commit can affect

deploy, started by hand
  └── validate again
        └── build the ones whose inputs changed
              └── install the artifacts on the server
```

The second validate is not paranoia. Main can move between "CI went green" and "I clicked deploy."

## Skip the job whose inputs did not change

The expensive case I had was a PHP app whose `vendor` directory is an artifact, not something the server compiles. Rebuilding it means a Composer install and an optimized autoloader. Most commits do not change it.

So a planning job hashes the inputs that actually change that directory:

- `composer.json` and `composer.lock`
- the application code the classmap includes
- the script that builds the artifact

It does not hash the whole repository. A stylesheet, a template outside that classmap, a markdown file: none of those should download a fresh `vendor`.

The hash is compared with a stamp file written on the server after the last extract. The stamp is not committed. It records what *that machine* unpacked.

```bash
inputs=$(find "$app" -type f \
  \( -name composer.json -o -name composer.lock -o -path '*/app/*' \) \
  | sort | xargs shasum | shasum)

if [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$inputs" ] && [ -f "$app/vendor/autoload.php" ]; then
  echo "skip"
else
  echo "build"
fi
```

Build when any of these is true.

- The stamp is missing. New server, first run, or the last extract failed.
- The stamp disagrees with this commit.
- `vendor/autoload.php` is absent. A stamp without the files is a lie.
- Someone checked the box that forces the build.

If the job is skipped, the deploy must check the stamp again before it swaps the live process. A skipped build that then discovers a missing autoload is a failed deploy, not a shrug. The failure message should say how to force the build. I do not want a person SSH-ing in to run Composer because the plan job guessed wrong.

## What "changed" gets wrong

Hashing too little is the dangerous direction. I missed the application directory at first and only hashed the lockfile. The autoloader's classmap lists classes under `app/`. A new class, with the same lockfile, left the server on an autoload file that did not know the class. The pipeline was green. The app was not.

Hashing too much is the annoying direction. If a CSS change rebuilds `vendor`, people learn to batch unrelated work into one commit so they only pay the install once. The pipeline is then training them to make worse commits.

The hash is a claim: these files are the ones that change this artifact. Write the claim down next to the job. When the claim is wrong, change the hash, not the habit of skipping.

## One cache, one lockfile

The frontend build caches the compiler cache, keyed by the lockfile and then the commit. The restore key is the lockfile alone, so the next commit reuses the previous cache instead of compiling cold. That cache lives on the runner that builds. It does not live on the server. The server receives an archive of the build output, without the cache directory, because the cache is not part of what users download.

Node and PHP dependencies stay in lockfiles. `npm install` in a pipeline and `npm ci` on the server will eventually disagree, and the disagreement shows up as a chunk the browser cannot load. The install on the server uses the same lockfile the bundle was built with. I treat a lockfile change as a reason to install, not as noise.

## Cancel the stale run

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

A monorepo pipeline that takes several minutes will otherwise stack. Three pushes, three full validates, and the log you open is the middle one. Cancel the previous run on that ref. Do not cancel the deploy group with the same key. A deploy and a CI run are allowed to exist at the same time. A deploy and a second deploy are not. Give the deploy its own group, and do not cancel one that has started unpacking onto a server.

The point of one repository is one commit you can roll forward or back. The pipeline should be able to say which apps that commit affected, and leave the others alone.
