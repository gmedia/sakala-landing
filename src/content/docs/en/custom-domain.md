---
title: Custom Domains
description: Use a domain you own, such as www.contoh.com, for a project on Sakala, with a TXT and a CNAME record at your DNS provider and automatic HTTPS certificates.
track: panduan
section: Deploy guides
order: 4.3
lang: en
---

# Custom Domains

A custom domain is an extra address for your project, such as `www.contoh.com`. The default address `<slug>.sakala.app` keeps working. You add the domain in the Console, create two records at your DNS provider, and Sakala checks them and issues an HTTPS certificate on its own.

> **Available on `sakala.dev` since 14 December 2026.** Every workspace has a default quota of 1 custom domain. A Sakala admin can give a workspace a different quota through its limit profile, including 0. If the **Domain** section does not appear in the project settings, the Sakala installation you use has not turned this feature on.

What you need: a registered domain in your name or your organisation's, and access to change its DNS records at the DNS provider. The DNS provider is where the domain's records are managed, usually the registrar you bought it from, or Cloudflare if its name servers point there.

## Adding a domain

1. Open the project, the **Pengaturan** (settings) tab, then **Domain**.
2. Fill in **Nama domain** (domain name), for example `www.contoh.com`, then press **Tambah domain** (add domain). Pasting a full URL is fine; the Console drops `https://` and the path.
3. The domain appears with the status **Menunggu DNS** (waiting for DNS) and two records under **Pasang di DNS provider** (set at your DNS provider). Each record has a copy button.

Only workspace owners and members can add, check, and delete domains. Viewers can only look.

## Creating the DNS records

Create both records at your DNS provider, exactly as the Console shows them:

| Step | Type    | Name                     | Value                   | Purpose                    |
| ---- | ------- | ------------------------ | ----------------------- | -------------------------- |
| 1    | `TXT`   | `_sakala.www.contoh.com` | `sakala-verify=<token>` | Proves the domain is yours |
| 2    | `CNAME` | `www.contoh.com`         | `edge.sakala.app`       | Sends visitors to Sakala   |

The token is random and belongs to the domain you just added. If you delete the domain and add it again, it gets a new token, so the old TXT value has to be replaced.

Most DNS providers want names relative to the domain. The Console already shows them that way, for example `_sakala.www` and `www` for `www.contoh.com`. If your provider asks for the full name, add your domain after it.

On Cloudflare, set the CNAME record to **DNS only** (grey cloud). With the Cloudflare proxy on (orange cloud), Sakala's check sees Cloudflare's addresses instead of Sakala's, and the domain cannot become active.

Sakala never asks for an `A` or `AAAA` record with an IP address. For a subdomain, an `A` record is refused even when its address is right, because such a domain breaks when the address of Sakala's server changes. The name `edge.sakala.app` stays the same when servers move or are added.

### Examples at DomaiNesia and Hostinger

The steps below are summarised from each provider's help pages as of December 2026, using `www.contoh.com` as the example. For other names, copy the name and value from the Console. Menu names in the panels can change; if yours differ, look for the place to manage your domain's DNS records.

These steps only apply when your domain uses that provider's default nameservers. If the nameservers have moved, for example to Cloudflare, create the records wherever those nameservers are managed.

**DomaiNesia** (MyDomaiNesia panel):

1. Open **My Domains**, choose your domain, then choose **DNS Management** from the **Manage** menu.
2. Under **Add a new DNS record**, set **Host Name** to `_sakala.www`, **Type** to `TXT`, and the value to `sakala-verify=<token>` from the Console, then click **Save Changes**.
3. Add the second record with **Host Name** `www`, **Type** `CNAME`, and value `edge.sakala.app`, then click **Save Changes**.

The value field may be called **Value** or **Address**. DomaiNesia's guides ask for a dot at the end of a CNAME target, so enter `edge.sakala.app.`.

**Hostinger, including Niagahoster domains** (hPanel):

The Niagahoster site now redirects to Hostinger, so these steps follow Hostinger's hPanel guides, whose Indonesian labels are shown here. If your domain is still managed in another panel, use the general steps below.

1. Open **Domain**, choose your domain from **Domain saya** (my domains), then click **DNS/Nameserver** in the sidebar.
2. In the new record form, choose type `TXT`, set the name to `_sakala.www` and the value to `sakala-verify=<token>`, then click **Tambah Record** (add record).
3. Repeat with type `CNAME`, name `www`, and target `edge.sakala.app`, then click **Tambah Record**.

Leave your domain out of the name field, because hPanel adds it for you. The TTL can stay at its default.

**Other providers:** open your domain's DNS management, add the `TXT` and `CNAME` records with the name and value from the Console, then save. The menu names differ from provider to provider.

## Waiting for it to go live

