---
title: Custom domains, .ac.id campus email verification, and managed Valkey pilot
description: Privacy Notice privasi-v4 takes effect today. Every workspace gets 1 custom domain by default, personal workspaces with a .ac.id email can enable the campus profile (1 database, 256 MB), and the managed Valkey pilot opens.
publishedAt: 2026-12-14T10:00:00+07:00
lang: en
---

Starting today, **Privacy Notice** `privasi-v4` is in force and its features
are live on hosted Sakala:

- **Custom domains for projects (1 per workspace).** Add a domain you own under
  **Pengaturan -> Domain**, prove ownership with a `_sakala.<domain>` TXT
  record, and point a CNAME to `edge.sakala.app`. HTTPS certificates are
  obtained automatically via Let's Encrypt, and a local recursive DNS resolver
  runs on the control plane so domain checks stay off public DNS resolvers. See
  [Custom Domains](/en/docs/custom-domain).
- **Campus email verification (`.ac.id`).** Accounts with a verified email can
  confirm a `.ac.id` address with a 6-digit code in the Console to activate the
  **Kampus terverifikasi** limit profile (1 PostgreSQL database, 256 MB) on
  their personal workspace, starting with an active cap of 20 accounts.
- **Managed Valkey limited pilot.** Redis-compatible key-value stores for
  queues and cache are now live for the pilot workspace
  (`GMEDIA - PT Media Sarana Data`, 1 store × 64 MB) with nightly encrypted
  backups, while the default workspace quota stays 0. See
  [Managed Valkey](/en/docs/valkey-terkelola).
- **Platform releases.** This window rolls out API `v0.15.0`, Console `v0.16.0`,
  and Agent & Edge `v0.23.0` (including the `dns_error` fix so inconclusive DNS
  checks never advance the 24/72-hour domain failure clock).
