---
title: Terms of Service version 2 take effect on [EFFECTIVE DATE]
description: The new version covers appeals in the Console and suspending all projects in the workspaces you own at once, and corrects and completes outdated explanations.
# PLACEHOLDER: replace with the announcement date.
publishedAt: 2099-01-01
lang: en
---

Version `syarat-v2` of the [Terms of Service](/en/syarat) takes effect on
[EFFECTIVE DATE], together with version `penggunaan-wajar-v2` of the
[Acceptable Use Policy](/en/penggunaan-wajar). Until then, `syarat-v1` still
applies. From that date, the Console asks for your agreement to both at once.
Until you agree, you cannot create projects or deploy, and auto-deploy is
skipped. In the Console, pages other than Settings open only after you agree. Apps that are already running are not stopped because of this. The
terms are written in Indonesian, and the Indonesian text is the one that
governs.

What changes:

- You can appeal a project suspension from the project's page in the Console.
  Email still works.
- We can suspend all projects in the workspaces you own at once, including team
  workspaces that have other owners too. The terms used to say one by one.
- When a suspension is lifted, Sakala starts your app again if it can. The
  terms used to say that you always had to redeploy.
- Updated facts: custom domains, workers, and schedules are available within
  your workspace's quota. Managed databases, buckets, and Valkey are still a
  limited pilot for workspaces that were given a quota.
- Updated facts: outgoing traffic from containers is now restricted. Apps can
  reach the public internet, but not private networks, SMTP port 25, or ports
  on Sakala's own servers other than 80 and 443, except for the managed
  services you attach.
- Files inside a container are also lost when the project sleeps, restarts, or
  crashes. The terms used to mention only a new deploy.
- Before you agree to a new version, only Settings is open in the Console,
  where you can download a copy of your data and delete your account. The
  terms used to say that you could also still read your data, cancel
  deployments, and delete projects.
- More complete explanations: service addresses, how long logs are kept,
  sleeping projects, backups, who can see your data, and what has to be done
  before an account can be deleted.

We are also sending this summary to the email of every verified account.
Questions can go to [`info@sakala.dev`](mailto:info@sakala.dev).
