---
title: Logs and Uptime
description: Search your application's runtime logs up to 7 days back, and get told when your application stops answering.
track: panduan
section: Deploy guides
order: 4.9
lang: en
---

# Logs and Uptime

Runtime logs are everything your application writes to stdout and stderr while it runs, after the deploy has finished. In the **Log** tab you can search them across every deployment of a project, up to 7 days back. The uptime check opens your application's home page every minute and tells you through the bell and by email when the application stops answering.

> **Active on `sakala.dev` since 29 December 2026.** The data both features store is described in the [Privacy Notice](/en/privasi). If your project was last deployed before that date, [redeploy it once](#redeploy-projects-from-before-29-december-2026). On a Sakala you run yourself (self-host), both stay off until its operator turns them on.

## Searching runtime logs

1. Open the project, then the **Log** tab, next to **Metrik** (metrics).
2. Type text into **Cari di log runtime** (search runtime logs), for example `ECONNREFUSED`, then press **Cari** (search). Leave the field empty to see every line.
3. Choose a **Rentang** (range): **1 jam** (1 hour), **24 jam** (24 hours, the default), or **7 hari** (7 days).
4. If needed, narrow it down with **Stream** and **Proses** (process).

| Filter  | Options                                                        | Notes                                                                                                                     |
| ------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Rentang | 1 hour, 24 hours, 7 days                                       | Counted back from now.                                                                                                    |
| Stream  | **Semua stream** (all streams), `stdout`, `stderr`, `system`   | Errors are usually on `stderr`. `system` holds notes from Sakala, such as the [daily limit](#a-4-mb-daily-limit) notice.  |
| Proses  | **Semua proses** (all processes), `web`, or each worker's name | Only shown when your project has [workers](/en/docs/worker-dan-jadwal). `web` is the main process that receives visitors. |

The search ignores the difference between upper and lower case, and the text is matched as typed, including characters such as `%` and `_`. The text can be up to 200 characters long.

The newest lines come first, grouped by day. The time on each line opens that line in the log of the deployment it came from, so you can read the lines around it. **Muat lebih lama** (load older) adds older lines in the same range, up to 2,000 lines. If that is not enough, narrow the search.

The search text and filters are kept in the page address, so you can share the link with other members of the workspace.

If a search takes too long, for example a very common word over 7 days, the Console shows **Pencarian terlalu luas** (search too broad) with a button that narrows the range. Each account can search 30 times per minute.

## How long logs are kept

Each runtime log line is kept for 7 days from when it was written, then deleted by a cleanup that runs once a day. This is the same for a deployment that is still serving and for one that has been replaced, so an application that runs for weeks still has the last 7 days of logs.

Build and [release command](/en/docs/perintah-rilis) logs keep the earlier rule: they are kept until 7 days after their deployment finished.

Logs are not backed up. If the Sakala servers are restored from a backup, the logs from before do not come back.

## A 4 MB daily limit

Each project may store 4 MB of runtime logs per day, for the web process and all its workers together. Each line counts together with the `[runtime] ` prefix Sakala adds, so for lines 160 characters long the limit holds about 24,000 lines. The day is counted in UTC, so the limit starts fresh every day at 07.00 WIB (00.00 UTC).

When the limit is reached:

- further lines are not stored until 07.00 WIB, and cannot be recovered;
- Sakala writes one line on the `system` stream: "[sakala] Log runtime proyek ini mencapai batas 4 MB hari ini. Baris berikutnya tidak disimpan sampai 07.00 WIB." (this project's runtime logs reached today's 4 MB limit; further lines are not stored until 07.00 WIB);
- your application keeps running as usual; only its logs are not stored.

The **Log** tab shows a notice once today's use reaches 80% of the limit, and when the limit is reached it says how many lines were not stored.

Build and release command logs do not count toward this limit.

If your logs fill up often, have your application write less. For example, turn off `debug` level logging in production, or do not log every successful request.

### Redeploy projects from before 29 December 2026

Runtime log search was switched on at `sakala.dev` on 29 December 2026 at 08.00 WIB (01.00 UTC). Containers deployed before that still follow the earlier rule: their runtime logs share a 10 MB limit with that deployment's build log, and stop being sent once it is used up. Press **Redeploy** once for each project you have not deployed again since then. A redeploy usually [skips the build](/en/docs/variabel-dan-secret#redeploy-without-a-build), so it is quick. A restart alone is not enough, because the containers keep the old deployment's settings.

## Who can search

Every member of the workspace that owns the project can search its runtime logs: owners, members, and viewers. Sakala admins can also read the logs of every project to handle incidents or abuse.

Do not print secrets to the log. Secret filtering in logs is not perfect, and anything that slips through can be read by everyone above for 7 days.

## The uptime check

While your application runs, Sakala requests `GET /` from it every 60 seconds. The request is sent from inside the server that runs your application, not over the internet, with the User-Agent `sakala-uptime`. An answer with a status below 500 counts as answering, including `404`, `401`, or a redirect. This is the same rule as the check during a deploy.

A check counts as failed when:

| Reason                                                    | Meaning                                                |
| --------------------------------------------------------- | ------------------------------------------------------ |
| An error, for example **Error 503**                       | The application answered with a status of 500 or above |
| **Tidak menerima koneksi** (refuses connections)          | Nothing is listening on the application's port         |
| **Tidak menjawab dalam 5 detik** (no answer in 5 seconds) | The connection was accepted, but no answer came        |
| **Container tidak ditemukan** (container not found)       | The application's container does not exist             |

If your project has several replicas, the application counts as answering as long as one replica answers.

Not checked:

- projects that are asleep, stopped, being deployed, or suspended;
- workers, because a worker has no address;
- static sites served directly as files, without a container. Their **Log** tab is empty too, because no process writes logs;
- pages other than the home page. The address checked is always `/` and cannot be changed yet;
- containers that started less than 30 seconds ago, so the application has time to get ready.

The check does not count as a visit, so your project can still [sleep](/en/docs/batas-pilot#projects-sleep-after-30-minutes-without-visitors) when nobody visits, and a sleeping project is not woken up.

The results are in the **Metrik** tab, on the **Uptime** card: the current status (**Menjawab** for answering, **Tidak menjawab** for not answering, **Menunggu pemeriksaan** for waiting for a check, or **Tidak dipantau** for not monitored, with the reason), when it was last checked, the total downtime, and the outages of the last 7 days. While your application keeps answering, the time of the last check is updated at most every 5 minutes, although the checks still run every 60 seconds. Every member of the workspace can see this card.

### When you hear about it

- **Not answering:** after 3 failed checks in a row, about 3 minutes after your application stops answering. The email says since when and why, and links to the runtime logs around that time.
- **Answering again:** after 2 successful checks in a row. This email is sent only if the "not answering" email for the same outage was sent. If the checks stop for more than 5 minutes, for example because you stopped the project, the outage is closed without this notice.
- **Combined:** for each recipient and project, an email of the same kind is sent at most once every 30 minutes. Other outages within that window are not emailed separately, but they are counted and mentioned in the next email. The bell still gets every notice.
- **When your application crashes:** while Sakala records that your application stopped by itself (crashed), its check results do not count, so the only email is the one saying it stopped by itself. You can still get both emails for one chain of events: if your application stops answering first and then dies, the "not answering" email comes first, and if it runs again after a crash but still does not answer, the "not answering" email follows, because the problem is a different one.

If half or more of the applications on one server fail in the same round of checks, with at least 4 applications checked, Sakala treats it as a problem on Sakala's side, not in your application, and sends nothing.

Emails go to the workspace owners and to the person who deployed the running version, as long as that person can still deploy the project. Email addresses that are not verified are skipped. Bell notices go to owners and members. Viewers get neither.

### Turning the emails off

Open **Pengaturan** (settings), the **Notifikasi** (notifications) section, then turn off the email switch on the **Aplikasi tidak menjawab** (application not answering) row. Bell notices keep coming unless you turn them off too. Every uptime email also has an unsubscribe link at the bottom that turns off this kind of email with one click.

This setting applies to your own account, across all projects.

### Check requests in your logs

If your application logs every request, the uptime check's requests are logged too, roughly one line per minute. Lines that contain `sakala-uptime` are hidden from searches in the **Log** tab, so they do not crowd out other lines. As a result, a line that happens to contain the text `sakala-uptime` does not show up either. Those lines are still visible in the deployment log in the **Riwayat** tab, and they still count toward the 4 MB daily limit.

If your application keeps its own visitor statistics, filter out the User-Agent `sakala-uptime` so the checks are not counted as visitors.

## Next steps

If the logs show that your application stopped because of a bug in the code, fix it and deploy again, or [go back to an earlier version](/en/docs/rollback-dan-restart) while you fix it. If a new deployment failed before it ever served, read [When a deploy fails](/en/docs/deploy-gagal).
