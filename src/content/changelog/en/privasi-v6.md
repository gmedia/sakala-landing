---
title: Privacy Notice version 6 takes effect on January 5, 2027
description: A new version of the Privacy Notice covers API tokens, two-factor authentication, usage records, Telegram alerts, and the status page. It takes effect on January 5, 2027.
publishedAt: 2026-12-29
lang: en
---

Version `privasi-v6` of the [Privacy Notice](/en/privasi) takes effect on
January 5, 2027. Until then, `privasi-v5` still applies. The notice does not ask for your
consent, and you do not need to do anything. The notice is written in
Indonesian, and the Indonesian text is the one that governs.

What changes:

- A new section covers API tokens, keys you create so that a CLI, CI, or an AI
  agent can open one workspace. A token is stored as a hash, together with its
  name, scopes, expiry, and the time, IP address, and user agent of its latest
  use. The API never sends secret values to a token. Expired tokens are
  deleted 30 days later.
- A new section covers two-factor authentication, a code from an authenticator
  app when you sign in. Its secret is stored encrypted and its recovery codes
  as hashes, until you turn it off, an admin resets it, or your account is
  deleted. Sakala admins can see whether it is on, and can reset it after
  verifying who you are. Team owners can see whether each member uses it, and
  can require it for the whole team.
- Sakala will record how much each project and workspace uses per day: how
  long containers, jobs, and builds run, memory limits, CPU use, and storage
  size. This is kept for 13 months to plan capacity and prepare billing. Every
  workspace member can see it, and the usage of your workspaces is part of the
  data copy you download. When a project is deleted, its records remain as an
  ID without a name until the workspace is deleted or the retention period
  ends.
- Workspace owners and members can get a notice in the Console when a quota is
  nearly or fully used, and owners also by email. Both can be turned off in
  the notification settings.
- If your account email is an `.ac.id` campus address and you have never used
  campus email verification, Sakala may send you one email inviting you to use
  it. You still start it yourself, and the time it was sent is recorded so
  that the invitation is not sent twice. If you do not want it, write to
  `privacy@sakala.dev`.
- Operational alerts go to a private Telegram group of the people who run
  Sakala. They name the servers and services that have a problem, and can name
  a custom domain whose certificate has a problem, but contain no account data
  or app logs. Telegram joins the list of other parties.
- The Sakala status page and its checks run on GitHub, so GitHub records the
  IP addresses of visitors to that page.
- Addition: servers log some of the outgoing connections from project
  containers that are blocked or go over the connection limits, including the
  destination IP address and port, but never what the connection carries.
  These logs are kept for at most 14 days.
- Addition: the server that runs your app keeps a raw copy of each container's
  log. Lines older than 7 days are cleaned up once a day, but a container that
  is running during the cleanup can keep older lines, which is common when it
  logs little. Only the people who run the servers can reach that copy, and it
  is deleted when the container is replaced or removed, for example when the
  app is redeployed.
- Correction: the audit trail also records your IP address and user agent for
  some of your own actions in the Console: a rollback, deploying a chosen
  commit, a restart, changes to worker processes and schedules, running or
  stopping a schedule by hand, and campus email verification. The notice used
  to say this only about admin actions. Email and password changes are now
  recorded too, without what they were changed to. The audit trail has no
  retention limit yet.
- Addition: the data table now lists project CPU, memory, and restart metrics,
  kept for 24 hours per minute and 30 days per hour. The list of notes the
  Console keeps in your browser is also more complete.

We are also sending this summary to the email of every verified account.
Questions can go to [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
