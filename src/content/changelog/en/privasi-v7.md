---
title: Privacy Notice version 7 takes effect on [EFFECTIVE DATE]
description: A new version of the Privacy Notice covers abuse reports, appeals, counts of outgoing connections, possible automatic suspension, and campus verification at registration.
# PLACEHOLDER: replace with the announcement date.
publishedAt: 2099-01-01
lang: en
---

Version `privasi-v7` of the [Privacy Notice](/en/privasi) takes effect on
[EFFECTIVE DATE]. Until then, `privasi-v6` still applies. The notice does not
ask for your consent. The Acceptable Use Policy and the Terms of Service, which
change on the same date, do, and their changes are in their own entries. The
notice is written in Indonesian, and the Indonesian text is the one that
governs.

What changes:

- A new section covers abuse reports. The form at `sakala.dev/en/report` keeps
  the reported address, the text of the report, and the reporter's name and
  email if given. Only Sakala admins can open a report, and it is deleted 12
  months after it is closed. The reporter's IP address is not stored with the
  report.
- Reporters who give an email address get a receipt with the number and
  category of the report. Their identity is not given to the people of the
  reported project, unless the law requires it.
- The form uses Cloudflare Turnstile to check that the sender is not a bot, so
  Cloudflare processes the IP address and technical browser data of its
  visitors. What you typed is also kept in the browser tab for a short time
  when you send it.
- If your project is suspended and you appeal, Sakala keeps the appeal, who
  sent it, and the answer until 12 months after the decision. Workspace owners
  and members can see it, and the appeals you sent are part of the data copy
  you download.
- Sakala will record how many outgoing connections each project makes per
  minute, without their destination addresses, and keep this for 14 days. It
  will also check for containers that use nearly all of their CPU limit for a
  long time. Findings go to the admins' queue.
- Automatic suspension is not on when this version takes effect. We can turn
  it on later for clear patterns such as scanning. A decision like that can be
  wrong, so you are told about it and have the right to ask for a person to
  review it with an appeal.
- Alerts in Telegram can contain a report's number, category, and source, and
  the project's slug, but not the text of the report or the reporter's
  identity.
- Reports about your project are not part of your data copy, because they
  could reveal who sent them. Reports, findings, and appeal records remain
  after your project or account is deleted, until their retention period ends.
  The answer to an accepted appeal also stays in the audit trail.
- If you register with an email address and password and use an `.ac.id` campus
  address, the button that verifies your account email also turns on campus
  verification, without a code. The verification page and email say so, and you
  can release it at any time in Settings, on the Kampus tab. Accounts that sign
  in with GitHub or Google, and accounts whose email was already verified, still
  use a code.

We are also sending this summary to the email of every verified account.
Questions can go to [`privacy@sakala.dev`](mailto:privacy@sakala.dev).
