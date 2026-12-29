---
title: Acceptable Use Policy version 2 takes effect on [EFFECTIVE DATE]
description: The new version bans proxies for other people's traffic and scanning from Sakala, and adds a report form and appeals in the Console.
# PLACEHOLDER: replace with the announcement date.
publishedAt: 2099-01-01
lang: en
---

Version `penggunaan-wajar-v2` of the
[Acceptable Use Policy](/en/penggunaan-wajar) takes effect on [EFFECTIVE DATE].
Until then, `penggunaan-wajar-v1` still applies. From that date, the Console asks for your agreement again. Until you agree, you
cannot create projects or deploy, and auto-deploy is skipped. In the Console, pages other than Settings open only after you agree. Apps that are already running are not stopped because of this. The policy is written in
Indonesian, and the Indonesian text is the one that governs.

What changes:

- You may not run a proxy, VPN, Tor relay, or public tunnel that carries other
  people's traffic. A reverse proxy in front of your own app is still fine.
- You may not scan ports or addresses from Sakala, even when the target is your
  own system. Do that from your own computer.
- Outgoing connections over the limit are logged. When this version takes
  effect, we do not refuse them yet and do not suspend projects automatically.
  Both can be turned on later, automatic suspension only for clear scanning or
  attacks.
- If your project is suspended, you can appeal from its page in the Console.
  Email still works.
- For repeated or deliberate violations, we can suspend all projects in the
  workspaces you own at once.
- Anyone can report abuse with the form at `sakala.dev/en/report`, without an
  account.

We are also sending this summary to the email of every verified account.
Questions can go to [`info@sakala.dev`](mailto:info@sakala.dev).
