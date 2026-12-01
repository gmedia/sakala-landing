---
title: Workers and schedules for every project
description: A project can now run a second process such as a queue worker, and scheduled commands as one-off containers, straight from Settings.
publishedAt: 2026-11-30T08:06:00+07:00
lang: en
---

Starting today, **Pengaturan > Proses** (Settings > Processes) can add a
worker: a second process from the same image as the web process, for example
`php artisan queue:work`, without a public address. A worker deploys, rolls
back, and sleeps together with its project. Its log is kept apart from the web
log.

**Pengaturan > Jadwal** (Settings > Schedules) runs a command on a cron
expression, for example cleaning old data every night. Each run uses a one-off
container from the version that is serving, with a timeout, a history of the
last 100 runs, and logs for 7 days. A schedule that fails 10 times in a row is
paused and its owner is told.

Every workspace can use 1 worker container and 2 active schedules, at most one
run every 15 minutes. A full example is
[`laravel-queue`](https://github.com/gmedia/sakala-examples/tree/main/laravel-queue),
and the guide is [Workers and Schedules](/en/docs/worker-dan-jadwal).
