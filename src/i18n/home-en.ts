/**
 * Homepage v5 copy in English, written natively from the same decisions as
 * the Indonesian version (`home-id.ts`), not translated line by line. See
 * `docs/landing/HOME_V5_AMENDMENT.md`; the shape lives in `home.ts`.
 *
 * The Console is only available in Indonesian, so the screenshots on this
 * page are Indonesian too. Their captions and alt text say so, and quote an
 * on-screen label with its meaning where the reader needs it, the same way
 * the English docs do. The animated cards are HTML illustrations, so their
 * stage names are in English, glossed the same way as `/en/docs/deploy-pertama`.
 */
import type { HomeCopy } from "./home";

export const homeEn: HomeCopy = {
  hero: {
    kicker: "Open-source deployment platform",
    title: "From your laptop to a link anyone can open.",
    sub: "Connect a GitHub repository. Sakala builds and runs it, then gives it a public address on *.sakala.app.",
    ctaPrimary: "Sign up and deploy",
    ctaSecondary: "See how it works",
    pilot: "Open pilot, with usage limits.",
    pilotLink: "See the limits",
    shotAlt:
      "Screenshot of the Sakala Console, whose interface is in Indonesian, on the Ringkasan (overview) tab of the katalog-buku project: status Live, the address katalog-buku.staging.sakala.app, repository gmedia/sakala-examples on branch main and port 3000, a Redeploy button, and a diagram of the visitor path from the address through Sakala Edge and a node to the Live application with one replica.",
    shotCaption:
      "The project overview in the Console, which is in Indonesian for now. Taken from our test environment, hence the staging address.",
    /* Stages, timings, and log lines come from one real deployment in the
       test environment (the screenshot in the three steps); only the
       address is sample data. The animation replays it faster, and the
       caption says so. */
    run: {
      label: "Example of one deployment, from repository to address",
      repo: "gmedia/sakala-examples",
      branch: "main",
      stages: [
        { name: "Copying repository", took: "3 sec" },
        { name: "Analyzing project", took: "12 sec" },
        { name: "Building project", took: "38 sec" },
        { name: "Deploying project", took: "7 sec" },
        { name: "Checking the app", took: "4 sec" },
        { name: "Setting up routing", took: "9 sec" },
      ],
      statePending: "waiting",
      stateRunning: "running",
      stateDone: "succeeded",
      logLabel: "Log",
      logs: [
        "[railpack-build] #25 DONE 2.3s",
        "[runtime] > node src/server.js",
        "[runtime] Listening on port 3000",
        "Deployment succeeded.",
      ],
      live: "Live",
      url: "katalog-buku.sakala.app",
      total: "Done in 1 min 13 sec",
      caption:
        "The stages of one deployment in our test environment, replayed faster. The address is sample data.",
      pause: "Pause",
      resume: "Resume",
      replay: "Replay",
    },
  },

  steps: {
    title: "Three steps to a public address",
    items: [
      {
        title: "Connect a repository.",
        text: "Paste a GitHub repository URL, or pick a private one through the GitHub App.",
      },
      {
        title: "Review what Sakala found.",
        text: "Sakala uses your Dockerfile, or Railpack if there isn't one. Adjust the settings before the build if needed.",
      },
      {
        title: "Open the address.",
        text: "Every stage is recorded with its log. Once the app is healthy, the address is ready to share.",
      },
    ],
    guide: "First deploy guide",
    shotAlt:
      "Screenshot of Deployment #1 in the Console, in Indonesian: a banner saying the deployment succeeded in 1 minute 13 seconds. On the left, seven stages that all succeeded: queued, copying the repository, analyzing the project, building, deploying, checking the app, and setting up routing. On the right, a log panel that ends with Listening on port 3000 and Deployment succeeded.",
    shotCaption:
      "One deployment in the Console: stages on the left, log on the right.",
  },

  project: {
    title: "One project, every part",
    lead: "Web, workers, and schedules run in one project. Databases and buckets come next, through a limited pilot.",
    diagramLabel: "Diagram of the katalog-buku project",
    groups: {
      address: "Address",
      processes: "Processes",
      data: "Data",
    },
    address: "katalog-buku.sakala.app",
    nodes: [
      {
        key: "web",
        name: "Web",
        detail: "serves the address",
        status: "available",
        statusLabel: "Live",
      },
      {
        key: "worker",
        name: "Worker",
        detail: "reminder queue",
        status: "available",
        statusLabel: "running",
      },
      {
        key: "schedule",
        name: "Schedule",
        detail: "laporan-harian, 02:00 WIB",
        status: "available",
        statusLabel: "active",
      },
      {
        key: "database",
        name: "PostgreSQL",
        detail: "managed database",
        status: "testing",
        statusLabel: "limited pilot",
      },
      {
        key: "bucket",
        name: "S3 bucket",
        detail: "file storage",
        status: "building",
        statusLabel: "pilot from 7 Dec",
      },
    ],
    diagramCaption:
      "Sample data. Database and bucket quota only goes to workspaces in the pilot.",
    shotAlt:
      "Screenshot of the laporan-harian (daily report) schedule in the Console, in Indonesian: status active, runs at 02:00 WIB, next run Tuesday 1 December 2026 at 02:00 WIB, a 60-second limit, and buttons to run it now, change the schedule, and pause it. Below is the run history with one successful manual run that took 4 seconds and exited with code 0.",
    shotCaption: "A schedule in the Console, with its run history.",
    alsoTitle: "Also in every project",
    also: [
      { icon: "moon", label: "Sleeps when idle, wakes when opened" },
      { icon: "undo", label: "Rollback and Restart" },
      { icon: "chart", label: "Basic metrics" },
      { icon: "key", label: "Variables and secrets" },
      { icon: "terminal", label: "Release command" },
      { icon: "folders", label: "Monorepos" },
      { icon: "users", label: "Team workspaces" },
      { icon: "layers", label: "Replicas through limit profiles" },
    ],
    more: "See every capability and its status",
  },

  failure: {
    title: "If it fails, you see where and why.",
    lead: "The Console points to the stage that stopped, explains the cause, and keeps the log in the same place.",
    guide: "Reading a failed deployment",
    /* Same English stage names as the replay in the hero, so the two cards
       on this page use one set of terms. */
    card: {
      bannerTitle: "Deployment failed",
      bannerSub:
        "Stopped at Checking the app. The explanation and log are below.",
      stages: [
        { name: "Copying repository", time: "08:41:02", state: "done" },
        { name: "Analyzing project", time: "08:41:05", state: "done" },
        { name: "Building project", time: "08:41:17", state: "done" },
        { name: "Deploying project", time: "08:41:42", state: "done" },
        { name: "Checking the app", time: "08:42:12", state: "failed" },
      ],
      stateDone: "succeeded",
      stateFailed: "failed",
      explainLabel: "What happened",
      explainTitle:
        "The app is running, but it listens on port 5173, not the expected 3000.",
      checkLabel: "Check",
      checks: [
        "the PORT variable and bind address",
        "the port exposed in your Dockerfile",
        "the runtime log below",
      ],
      logLabel: "Log",
      logs: [
        {
          t: "08:41:45",
          m: "app: listening on http://localhost:5173",
          error: false,
        },
        {
          t: "08:42:12",
          m: "Health check failed: no response on port 3000 after 30s",
          error: true,
        },
      ],
      note: "Illustration with sample data.",
    },
  },

  open: {
    title: "The code is open. The limits are written down.",
    facts: [
      {
        icon: "scale",
        label: "License",
        value: "Apache 2.0",
        href: "/open-source",
      },
      {
        icon: "code",
        label: "Code",
        value: "Open on GitHub",
        href: "github",
      },
      {
        icon: "handshake",
        label: "Backed by",
        value: "GMEDIA, founding sponsor",
        href: "/open-source",
      },
      {
        icon: "file",
        label: "Pilot limits",
        value: "Written and announced",
        href: "/docs/batas-pilot",
      },
      {
        icon: "history",
        label: "Changes",
        value: "Logged with dates",
        href: "/changelog",
      },
    ],
    latestTitle: "Recently shipped",
    latestAll: "All updates",
    rss: "RSS",
  },

  faq: {
    title: "Before you sign up",
    items: [
      {
        q: "What can I deploy?",
        a: "Web apps from a GitHub repository, public or private through the GitHub App. Sakala uses the Dockerfile in your repository, or Railpack if there isn't one. The same project can also run workers and schedules.",
        link: { label: "First deploy guide", href: "/docs/deploy-pertama" },
      },
      {
        q: "Are there limits?",
        a: "Yes. A personal workspace holds 3 projects and 3 containers running at once, with 20 builds per hour. A project sleeps after 30 minutes without visitors and wakes when someone opens it. During the pilot, Sakala can be used at no cost.",
        link: { label: "Pilot limits", href: "/docs/batas-pilot" },
      },
      {
        q: "Is it ready for important apps?",
        a: "Not yet. During the pilot there is no uptime guarantee, SLA, or data recovery. For assignments, portfolios, and demos, Sakala is ready to use.",
        link: { label: "Frequently asked questions", href: "/docs/faq" },
      },
      {
        q: "What about my data?",
        a: "Files your app writes inside its container are lost every time the container stops, for example when the project sleeps or restarts, and on every new deploy, so keep data in a database. During the pilot, don't store sensitive data on Sakala. Your account data is covered by the Privacy Notice.",
        link: { label: "Privacy Notice", href: "/privasi" },
      },
      {
        q: "My project has no Dockerfile. Will it work?",
        a: "Yes. Railpack tries to recognize your project from what's in the repository. If it can't, set the build and start commands yourself, or add a Dockerfile.",
        link: { label: "Dockerfile and Railpack", href: "/docs/dockerfile" },
      },
    ],
  },

  closing: {
    title: "Every project begins as a possibility.",
    lead: "Start from a project you already have, or from one of the examples.",
    cta: "Sign up and deploy",
    examples: "See example projects",
  },
};
