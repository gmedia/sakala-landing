---
title: Taking Your Database Out
description: How to take the content of a Sakala managed database out as a dump file, check it, and restore it on your laptop or at another PostgreSQL provider.
track: panduan
section: Deploy guides
order: 3.9
lang: en
---

# Taking Your Database Out

By the end of this guide you have one file, `shop.dump`, that holds your entire [managed database](/en/docs/database-terkelola) and is proven to be complete. You can restore it on your laptop or at another PostgreSQL provider.

A managed database is reachable only from projects running on Sakala. That is why `pg_dump`, PostgreSQL's own export tool, cannot run from your laptop. This guide runs it in a temporary project that you delete afterwards. Your main application needs no changes and keeps running.

> **Status as of 29 December 2026.** We ran the commands that send, download, check, and restore the file on our own computer, with PostgreSQL 18, the same access rules as on Sakala, and a database of about 150 MB. The full path on Sakala itself has not been tried yet.

## When to use it

- You are moving to another provider, or want to delete a database but still need its content.
- You want a backup of your own, besides the [nightly backups](/en/docs/database-terkelola#backups-and-recovery) that only a maintainer can restore.
- You need a copy of the data to track down a problem on your laptop.

The file holds the database as it was when the export started. Data written later is not in it. If you are moving, stop writes in your application first.

## Pick a way

**Way A, send it to S3 storage.** This is the one we recommend. The temporary project sends the file to a private bucket, and you download it from there. No public address hands out your database. The bucket can be a [Sakala managed bucket](/en/docs/bucket-terkelola) or one at another provider.

**Way B, download it directly.** Use this if you have no bucket. The temporary project offers a download address protected by a token. As long as that project exists, anyone holding the token can download the whole database.

Both use the [`database-export`](https://github.com/gmedia/sakala-examples/tree/main/database-export) example in the `gmedia/sakala-examples` repository.

## What you need

- To be an owner or member of the workspace the database is in.
- Room for one more project. A personal workspace has [3 projects](/en/docs/batas-pilot), a team workspace 2.
- Docker on your laptop. Check with `docker version`.
- A terminal on Linux, macOS, or WSL on Windows.
- For way A, a **private** bucket with enough free space.

Create a folder only you can open, and run every command on this page from inside it. Do not create it inside a repository.

```bash
mkdir -m 700 database-copy && cd database-copy
```

## Step 1: create the temporary project

1. In the Console, open **Proyek baru** (new project). Pick the same workspace as the database.
2. Open the **URL GitHub publik** (public GitHub URL) tab, enter `https://github.com/gmedia/sakala-examples`, and press **Lanjut** (continue).
3. Fill in **Nama proyek** (project name), for example `database-copy`.
4. Open **Pengaturan lanjutan** (advanced settings) and set **Root directory** to `database-export`.
5. Continue with your way below, and **do not press Buat dan deploy** (create and deploy), because the database is not attached yet.

**Way A.** Under **Pengaturan lanjutan**, set **Release command** to:

```text
./upload.sh
```

If the bucket is at another provider, also add these under **Environment variable**. For a Sakala bucket, skip this part.

| Variable                | Value                                               |
| ----------------------- | --------------------------------------------------- |
| `AWS_ENDPOINT`          | The provider's S3 address, starting with `https://` |
| `AWS_DEFAULT_REGION`    | The provider's region                               |
| `AWS_BUCKET`            | Bucket name                                         |
| `AWS_ACCESS_KEY_ID`     | Access key ID                                       |
| `AWS_SECRET_ACCESS_KEY` | Secret access key                                   |

**Way B.** Leave **Release command** empty. Create a token in your terminal:

```bash
openssl rand -hex 32
```

Under **Environment variable**, add `EXPORT_TOKEN` with the result. Leave **Simpan sebagai secret** (store as a secret) ticked. Keep the token in a password manager, because you need it again in step 4. With a token under 32 characters, the project refuses to start.

Then press **Buat tanpa deploy** (create without deploying).

## Step 2: attach the database

1. Open **Database** in the sidebar and pick the database you want to take out.
2. Under **Proyek terpasang** (attached projects), press **Pasang ke proyek** (attach to project), pick the temporary project, and press **Pasang database** (attach database). Your main project stays attached.
3. For way A with a Sakala bucket, open **Bucket**, pick the target bucket, and attach it to the temporary project the same way.

## Step 3: deploy

Open the temporary project's page and press **Deploy sekarang** (deploy now).

**Way A.** The upload runs in the release command phase. In **Logs**, wait for lines like these:

```text
[release] Mengambil isi database...
[release] Memeriksa berkas sampai habis...
[release] Mengunggah ke bucket...
[release] Selesai: database-export/database-20261229T031500Z.dump
[release] Ukuran: 57605147 byte
[release] SHA-256: 286928098a5a09a9607670ef3d4ac6c3db2fed8add124d0376fea7f8e9529697
```

They say that it dumps the database, reads the file back in full, uploads it, and is done, followed by the size and checksum. Write down the file name and the SHA-256. If part of the name shows as `[REDACTED]`, look up the full name in the bucket. If the release command fails, no file reaches the bucket. To take the latest content later, press **Redeploy**.

**Way B.** Wait until the deployment succeeds. The project's address shows a single sentence, which is normal.

## Step 4: get the file

**Way A.** Create a file named `bucket.env` in the folder, with these five lines. For a Sakala bucket, the workspace owner can press **Tampilkan secret key** (show secret key) on the bucket page and paste everything under **Untuk .env di laptop** (for .env on your laptop) into that file.

```ini
AWS_ENDPOINT=https://s3.sakala.app
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=BUCKET_NAME
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_ACCESS_KEY
```

Then download with [rclone](https://rclone.org). Replace `FILE_NAME` with the name from the log, without `database-export/`.

```bash
docker run --rm --env-file bucket.env --user "$(id -u):$(id -g)" -v "$PWD:/data" --entrypoint sh rclone/rclone:1 -c '
  rclone copyto --config "" --s3-provider Other --s3-env-auth \
    --s3-endpoint "$AWS_ENDPOINT" --s3-region "$AWS_DEFAULT_REGION" \
    ":s3:$AWS_BUCKET/database-export/FILE_NAME" /data/shop.dump'
```

Compare the result of this command with the SHA-256 in the log:

```bash
docker run --rm -v "$PWD:/data:ro" postgres:18-alpine sha256sum /data/shop.dump
```

**Way B.** Open the project's address in a browser until its sentence appears, so the project is not [asleep](/en/docs/batas-pilot#projects-sleep-after-30-minutes-without-visitors). Then run the first command, paste the token, and press Enter. The token does not show on screen, and it is not kept in your terminal history.

```bash
read -rs TOKEN
```

Copy the address from the temporary project's page in the Console and put it in place of `YOUR-PROJECT-ADDRESS`. Do not guess it from the project name, because Sakala may add a number to it. With a wrong address, your token goes to someone else's project.

```bash
printf 'Authorization: Bearer %s\n' "$TOKEN" |
  curl --fail --proto '=https' -H @- -o shop.dump https://YOUR-PROJECT-ADDRESS/download
unset TOKEN
```

If `curl` shows an error, delete the file and start again. A cut file cannot be resumed.

## Step 5: check all of it

Do not skip this step, whichever way you used. This command reads the whole file without writing to any database:

```bash
docker run --rm -v "$PWD:/data:ro" postgres:18-alpine \
  pg_restore -f /dev/null /data/shop.dump && echo "File is complete"
```

Your file is complete when it prints **File is complete**. The message `could not read from input file: end of file` means the file was cut, so get it again.

Do not use `pg_restore --list` instead. It only reads the table of contents at the start of the file, so it accepts a cut file.

If the data matters, also restore it on your laptop as in [the section below](#restoring-on-your-laptop) and look at the content before you delete anything.

## Step 6: clean up

1. Open the temporary project, the **Pengaturan** (settings) tab, then **Zona berbahaya** (danger zone). Press **Hapus proyek** (delete project), type its name, and press **Hapus proyek ini** (delete this project). Your database and bucket are not deleted. For way B, do this right away, because the download address only closes once the project is deleted.
2. For way A, delete the file from the bucket if you do not want to keep it there. For a Sakala bucket, a copy stays in the backups for up to about 14 days.

   ```bash
   docker run --rm --env-file bucket.env --entrypoint sh rclone/rclone:1 -c '
     rclone deletefile --config "" --s3-provider Other --s3-env-auth \
       --s3-endpoint "$AWS_ENDPOINT" --s3-region "$AWS_DEFAULT_REGION" \
       ":s3:$AWS_BUCKET/database-export/FILE_NAME"'
   ```

3. Delete `bucket.env` from your laptop, because it holds the bucket's key.

## What is in the file and where to keep it

The file holds every table and its content. If your application has users, their personal data is in it, such as names, email addresses, and password hashes. The file is **not encrypted**, so anyone who has it can read everything.

- Keep it on an encrypted disk or in a private bucket, not in a repository, a group chat, or a shared folder.
- Delete it once you no longer need it. Data deleted from your application is still in this file.
- If someone else may have held the file or the token, assume the whole database has been read. Delete the temporary project first, then replace the secrets stored inside your tables and tell the users whose data is affected.

What is **not** in it: the database user and its password, and files your application keeps outside the database, such as in a bucket.

## Restoring on your laptop

Run PostgreSQL in Docker, then restore the file into a new database named `shop`. The `pgvector` image is used because it has every [extension Sakala offers](/en/docs/database-terkelola#extensions).

```bash
docker run -d --name shop-local -e POSTGRES_PASSWORD=local \
  -p 127.0.0.1:5433:5432 -v "$PWD:/data:ro" pgvector/pgvector:pg18
```

Wait a few seconds for PostgreSQL to start, then:

```bash
docker exec shop-local createdb -U postgres shop
docker exec shop-local pg_restore -U postgres -d shop \
  --no-owner --no-acl --exit-on-error /data/shop.dump
docker exec shop-local psql -U postgres -d shop -c '\dt+'
```

The second command prints nothing when it succeeds. The third lists the tables. Applications on your laptop can connect with `postgresql://postgres:local@127.0.0.1:5433/shop`.

Only do this with a dump of your own. Restoring a dump also runs the functions inside it, and here they run as a superuser.

When you are done, `docker rm -f -v shop-local` removes that PostgreSQL and its data.

## Restoring at another provider

1. Create an **empty** database at the other provider. It has to be PostgreSQL 17 or newer, preferably 18.
2. If you use the `vector` extension, turn it on there first, usually in the provider's panel or with `CREATE EXTENSION vector;`. The restore installs the other extensions itself, as long as the provider allows it.
3. Keep the target database's address in a variable. Paste the address after running this, then press Enter:

   ```bash
   read -rs TARGET && export TARGET
   ```

4. Restore:

   ```bash
   docker run --rm -e TARGET -v "$PWD:/data:ro" postgres:18-alpine sh -c '
     pg_restore -l /data/shop.dump | grep -v "COMMENT - EXTENSION" > /tmp/items.list
     pg_restore --no-owner --no-acl --exit-on-error \
       -L /tmp/items.list -d "$TARGET" /data/shop.dump' && echo "Done"
   unset TARGET
   ```

The restore succeeded when it prints **Done**. If it stops halfway, empty the target database before trying again.

- **Roles and ownership.** The user on Sakala has a random name, `p_` followed by letters and digits, that exists nowhere else. `--no-owner` gives every table to the user doing the restore, and `--no-acl` skips the old privileges.
- **Extensions.** `permission denied to create extension` means that extension has to be turned on through the provider first. The `COMMENT - EXTENSION` filter is needed because an ordinary user may not change the description of an extension an admin owns, and the restore would stop there.
- **Versions.** `pg_restore` 16 and older reject this file with `unsupported version`. The command above always uses version 18. If the target server itself is 16 or older, the restore stops with `unrecognized configuration parameter "transaction_timeout"`.

Finally, compare the number of rows in a few tables with your old application, then point your application's `DATABASE_URL` at the new database.

## What this cannot do

**A database that is Terkunci (locked).** Its user cannot log in, so `pg_dump` is refused too (`is not permitted to log in`). Do not delete that database. [Ask a Sakala admin to raise the quota](/en/docs/database-terkelola#asking-for-a-database-quota), then take the content out once it is unlocked.

**A very large database.** Way A has to finish within 10 minutes, or the deployment fails with `release_command_timeout`. With way B, a download that takes longer than 30 minutes can be cut because the project goes to sleep. The container's file space and memory are limited too, including for a single row that holds a file of tens of megabytes. If yours is that large, ask first in [GitHub Discussions, Q&A category](https://github.com/gmedia/sakala/discussions/categories/q-a), without posting a password or your data.

## When it fails

| Message                                                | What to do                                                                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `database belum dipasang` or `bucket belum diatur`     | The database or bucket is not attached. Repeat [step 2](#step-2-attach-the-database), then press **Redeploy**               |
| `too many connections`                                 | All five database connections are in use. Try again when your application is quiet                                          |
| `canceling statement due to lock timeout`              | A table is being changed, for example by a migration. Try again when it is done                                             |
| `query would be affected by row-level security policy` | Run `ALTER TABLE table_name NO FORCE ROW LEVEL SECURITY` in a migration, take the content out, then turn it back on         |
| `403` or `AccessDenied` during the upload              | The access key is wrong or may not write to that bucket                                                                     |
| `connection refused` during the upload                 | The S3 address is wrong, or uses a port that cannot be reached from Sakala. Use an `https://` address without a port number |
| `curl` with status `401`                               | Wrong token. Paste it again without spaces                                                                                  |
| `curl` with status `409`                               | Another download is still running. Wait until it finishes                                                                   |
| `curl` with status `502`                               | `pg_dump` failed. Set **Release command** to `./dump.sh > /dev/null`, press **Redeploy**, and read the reason in **Logs**   |
| `curl` with status `503`                               | The project is asleep. Open its address in a browser, then try again                                                        |

Never write a release command that prints the output of `pg_dump` to the screen. A release command's output goes to the deployment log, so your database would be stored there.

## Next steps

For a database outside Sakala, continue with [Connecting an External Database](/en/docs/database-eksternal). If you no longer need the database on Sakala, [Managed Databases](/en/docs/database-terkelola#detaching-and-deleting) explains how to delete it.