Sakala checks a domain in **Menunggu DNS** every minute for the first 30 minutes, then every 15 minutes. You can also press **Periksa sekarang** (check now) at any time, at most 6 times a minute for one domain.

Each check looks at three things: **TXT kepemilikan** (ownership TXT), **CNAME ke Sakala** (CNAME to Sakala), and **CAA sertifikat** (certificate CAA). The result shows per line as **Lolos** (passed) or **Perbaiki** (fix), and each failing line names the record to change. DNS changes can take from a few minutes to a few hours to show, depending on the provider and the TTL of the old record.

Once all three pass together, the status becomes **Aktif** (active) and you get a notification in the Console. Sakala then requests an HTTPS certificate from Let's Encrypt for the domain. This usually takes only a moment; if the browser still shows a certificate warning right after the domain goes live, wait a few minutes and open it again. `http://` is redirected to `https://`.

If a domain has not passed within 72 hours of being added, its status becomes **Gagal** (failed) and Sakala stops checking it on its own. Time when Sakala cannot query its DNS does not count toward those 72 hours. Fix the records, then press **Periksa sekarang**.

## Checking the result

Open `https://www.contoh.com` in a browser. Your app receives the `Host` header with your domain, not the `sakala.app` address, so URLs and redirects your app builds use that domain. A sleeping project also wakes up through your domain, the same as through the default address.

Some frameworks refuse a request for a domain that is not on their host list. The Console shows a hint under the domain list, **Aplikasimu menolak domain baru?** (your app refuses the new domain?):

- Vite (`vite preview`): add the domain to `preview.allowedHosts`.
- Vite (dev server): add the domain to `server.allowedHosts`.
- Django: add the domain to `ALLOWED_HOSTS`.
- Rails: if `config.hosts` is set, add the domain to it.

