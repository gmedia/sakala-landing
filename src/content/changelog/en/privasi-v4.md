---
# PLACEHOLDER, not decided yet: the title uses [EFFECTIVE DATE] (proposed
# December 14, 2026), and publishedAt is the announcement day (proposed
# December 7, 2026, once privasi-v3 is in force).
title: Privacy Notice version 4 takes effect on [EFFECTIVE DATE]
description: A new version of the Privacy Notice covers managed Valkey, custom domains, and campus email verification. It takes effect on [EFFECTIVE DATE].
publishedAt: 2026-12-07
lang: en
---

Version `privasi-v4` of the [Privacy Notice](/en/privasi) takes effect on
[EFFECTIVE DATE]. Until then, `privasi-v3` still applies. The notice does not ask for your
consent, and you do not need to do anything. The notice is written in
Indonesian, and the Indonesian text is the one that governs.

What changes:

- A new section covers managed Valkey, in-memory data storage for caches, job
  queues, and sessions. What a Valkey store holds is your data and your
  application users' data. It is stored on Sakala's own servers and can only
  be reached from the projects it is attached to, never from the internet.
- Persistent-mode Valkey is backed up each night, encrypted, and the copies are
  kept for about 14 days. Cache mode is not backed up, and its contents can
  disappear at any time. Only workspace owners and Sakala admins can reveal a
  Valkey password, and every reveal is recorded.
- Deleting a Valkey store removes its contents from the server right away, but
  persistent-mode copies stay in the backups for about 14 days. A store is not
  deleted with a project. Stores in your personal workspace are deleted with
  your account.
- A new section covers custom domains. To issue TLS certificates, your domain
  name is sent to Let's Encrypt, which is based in the United States, and every
  certificate is recorded in Certificate Transparency logs, which are public
  and cannot be erased.
- Custom domain DNS is checked again every 6 hours. A domain whose checks keep
  failing for 72 hours is disabled with an email notice, not deleted.
- A new section covers campus email verification for .ac.id addresses, which gives your personal workspace one small database. Your campus address is kept apart from your account email, proven with a 6-digit code, and cleared when the verification ends. A verification lasts 12 months, and after a 30-day grace period the database is locked, not deleted.
- The data table now lists worker processes, schedules, and schedule run
  history: the commands you write, the newest 100 runs per schedule, and
  schedules being deleted as soon as their project is.

We are also sending this summary to the email of every verified account.
Questions can go to [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
