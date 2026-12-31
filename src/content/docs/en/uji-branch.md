---
title: Trying a Branch Before It Goes Live
description: Create a second project from the same repository on another branch, so changes can be tried at their own address before they reach the application your visitors use.
track: panduan
section: Deploy guides
order: 4.6
lang: en
---

# Trying a Branch Before It Goes Live

You can try changes at a separate address before visitors see them. To do that, create a second project from the same repository, on another branch. The application that is already live does not change.

In this guide, the **main project** is the one your visitors use, deployed from the `main` branch. The **test project** is the second one, deployed from the branch you are working on. If your main branch has another name, use that name instead.

> **Status as of 28 December 2026.** Sakala does not create a separate address for each pull request. You create and delete the test project yourself. The steps below were written from the latest Console code. If your screen looks different, tell us through the **Kirim masukan** (send feedback) menu in the Console. The Console is in Indonesian, so its labels are quoted as they appear on screen.

## When this helps

A test project suits changes that need to run on a server or be seen by someone else first, such as a new design to show a teammate, a new framework version, or a database migration.

For a small change you already tried on your laptop, you usually do not need one. If a new version turns out to be broken, you can [go back to an earlier version](/en/docs/rollback-dan-restart).

## What you need

- **A main project that already runs.** If you do not have one, start with [Your First Deploy](/en/docs/deploy-pertama).
- **A branch pushed to GitHub,** for example `cart-feature`.
- **Room for one more project** in the workspace. A test project counts like any other project.
- **Test values** for your application's variables, including a test database if the application uses one.

## Step 1: create the test project

1. On the **Proyek** (projects) page, press **Buat proyek** (create project), then choose the same repository as the main project. Use **Dari GitHub** (from GitHub) if you want later pushes to deploy automatically. Press **Lanjut** (continue).
2. Change **Nama proyek** (project name), for example to `coffee-shop-test`. The project's address is made from this name, and **Domain preview** shows the likely address.
3. Under **Branch**, replace the default choice with the branch you want to try.
4. Turn on **Auto-deploy** if every push to that branch should deploy right away.
5. Open **Pengaturan lanjutan** (advanced settings) and match the main project, for example its Root directory and Release command. The main project's settings, workers, and schedules are not copied.

Keep this page open. You fill in the variables in step 2, before you press **Buat dan deploy** (create and deploy).

## Step 2: fill in test values, then deploy

The test project starts without the main project's variables, database, Valkey, or bucket. Fill in its variables under **Environment variable**, following three rules:

- **Do not use the production database.** Unfinished code can change or delete user data, and a Release command such as `php artisan migrate --force` changes its tables right away. Create a separate database for testing, on Sakala if your workspace has a [database quota](/en/docs/database-terkelola) or at an [external provider](/en/docs/database-eksternal).
- **Do not use production keys.** For payments, email, and other services, use the provider's test-mode keys. If you use **Tempel dari .env** (paste from .env), make sure it does not hold production values.
- **Change variables that hold an address,** such as `APP_URL`, the API address, and the callback address for signing in with GitHub or Google. If `VITE_API_BASE_URL` still points at the production API, the test version changes real data.

Then press **Buat dan deploy**. From there it works like your [first deploy](/en/docs/deploy-pertama#step-5-the-deploy-stage).

If a **Persiapan** (preparation) phase appears after that, check it before pressing **Deploy sekarang** (deploy now). Most variables from the repository's `.env.example` are already filled in there, so make sure none of them holds a production address or value. If Sakala offers a database, choose **Buat database baru untuk proyek ini** (create a new database for this project), **Pakai database yang sudah ada** (use an existing database) if you already made a test database on Sakala, or **Tanpa database** (no database) if you use an external provider.

You can also attach a managed database, Valkey, or bucket later through **Pasang ke proyek** (attach to a project) on its own page, then press **Redeploy** in the test project. One database can be attached to several projects, so do not attach the main project's to the test project.

## Step 3: try it and fix it

Open the test project's address and try your changes. This address is **public**: anyone who knows it can open it, and Sakala does not put a password in front of it. Do not put personal or confidential data there.

If **Auto-deploy** is on, a push to that branch updates the test project. If not, press **Redeploy** on the test project's page. A push to this branch does not deploy the main project, because each project only follows its own branch.

## Step 4: take the change to the live application

1. If your change needs new variables, first add them to the main project with their production values.
2. Wait until the test project's deployment has finished, then merge your branch into `main` on GitHub.
3. If the main project has **Auto-deploy** on, the merge starts a new deployment. If it is off, or no deployment appears in **Riwayat** (history), press **Redeploy** in the main project.

Waiting gets the new live version out sooner, above all in a team workspace, because by default only one deployment is processed at a time. If your merge arrives while that limit is reached, the push waits for its turn and its deployment starts by itself once there is room.

The main project runs its own deployment from `main`, with its own variables and database. So check the live application again once that deployment succeeds.

## Step 5: delete the test project

Open the test project, the **Pengaturan** (settings) tab, then **Zona berbahaya** (danger zone). Press **Hapus proyek** (delete project), type the project's name, then press **Hapus proyek ini** (delete this project). Make sure it is the test project's name, because deleting cannot be undone.

- **What goes away:** the application stops, and the project's variables, deployment history, logs, schedules, and custom domains can no longer be opened. The data is deleted permanently after 30 days, and the project cannot be restored in the meantime. Its `sakala.app` address cannot be used again either.
- **What stays:** the repository and branch on GitHub, and any database, Valkey, and bucket. Those three are only detached from the project and still use your quota, so delete the ones you created just for testing yourself.

The project quota is free again right away. If you have another branch to try, you do not need to delete the test project: change **Branch** in **Pengaturan**, under **Umum** (general), press **Simpan perubahan** (save changes), then **Redeploy**. The address stays the same.

## Limits

- **It uses the workspace's quota.** The default is 3 projects in a personal workspace and 2 in a team workspace. Running containers, simultaneous deployments, and builds per hour are shared with your other projects too. When the container limit is reached, a sleeping main project cannot wake up, so delete the test project once you are done. All the numbers are in [Pilot Limits](/en/docs/batas-pilot).
- **One project, one branch, one `sakala.app` address.** To try two branches at the same time, you need two test projects.
- **It does not follow pull requests.** Opening a pull request does not create a test project, and closing or merging one does not delete it. If its branch is deleted on GitHub, the test project keeps running its last version, but cannot be deployed again from that branch.
- **Auto-deploy only works for repositories from the GitHub App.** A project from **URL GitHub publik** (public GitHub URL) deploys through **Redeploy**.

## Next steps

The rules for build-time and runtime variables are in [Variables and Secrets](/en/docs/variabel-dan-secret). If your change includes a migration, also read [Databases and the Release Command](/en/docs/perintah-rilis).