After changing that setting, deploy the project again. See also [`runtime_app_host_blocked`](/en/docs/deploy-gagal#runtime_app_host_blocked).

Laravel does not refuse a new domain. If links built outside a request, such as in emails sent from a queue, should use the new domain, set `APP_URL` to it.

## A root domain without www

The root domain, or apex, is the domain without a prefix, such as `contoh.com`. The DNS standard does not allow a plain CNAME at the apex, so for an apex the Console shows the second record as `ALIAS`. There are three cases, depending on your DNS provider:

- **Cloudflare:** create a CNAME named `@` pointing to `edge.sakala.app`. Cloudflare flattens it into IP addresses automatically (CNAME flattening).
- **Other providers with an `ALIAS` or `ANAME` record:** use that record, pointing to `edge.sakala.app`.
- **Providers with neither:** add `www.contoh.com` on Sakala, then redirect `contoh.com` to `www.contoh.com` with the provider's redirect or forwarding feature. Check the provider's documentation on whether that redirect also serves `https://`.

Do not fill the apex `A` record with an IP address you looked up from `edge.sakala.app`. Sakala cannot tell it apart from CNAME flattening, so the domain still goes live with the note **Terdeteksi lewat alamat IP** (detected by IP address), but it breaks as soon as the address of Sakala's server changes.

## HTTPS, HSTS, and cookies

Certificates are issued and renewed automatically by Let's Encrypt while the domain is active. Your domain name is sent to Let's Encrypt and, like every public HTTPS certificate, recorded permanently in Certificate Transparency logs that anyone can read. The details are in the [Privacy Notice](/en/privasi). If your domain has a `CAA` record, it must allow `letsencrypt.org`.

Sakala does not add an HSTS header on custom domains. HSTS is a header that makes browsers always use HTTPS for a domain. If your app sends HSTS itself, the header is passed through as it is. Be careful with `includeSubDomains` or preload on the root domain: both also bind every other subdomain you own, including ones that do not run on Sakala, and preload is hard to undo.

Sakala removes the `Domain` attribute from every cookie your app sends, the same as on `sakala.app` addresses. As a result, a cookie is only sent back to the exact same name: a cookie from `www.contoh.com` is not sent to `contoh.com` or `api.contoh.com`. Sharing a login across subdomains through a cookie is not supported yet.

## When the DNS records change

An active domain is checked again every 6 hours. If its TXT or CNAME is removed or points elsewhere, the domain is not turned off right away. Only checks that get an answer count; a check that fails because DNS could not be queried does not move the schedule below:

| Since the first failing check | What happens                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Right away                    | Status **DNS bermasalah** (DNS problem), with the time the domain will be disabled. The site keeps serving.  |
| 24 hours                      | A notification and an email that the domain will be disabled.                                                |
| 72 hours                      | Status **Nonaktif** (disabled), the domain stops serving, a notification and an email.                       |
| Up to 30 days after disabling | Sakala checks it once a day. As soon as DNS is right again, the domain comes back on its own, with an email. |

One passing check clears the clock. After 30 days, automatic checks stop, but **Periksa sekarang** still works. Sakala never deletes your domain on its own. So keep both records in place for as long as the domain is in use.

Emails go to the workspace owners and the person who added the domain, if email for **Masalah proyek** (project issues) is on in their notification settings. Console notifications reach workspace owners and members.

## If you depend on search engines

Use a custom domain for a site whose visitors come from Google or another search engine, such as a shop, a blog, or a business profile. The address is yours: if the site ever moves to other hosting, existing links and search results still lead to the same address. A `sakala.app` address may be indexed, but you cannot take it with you.

A custom domain does not guarantee that your site appears in search results or ranks higher. That is entirely up to the search engine.

Once the domain is active, your site opens at two addresses with the same content. Tell search engines which one is the main one with [`rel="canonical"`](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) in the `<head>` of every page, set to that page's full address on your domain:

```html
<link rel="canonical" href="https://www.contoh.com/tentang" />
```

### Hiding a site

If your site is not ready to be found, open **Pengaturan** (settings), **Umum** (general), turn on **Sembunyikan dari mesin pencari** (hide from search engines), then press **Simpan perubahan** (save changes). Sakala then sends `X-Robots-Tag: noindex` on the `sakala.app` address and every custom domain of the project, without a new deployment. Projects in a class workspace are hidden from the start, and the participant can turn this off. If the option is missing, the server running your project does not support it yet.

- Search engines only notice when they visit your site again, which can take months.
- Do not block the same pages in `robots.txt`. A blocked search engine never reads this request.
- This is not protection. Anyone who knows the address can still open your site.

## Deleting a domain

Press **Hapus** (delete) on the domain, then **Hapus domain**. The domain stops serving within about 10 seconds, and the default address keeps working. Afterwards, remove both records at your DNS provider too.

Deleting a project deletes all its domains, and restoring the project does not restore them. To move a domain to another project, delete it from the old project first, then add it to the new one and create the TXT record with its new token.

## Troubleshooting

| What the Console shows                                 | What it means and what to do                                                                                                                                                                                                                                |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Record TXT belum ditemukan (TXT record not found)      | `_sakala.<domain>` TXT does not exist or is not visible yet. Check its name, then wait a few minutes.                                                                                                                                                       |
| Record TXT ada, tetapi nilainya bukan token domain ini | The TXT value comes from an older claim. Copy the value from the Console again.                                                                                                                                                                             |
| Subdomain memakai record A atau AAAA                   | Remove that `A` or `AAAA` record, then create a CNAME to `edge.sakala.app`.                                                                                                                                                                                 |
| Belum mengarah ke Sakala (not pointing to Sakala yet)  | The CNAME is missing, points elsewhere, or the Cloudflare proxy is on. Fix the CNAME, and choose DNS only on Cloudflare.                                                                                                                                    |
| Masih punya alamat lain (still has other addresses)    | The apex already points to Sakala, but another `A` or `AAAA` record remains, for example from old hosting. Remove that record.                                                                                                                              |
| Belum punya record yang mengarah ke mana pun           | There is no CNAME, `ALIAS`, or address at all for that name.                                                                                                                                                                                                |
| Record CAA tidak mengizinkan Let's Encrypt             | Add a `CAA` record with the value `0 issue "letsencrypt.org"`, or remove the restricting CAA record.                                                                                                                                                        |
| Server DNS tidak menjawab (DNS server not answering)   | The domain's name server or Sakala's resolver timed out or failed. This is usually temporary, is checked again automatically, and does not count toward **Gagal** or **Nonaktif**. If it keeps happening, check the name server settings at your registrar. |
| Sudah aktif di proyek lain (already active elsewhere)  | A domain can be active on one project only. Delete it from that other project first.                                                                                                                                                                        |
| **Menunggu server** (waiting for server)               | DNS is right, but the server running your project does not support custom domains yet, so visitors still see a 404. No DNS change is needed; tell a Sakala admin if the status does not change.                                                             |
| **Dipakai proyek lain** (used by another project)      | This domain was disabled on your project, then another project verified it with its own TXT. It cannot come back here; delete it from the list.                                                                                                             |
| **Dinonaktifkan admin** (disabled by an admin)         | A Sakala admin disabled this domain, with a reason shown in the Console and sent to the owners. It does not come back on its own until an admin re-enables it.                                                                                              |
| Kuota custom domain habis (quota used up)              | Waiting, failed, and disabled domains count too. Delete the ones you do not use.                                                                                                                                                                            |
| Workspace ini belum punya kuota custom domain          | Your workspace's limit profile gives a quota of 0. Ask a Sakala admin.                                                                                                                                                                                      |

Wildcards such as `*.contoh.com`, IP addresses, and domains under `sakala.app` or `sakala.dev` cannot be added. Public suffixes such as `my.id` or `ac.id` cannot either; use the domain you registered under them, such as `nama.my.id`.
