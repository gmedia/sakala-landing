---
# PLACEHOLDER, not decided: the title uses [EFFECTIVE DATE] (proposed
# December 25, 2026), and publishedAt is the announcement day (proposed
# December 18, 2026).
title: Privacy Notice version 5 takes effect on [EFFECTIVE DATE]
description: A new version of the Privacy Notice covers runtime log search, uptime checks, and DNS checks of crawlers. It takes effect on [EFFECTIVE DATE].
publishedAt: 2026-12-18
lang: en
---

Version `privasi-v5` of the [Privacy Notice](/en/privasi) takes effect on
[EFFECTIVE DATE]. Until then, `privasi-v4` still applies. The notice does not ask for your
consent, and you do not need to do anything. The notice is written in
Indonesian, and the Indonesian text is the one that governs.

What changes:

- Runtime logs, what your app and its worker processes write to stdout and
  stderr while they run, are kept for 7 days from the moment each line is
  written, also while the deployment is still running. Each project keeps at
  most 4 MB of runtime logs per day, and lines over that limit are not stored.
- Runtime logs can be searched across every deployment of a project. Project
  logs can be read by every member of the workspace that owns the project,
  viewers included, and by Sakala admins.
- While your app runs, Sakala opens its home page (GET /) from inside the
  server every minute, with the User-Agent sakala-uptime. Only the latest
  result, such as the HTTP status code or the reason a check failed, and a
  record of each outage are kept; outage records are deleted 30 days after the
  outage ends. What your app answers is never stored.
- When your app stops answering and when it answers again, workspace owners
  and the person who triggered its deployment, while they are still an owner
  or member of the workspace, get an email, which can be turned off in the
  notification settings. That email never contains what your app answered or
  any log lines.
- Logs are not backed up, so logs do not come back when Sakala is restored
  from a backup.
- While your app sleeps, Sakala Edge checks the IP address of a request that
  claims to be Googlebot or bingbot through DNS before waking the app. For an
  address that does not pass, the Edge log records only its network, never the
  full address.
- Correction: values of variables that are not secret are visible to every
  workspace member, viewers included. Secret values can only be revealed by
  workspace owners and members, not viewers, and by Sakala admins.

We are also sending this summary to the email of every verified account.
Questions can go to [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
