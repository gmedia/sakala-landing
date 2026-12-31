---
title: "Architecture Decision Records"
description: "Architecture and product decisions with their status, context, alternatives, and consequences — from separating console and API to workload isolation, quotas, the shared public domain, the hosted plus self-host model, workspace ownership, the edge routing tier with replicas and regions, managed PostgreSQL for projects, proposed managed object storage, worker processes and scheduled jobs, managed Valkey, custom domains for projects, campus email verification for personal workspaces, and runtime log search and uptime notifications."
track: proyek
section: sistem
order: 6
lang: en
canonical: true
---

# Architecture Decision Records

> A record of major decisions. Each entry states its status. A decision that
> changes a boundary gets a new ADR rather than an edit to an old one; an old
> ADR that no longer holds is marked **Superseded** and points to its
> replacement.

Status vocabulary:

```text
Proposed     under discussion, not yet binding
Accepted     binding; code and docs follow it
Superseded   replaced by a later ADR (linked)
```

ADR-001 to ADR-013 were recorded as short summaries. From ADR-014 onward each
entry carries context, the options considered, the decision, and its
consequences.

## ADR-001 — Separate Console and API

**Status:** Accepted

```text
sakala-console
→ SvelteKit

sakala-api
→ Laravel API
```

Legacy `sakala-dashboard` Laravel + Inertia + Svelte diarsipkan.

Reason:

- frontend/backend squad boundary jelas;
- explicit API contract;
- independent deployment;
- easier future CLI/public client;
- avoid coupling dashboard flow to Inertia.

## ADR-002 — Laravel Remains the Control Plane

**Status:** Accepted

Laravel handles auth, models, policy, deployment state, agent command, webhook, queue/event, realtime, and admin/product metadata.

Do not replace with Node/Fastify only because frontend is JavaScript.

## ADR-003 — Sanctum SPA Session for First-party Console

**Status:** Accepted

Use cookie/session for:

```text
app.sakala.dev
↔ api.sakala.dev
```

JWT is not default. Machine clients use bearer/scoped token.

## ADR-004 — Rust Agent Owns Privileged Runtime Operations

**Status:** Accepted

Only Agent performs Docker, build, Caddy, filesystem/runtime process, health/log execution.

API must not access Docker socket.

## ADR-005 — Agent Uses Outbound Polling for MVP

**Status:** Accepted

```text
heartbeat
→ poll
→ claim
→ execute
→ report
```

Reason:

- simple firewall/NAT model;
- no inbound remote shell;
- clear audit/state;
- easy single-node MVP.

## ADR-006 — Caddy Runs on Host for MVP

**Status:** Accepted

Reason:

- direct 80/443;
- automatic HTTPS;
- static Landing/Console;
- simple runtime routing;
- no extra edge container topology.

Agent manages deterministic route files with validate + reload.

## ADR-007 — Resource Policy vs Enforcement

**Status:** Accepted

```text
API
→ policy

Agent
→ enforcement

Node config
→ hard safety
```

Agent does not know Free/Pro/Education semantics.

## ADR-008 — Builder Priority

**Status:** Accepted

```text
1. Dockerfile
2. Railpack
3. Manual override
```

Analysis uses Sakala scanner + `railpack info`.

Real Railpack deployment uses `railpack prepare` + BuildKit frontend.

## ADR-009 — Public GitHub Repository First

**Status:** Accepted

MVP begins with public GitHub repos.

Private repository phase uses GitHub App + short-lived installation token, not persistent user PAT.

Update (2026-10-01): the API now issues short-lived GitHub App installation
tokens to the agent through a leased, per-command credential
(`LeaseRepositoryCredentialAction`). Private repository support is being
built on that path; the decision itself is unchanged.

## ADR-010 — PRD Is Global; MVP Is Separate

**Status:** Accepted

`PRD.md` describes the product universe.

`MVP.md` constrains engineering scope.

Reason:

- UI/UX can design ahead;
- product vision remains visible;
- MVP cannot silently expand because future capability exists in PRD.

## ADR-011 — Explore Is Product Capability, Not Social Network

**Status:** Product Direction Accepted

Explore contains:

```text
Projects
Templates
Creators
Collections
```

No requirement for followers, DMs, generic feed, or social graph vanity metrics.

Focus is attribution, discovery, reuse, and project lineage.

## ADR-012 — Education Is Deployment Learning, Not LMS

**Status:** Product Direction Accepted

Sakala Learn focuses:

```text
Assignment
→ Source
→ Deploy
→ Live App
→ Review
```

It does not own curriculum, attendance, quizzes, or full grading.

## ADR-013 — Future `sakala` Repository Is Distribution, Not Monorepo

**Status:** Proposed

Purpose:

- installer;
- Compose/manifests;
- version pinning;
- self-host docs;
- CLI bootstrap.

Do not move all source repositories into it merely for installation convenience.

## ADR-014 — Untrusted Workloads Run on a Separate Runtime Host Under gVisor

**Status:** Accepted (target for public registration; see MVP gate)

### Context

Every Sakala user deploys code that Sakala has never reviewed. For the first
market — students and interns — much of it is written while learning, and some
of it will be written by people who want to abuse free compute. It must be
treated as hostile.

Today the agent runs workloads with rootless Docker, per-container memory,
CPU, and PID limits, deadlines, and a capacity guard
(`sakala-agent/docs/RUNTIME_HARDENING.md`). Rootless Docker lowers the
privilege of the daemon, but a container still shares the host kernel. The
MVP topology (ARCHITECTURE §12) places user containers on the same host as the
API, PostgreSQL, Valkey, and object storage, so a kernel-level escape from one
user container reaches the control plane and every user's data.

### Options considered

| Option                             | Isolation                                | Fit for Sakala now                                                                                                                                                            |
| ---------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| runc + rootless + seccomp/AppArmor | Shared kernel, reduced privilege         | Already in place. Necessary, not sufficient for hostile code.                                                                                                                 |
| Sysbox                             | Shared kernel, stronger user namespacing | Aimed at running Docker-in-Docker; does not change the shared-kernel exposure.                                                                                                |
| **gVisor (`runsc`)**               | User-space kernel intercepts syscalls    | Drop-in OCI runtime for Docker and containerd; no hypervisor or nested virtualization needed; works on ordinary VMs, including a campus server.                               |
| Kata Containers                    | Lightweight VM per container             | Strong, but needs nested virtualization or bare metal; heavier to operate for a small team.                                                                                   |
| Firecracker microVMs               | Full VM per workload                     | Strongest; used by Fly.io and AWS Lambda. Requires bare metal or nested virt and a new image, networking, and observability model. Not a drop-in for the current Docker path. |
| One VM per user or per class       | Full VM                                  | Simple to reason about, but too expensive per student and slow to provision.                                                                                                  |

### Decision

1. **Separate the hosts.** User workloads run only on runtime nodes that host
   no control-plane service and no database. The API, database, cache, and
   object storage live on a separate app node. This is the change with the
   largest effect and does not depend on the sandbox choice.
2. **Run user containers under gVisor.** Runtime nodes register `runsc` as the
   Docker runtime for workloads labelled `dev.sakala.managed=true`. Builds keep
   running under the builder's own isolation path (rootless BuildKit), which is
   a separate hardening item.
3. **Keep the runtime abstraction open.** `RuntimeExecutor` already keeps the
   agent core independent of Docker. Firecracker or Kata remain candidates for
   a later runtime backend once there is bare metal and a measured need.

### Why gVisor and not the others

- It is the only strong option that works as a drop-in runtime on the Docker
  path Sakala already runs, on the kind of VM a sponsor or a campus actually
  has, without nested virtualization.
- The same choice works for self-host. A campus lab server can run gVisor; it
  usually cannot run Firecracker.
- Its known costs — slower syscalls, some filesystem and networking overhead,
  and occasional incompatibility with unusual system calls — matter less for
  small web services than for databases or heavy I/O, which Sakala does not
  host as user workloads yet.

### Consequences

- Before public registration, the production topology gains at least one
  dedicated runtime node, and `ARCHITECTURE.md` §12 describes two hosts.
- The agent needs a runtime-class setting and a preflight check for `runsc`.
- Performance and compatibility must be measured on the pilot workload set
  (Laravel, Express, Next.js) before the runtime becomes mandatory. Workloads
  that fail under gVisor are documented, not silently moved to runc.
- Self-host documentation states that running without gVisor is supported for
  trusted single-owner installations only.

### Update 2026-11-06: rootful Docker with `runsc` on runtime nodes

The maintainer decided that runtime nodes run **rootful Docker with `runsc`**.
This replaces rootless Docker on runtime nodes, which the context above
describes as the state at the time. The feature is ready, but it is not yet
enabled in production.

Reasons:

- Under rootless Docker, `runsc` only starts with `--ignore-cgroups`, and with
  that flag per-workload limits stop applying. In the test, a 512 MiB allocation
  succeeded inside a 256 MiB limit, `--cpus 0.5` used 196% CPU, and
  `--pids-limit 32` passed at 117 PIDs. One tenant could exhaust the whole node.
- Under rootful Docker, all three limits apply. On the staging node (KVM VM
  without nested virtualization, kernel 7.0, cgroup v2, `runsc`
  release-20261102.0, platform `systrap`), a 200 MB allocation inside a 64 MiB
  limit ended with exit 137, and `--cpus 0.5` measured about 55%.
- The cost is a daemon running as root, so access to its socket equals root on
  that node. Decision 1 already keeps runtime nodes apart from the control plane,
  which bounds that cost to the node, and gVisor becomes the main isolation
  boundary.

The compatibility measurement in Consequences still stands: small Node and PHP
applications ran under `systrap`, but performance and compatibility of Laravel,
Express, and Next.js are not measured yet. Measurements live in
`sakala-agent/docs/RUNTIME_HARDENING.md`. Moving a node is described in the
`sakala-deployment` README.

## ADR-015 — Quotas Are Product Policy; Idle Projects Sleep

**Status:** Accepted (quotas in place; idle sleep and build rate limit required before public registration)

### Context

Heroku removed its free tier in 2022 citing fraud and abuse, and Glitch ended
hosting in 2025 citing operating costs and abuse. Free tiers that survive
(Render, for example) publish exact limits and put inactive services to sleep.
Sakala's pilot quotas already exist in the API (`config/sakala.php`,
`pilot_limits`), but nothing reclaims resources from a project nobody visits,
and nothing bounds how often a user can trigger builds.

### Decision

- Quotas are product policy owned by the API (ADR-007). Default hosted values
  are published in the PRD and on the site; self-host operators set their own.
- A project on the hosted service sleeps after a period without incoming
  requests and wakes on the next request. The period starts at 30 minutes for
  the pilot and is tuned from measurements. The existing `SleepProject` and
  `WakeProject` agent commands are reused.
- Builds are rate limited per user per hour, in addition to the concurrent
  deployment limits.
- A quota change is announced before it takes effect and never lowers a limit
  for projects already deployed without notice.

### Consequences

- Waking requires the edge to hold a request while the container starts, or
  to show a clear "starting" page. The user-facing copy must say that a sleep
  is expected behaviour, not a failure.
- Classroom resource policy (FEATURE_EDUCATION §7) is built on the same
  mechanism, with limits set per class instead of per user.

### Update 2026-11-13: the wake path does not wait for the edge tier

Idle sleep is built on a single runtime node first, without the edge tier of
ADR-019. When a project sleeps, the Agent swaps its route in `runtime-caddy`
for a static "starting" page. The page asks the API to wake the project through
a public, rate-limited endpoint that only accepts a project that is actually
asleep, then reloads once the route points at the container again. Idle time is
measured from the access log of `runtime-caddy`. ADR-019 later moves the same
behaviour into Sakala Edge, where a request can also be held instead of
answered with a page.

## ADR-016 — The Shared Public Domain Is a Reputation Asset

**Status:** Accepted (`sakala.app` in use since 2026-11-18; Public Suffix List
submission pending)

### Context

Every hosted project receives `<slug>.run.sakala.dev`. Free subdomains with
automatic HTTPS are a standard phishing tool: between August 2025 and July
2026 Kaspersky blocked 224,984 unique phishing subdomains on cloud and
decentralized services, led by `pages.dev` and `vercel.app`. If phishing is
served under `sakala.dev`, browsers and mail filters may start to distrust the
whole domain, including the landing and the console.

### Options considered

1. Keep `*.run.sakala.dev` and rely on takedown.
2. Move user workloads to a separate registrable domain (for example
   `sakala.app` or a `.site` domain), so a block against user content does not
   reach `sakala.dev`.
3. Option 2, plus submitting that domain to the Public Suffix List so browsers
   treat each project as its own site for cookies and reputation.

### Proposed decision

Option 3 before public registration. Until then, option 1 with the abuse
process in PLATFORM_OPERATIONS.

### Consequences

- A domain migration changes every existing project URL; it is far cheaper
  during the pilot than after public launch.
- Reserved slugs (`api`, `app`, `admin`, `status`, and others) stay reserved
  on the new domain.

### Update 2026-11-18: `sakala.app` chosen, old domains switched off

The maintainer accepted option 2 now and kept option 3 as the remaining step.
User projects moved to **`sakala.app`**:

- Production project URLs are `<slug>.sakala.app`. Staging uses
  `<slug>.staging.sakala.app`. A DNS wildcard covers exactly one label, so the
  production wildcard never serves a staging name, and `staging` joins the
  reserved slugs so no production project can claim `staging.sakala.app`.
- The apex `sakala.app` is not a project; it redirects (`301`) to
  `https://sakala.dev`.
- Certificates are issued the same way as before: host Caddy with the
  Cloudflare DNS module, through DNS-01.
- `*.run.sakala.dev` and `*.run.staging.sakala.dev` were switched off at once,
  without redirects. A redirect would have kept user content reachable under
  `sakala.dev`, the domain this ADR protects. Existing projects received their
  new address by being deployed again.
- Because `sakala.app` is a different registrable domain, no `sakala.dev`
  cookie reaches a project, whatever its `Domain` attribute.

Remaining step: submit `sakala.app` to the Public Suffix List, together with
`staging.sakala.app`, since a suffix only separates the label directly below
it. Until they are listed, browsers treat two projects as the same site, so
one project can set a cookie on `.sakala.app` that every other project,
staging included, receives, and reputation systems may still judge all
projects together. The operator procedure for the
move is in the `sakala-deployment` README.

## ADR-017 — Hosted and Self-host Share One Codebase and One License

**Status:** Accepted

### Context

The hosted service runs on infrastructure provided by GMEDIA. Its capacity is
finite. GMEDIA may offer paid capacity above the free quota as its own cloud
service; whether and how it does so is GMEDIA's business decision and is not
decided by this ADR. Institutions in the first market want to run Sakala on their
own servers and want assurance it will not disappear. Other projects show two
failure modes: a hosted-only platform that closes (Replit Education, GitHub
Classroom), and an open-source project that later moves features behind a
separate licence and loses trust.

### Decision

- Sakala is one codebase under Apache License 2.0. Hosted and self-host run
  the same code.
- No core feature is reserved for the hosted service or placed under a
  different licence.
- If GMEDIA offers paid capacity above the free quota, that payment is a
  relationship between the user and GMEDIA as infrastructure provider. It
  does not buy a Sakala licence and does not buy influence over the roadmap.
- Self-host installation for a single node is promoted from Horizon F to the
  horizon after Learn in the roadmap.

### Consequences

- Features that only make sense for the hosted service (billing integration
  with GMEDIA, should it exist) live behind configuration, not behind a
  licence.
- Dependency: any paid capacity requires an explicit business decision by
  GMEDIA. Until then, the hosted service offers only the free quota.
- GOVERNANCE records the sponsor boundary for pricing decisions.
- ADR-013 (distribution repository) becomes the delivery vehicle for
  self-host and moves from Proposed toward Accepted when installer work
  starts.

## ADR-018 — Workspace Ownership and Limit Profiles

**Status:** Accepted (API foundation in progress; admin API and Console follow)

Tracked in [sakala-api#122](https://github.com/gmedia/sakala-api/issues/122).

### Context

Today every project belongs to one personal account, and limits apply per
account. A real case does not fit: interns from a partner campus build
`facility-reporting` for GMEDIA. It should be deployed under the GMEDIA
organisation, GMEDIA must control who can deploy and the team's resource
limits, and access to the repository must not depend on one intern's personal
account. Classroom resource policy (ADR-015, FEATURE_EDUCATION) also needs
limits per class rather than per user.

### Decision

- Every project is owned by a workspace. Every user has exactly one personal
  workspace, created at registration; existing users are backfilled by
  migration and their projects move into it. The user column on a project
  stays as the creator. Creating a project without naming a workspace uses the
  personal workspace, so solo use feels unchanged.
- A team is a workspace of type `team` with three roles: `owner` (manage
  members, invitations, and settings), `member` (create, deploy, and manage
  the team's projects, including environment variables), and `viewer` (read
  only; never sees secret values). Sakala admins keep their existing powers. A
  member who leaves or is removed loses access at once; projects stay with the
  workspace. A team always keeps at least one owner; the last owner cannot
  leave or be demoted.
- Any user with a verified email may create team workspaces, capped per user
  (default 2 owned teams, from configuration). An admin can raise one user's
  cap. The cap applies to every path to ownership: creating a team, accepting
  an owner invitation, and being promoted to owner.
- Members join through email invitations that carry a role, a single-use
  token stored only as a hash, and an expiry (default 7 days). A `member` or
  `viewer` invitation can be accepted with the token from any verified
  account; an `owner` invitation only by the account whose verified email is
  the invited address, so a forwarded link cannot hand over a team. An owner
  who leaves or loses the role revokes the invitations they sent.
- Resource limits come from reusable limit profiles (for example "Pilot",
  "Magang GMEDIA", "Kelas") attached to a workspace: max projects, max running
  containers, max concurrent deployments, per-project memory and CPU caps, and
  a builds-per-hour field reserved for the build rate limit
  ([sakala-api#124](https://github.com/gmedia/sakala-api/issues/124)).
  Personal and team workspaces use the same mechanism. A personal workspace
  without a profile keeps today's pilot limits, so nothing changes for existing
  users. A team without a profile gets small defaults (2 projects, 2 running
  containers, 1 deployment at a time), so creating teams does not multiply
  quota; a team that needs more gets a profile from an admin. Limits count per
  workspace, never per member, and are enforced under a row lock on the
  workspace.
- GitHub access for team projects:
  - a public repository needs no person, so deploys keep working when the
    creator leaves;
  - a private repository from a GitHub App installation keeps access only
    while a current owner or member with a linked GitHub identity is linked
    to that installation: the creator while still a member, otherwise the
    longest-standing owner, then member. When nobody qualifies, deploys stop
    with `REPOSITORY_ACCESS_REVOKED` until someone in the team links the
    installation;
  - on an organisation installation that person only anchors the access: the
    installation token reads the repository, and the organisation controls
    which repositories the installation sees. On an installation on a personal
    GitHub account, that person's own token must still read the repository.

  Personal workspace projects keep today's rule: the owner must still have
  access.

- Deleting an account deletes the personal workspace and its projects as
  before and removes memberships. It is refused with `LAST_WORKSPACE_OWNER`
  while the user is the last owner of a team that still has projects; an empty
  team they solely own is deleted with the account.

### Consequences

- The admin API for profiles and workspaces, then the Console (workspace
  switcher, members page, owner shown on projects), follow in later changes.
  The API stays backward compatible (additive fields only), so the current
  Console keeps working.
- Audit events record membership, role, invitation, and limit-profile changes.
- A team project from an organisation installation keeps deploying after its
  creator leaves, as long as another owner or member is linked to the
  installation and it still includes the repository. Removing the repository
  from the installation is the organisation's lever.
- Realtime subscriptions are authorised once, when they open: a removed
  member stops receiving deployment events only after reconnecting.
- Moving a project between workspaces is not part of this decision.

## ADR-019 — Sakala Edge Routes Public Traffic to Runtime Nodes

**Status:** Accepted (2026-11-18: Sakala Edge serves production traffic;
see the update of 2026-11-18)

### Context

Every project URL resolves through one DNS-only wildcard record,
`*.sakala.app`, to one runtime host. Host Caddy terminates TLS there and
passes the request, `Host` header intact, to `runtime-caddy` on loopback, which
reads the route files the Agent writes for that node. This works because there
is exactly one runtime node.

The API already supports more than one node: `AgentNodeSchedulerService` picks
the online node with the fewest reserved commands and keeps a project on the
node that serves it. What is missing sits in front of the nodes:

- DNS cannot tell which node serves a project, so a second node, even in the
  same data centre, has no way to receive its projects' traffic.
- Nodes carry no location. A node in Yogyakarta and one in Jakarta are
  indistinguishable to the scheduler and to the user.
- Waking a sleeping project (ADR-015) is best done where a request can be held
  for a few seconds instead of answered with a page.
- Running one project as several containers and spreading requests across them
  (load balancing between replicas) needs a component that knows every
  replica of a project and its health.
- Rate limits and abuse blocks for user workloads currently live on each
  runtime host, next to untrusted code.

### Options considered

1. **One DNS record per project**, created through the DNS provider's API and
   pointing at the node that serves it. No new component, but every
   deployment depends on the DNS provider, record changes wait for TTLs, a
   move between nodes is slow and visible, sleeping projects still need a
   node to answer, and there is nowhere to balance load.
2. **One wildcard per region**, for example `*.jkt.sakala.app` and
   `*.jog.sakala.app`, each pointing at that region's runtime host. Simple
   and close to today, but the region becomes part of every URL, moving a
   project between regions changes its address, and several nodes inside one
   region still cannot share traffic.
3. **Sakala Edge**: a routing tier on its own hosts that holds the wildcard
   certificate, looks up which node (and later which replicas) serve a
   project, and forwards the request there over a private network. The
   project URL never contains a node or a region.
4. **A managed edge** such as Cloudflare Workers or Tunnel. Little to
   operate, but routing, waking, and abuse handling would depend on a
   proprietary platform that self-host operators cannot run, contrary to
   ADR-017.

### Proposed decision

Option 3, built from an existing reverse proxy rather than a custom one, and
introduced in stages so each stage is justified by a real need:

1. **One runtime node (today).** No edge. Idle sleep follows the update to
   ADR-015 on the node itself.
2. **Second runtime node.** Sakala Edge appears on a separate host. The
   wildcard record points at the edge. The API is the source of truth for
   which node serves which project and publishes a route table; the edge pulls
   it with its own credential and keeps the last good copy, so an API outage
   does not take down running projects. Traffic from the edge reaches each
   node's `runtime-caddy` over WireGuard; the node no longer accepts project
   traffic from the internet. Waking, request holding, rate limits, and abuse
   blocks move to the edge.
3. **Regions.** Nodes report a region label (`SAKALA_AGENT_REGION`). A
   workspace or project chooses a region, the scheduler only places it on
   nodes of that region, and an edge runs per region. DNS steers users to the
   edge of the project's region.
4. **Replicas and load balancing.** A project can ask for more than one
   container. The scheduler places the replicas, the route table lists all of
   them with health, and the edge balances requests across the healthy ones.
   This is the stage that answers "can Sakala load balance an app".

Making the control plane itself highly available (several API hosts behind a
load balancer) is a separate decision and not part of this ADR.

### Consequences

- The edge becomes a strong dependency of every project, so stage 2 runs two
  edge instances from the start, and a stale route table must keep serving
  rather than fail closed.
- The edge holds the TLS certificate for every project URL. It never runs
  tenant code, and its credential can only read the route table.
- Requests gain one hop inside the same region; the latency is measured when
  stage 2 starts instead of assumed.
- The domain move of ADR-016 is cheapest when the edge is introduced, because
  the edge is where the new wildcard certificate lives.
- Self-host keeps working without an edge: a single-node installation uses the
  path that runs today, and the edge is optional until a second node joins.
- The Agent, the API route table, and the scheduler change together, so this
  work stays with maintainers (protocol and security boundary), not with
  outside contributors.

### Update 2026-11-18: build order, technology, regions

**Build order.** The maintainer changed the order of the stages above. Replicas
on one node come first, and Sakala Edge is built now, before a second node
exists, so adding a node later is provisioning only.

- **Phase 1, replicas on a node.** A project can run N containers on the node
  that serves it. The node's Caddy (`runtime-caddy`) balances across the
  healthy replicas with `least_conn` and passive health checks: a replica that
  fails a request receives no traffic for 10 seconds, and the request is
  retried on another replica for up to 5 seconds. Active health checks were
  rejected because Caddy 2.11 treats only one status class as healthy, while
  Sakala treats any status below 500 as alive.
- **Phase 2, Sakala Edge.** Built next and deployed in front of the single
  node that exists today.

**Technology.** Sakala Edge is Caddy as the data plane plus a small sync
service, `sakala-edge`:

- The API publishes the route table at `GET /api/edge/v1/routes`, readable
  only with the Edge credential.
- `sakala-edge` validates every table before using it. It rejects an empty
  table, a host outside the project domains, an upstream that is not a
  private address, and a table smaller than the minimum the API says to
  expect. It keeps the last good snapshot on disk, renders it as a Caddyfile
  include, and reloads Caddy, rolling back to the previous file if the reload
  fails. An API outage, or an Edge restart during one, therefore keeps the
  last good routes.
- Traefik with its HTTP provider was evaluated and rejected. It does not
  persist polled configuration, so an Edge restart during an API outage would
  drop every route. Its open-source ACME cannot share certificates between
  instances. It would also add a second proxy to a stack that otherwise runs
  only Caddy.
- Caddy's own HTTP config loader was rejected because it replaces the whole
  configuration on each load and stops polling after one failed apply.
- Rate limiting at the Edge is deferred, because Caddy needs a third-party
  module for it. Rate limiting of wake requests already lives in the API.

**Load balancing layers.** The Edge balances across nodes; each node's Caddy
balances across that node's replicas. The Edge never needs to know about
individual replicas.

**Regions**, as agreed with the maintainer:

- A user chooses a region per project. A workspace may set a default region
  for its new projects.
- The scheduler places a project only on nodes labelled with that region.
- When a region has more than one node, the replicas of a project are spread
  across different nodes in that region automatically.
- Replicas in more than one region are deferred until there is demand. They
  need DNS that steers each user to the nearest region, and they make apps
  backed by one database slower, because every request from the far region
  crosses to the database.

**Status.** Accepted on 2026-11-18, when Sakala Edge started serving production
traffic.

- Done: replicas on a node
  ([sakala-agent#93](https://github.com/gmedia/sakala-agent/pull/93),
  [sakala-api#162](https://github.com/gmedia/sakala-api/pull/162),
  [sakala-console#129](https://github.com/gmedia/sakala-console/pull/129)),
  the API route table with region- and capacity-aware placement
  ([sakala-api#163](https://github.com/gmedia/sakala-api/pull/163)), the
  `sakala-edge` route sync
  ([sakala-agent#95](https://github.com/gmedia/sakala-agent/pull/95),
  [sakala-agent#96](https://github.com/gmedia/sakala-agent/pull/96)), restarting
  exited replicas ([sakala-agent#98](https://github.com/gmedia/sakala-agent/pull/98)),
  and the Edge running on staging and production.
- Remaining: the second node, and replicas spread across nodes (stage 4).

## ADR-020 — Managed PostgreSQL for Projects

**Status:** Proposed (decisions approved by the maintainer on 2026-11-18;
becomes Accepted when the first managed database serves a project)

Tracked in [sakala-api#125](https://github.com/gmedia/sakala-api/issues/125).

### Context

Almost every student application needs a database. Today users sign up with
an outside provider and paste its URL into environment variables
([external database guide](/docs/database-eksternal)): one more account, a
region to choose, and connections across the internet.

Users need a database inside Sakala, credentials they never copy, a backup,
and a clear size limit. The platform needs tenant isolation, an enforceable
quota, no internet exposure, compatibility with idle sleep (ADR-015), and a
small footprint that one person can run when self-hosted (ADR-017).

### Options considered

1. **A. One shared PostgreSQL instance per region**, one database and one
   login role per tenant database, as hobby tiers do: Heroku Essential shares
   clusters between customers
   ([Heroku](https://help.heroku.com/NYMRTXEG/why-am-i-seeing-information-about-other-postgresql-processes-or-databases-that-aren-t-related-to-my-heroku-postgres-essential-database)),
   and a Laravel Cloud cluster holds up to 500 databases
   ([Laravel Cloud](https://laravel.com/cloud/docs/resources/databases/postgres)).
   Isolation is SQL privileges only.
2. **B. A PostgreSQL container per database**, as Dokku, Coolify, and Railway
   do. Strong isolation, but each is its own upgrade, backup, and wake
   ordering, and uses node memory.
3. **C. Self-hosted Neon.** Branching and scale to zero, but it needs a
   pageserver, safekeepers, a broker, a storage controller, and object
   storage, and upstream documents it only "on a workstation for small
   experiments" ([Neon](https://github.com/neondatabase/neon)).
4. **D. Hybrid**: A by default, B for databases that outgrow it.
5. **External providers only** (status quo): no operations, no user need met.

### Decision

Option A for v1, with D as the planned next step.

- **Database host.** One dedicated VM per region, at the same provider and
  location as the runtime nodes, on their private LAN, never reachable from
  the internet. It starts at 2 vCPU, 4 GB RAM, and 100 GB SSD: about 1 GB
  `shared_buffers` and `max_connections` around 100 (5 per database for about
  20 active at once); idle databases cost almost nothing. Before serving, its
  disk must reach several hundred fdatasync ops/s in `pg_test_fsync`; the
  staging host measured 54 (below). Running the instance on a runtime node is
  for single-node and self-host installations only.
- **Runtime.** runc, not runsc: tenants submit SQL, not processes, untrusted
  procedural languages are refused, and gVisor would contain a compromised
  PostgreSQL only after every tenant's data is exposed. Containers under D,
  where a tenant may get superuser, run under runsc.
- **A database belongs to a workspace**, personal or team (ADR-018), like a
  standalone service. It has its own Console page next to projects, can be
  created without any project (for example to practise SQL), and survives
  project deletion. It attaches to zero, one, or several projects of the same
  workspace: attaching injects the connection variables into that project,
  detaching removes them and keeps the data. Every database lives in the
  shared instance of its region.
- **Regions.** A database has its own region, by default that of the project
  it is created for. Another region is allowed with a latency warning: each
  query round trip between regions adds about 10 to 20 ms, or 0.3 to 0.6 s
  for a page with 30 queries. Moving a project does not move its database;
  the Console warns and offers to keep it or to create one in the new region
  and copy the data, with a later "copy database" action (dump and restore,
  the original untouched until the user switches). Data never moves
  implicitly. Until a private network between regions exists (WireGuard or
  similar), attaching across regions is refused with a clear message; with
  one region today the case does not arise.
- **Quotas.** The workspace's limit profile sets `max_databases` and
  `max_database_storage_mb`, starting at 2 databases and 512 MB in total for
  a personal workspace and higher for teams (for example 5 GB), to be tuned.
  One hundred personal workspaces at their limit take 50 GB of the 100 GB
  disk. PostgreSQL has no per-database quota, so a size watcher sums
  `pg_database_size()`, warns the owner at 80 %, and at the limit sets
  `ALLOW_CONNECTIONS false` on the workspace's databases
  ([PostgreSQL](https://www.postgresql.org/docs/current/sql-alterdatabase.html)).
- **Provisioning.** Agent commands on the database host (ADR-004, ADR-005)
  create the database and role with random names (`p_<random>`), so the
  superuser credential never leaves it. Database privileges are revoked from
  PUBLIC. Credentials are encrypted, redacted from logs, rotatable, and
  injected into the release command and every container of attached
  projects; variable names are decided at implementation.
- **Network and hardening.** Connections only from the runtime nodes'
  private IPs, `scram-sha-256` with long random passwords, and CONNECT only on
  the tenant's own database; `postgres` and `template1` closed to PUBLIC, no
  CREATE on schema `public`
  ([PostgreSQL](https://www.postgresql.org/docs/current/ddl-schemas.html)).
  No per-project network rule in v1: every container on a node leaves with
  the node's IP, so the database cannot tell projects apart by address.
  sakala-api#125's "only the owning project's containers" is met by
  credentials and privileges; per-project network rules return with D.
  Access from outside Sakala is not offered (later perhaps TLS with an IP
  allow-list). Security releases are applied within days; cluster-wide major
  upgrades are announced.
- **Extensions.** `pgcrypto`, `citext`, `pg_trgm`, `unaccent`, and `hstore`,
  which PostgreSQL marks trusted so a tenant creates them
  ([PostgreSQL](https://www.postgresql.org/docs/current/contrib.html)), and
  `pgvector`. pgvector is not trusted (`vector.control` in 0.8.7 has no
  `trusted = true`; upstream declined in
  [pgvector#288](https://github.com/pgvector/pgvector/issues/288)), so the
  database agent installs it on request. No PostGIS yet.
- **Limits.** `CONNECTION LIMIT` on role and database (starting at 5),
  shared by every attached project's replicas. Role defaults for
  `statement_timeout`, `idle_in_transaction_session_timeout`, and
  `idle_session_timeout`, which a tenant can override, and `temp_file_limit`,
  which it cannot
  ([PostgreSQL](https://www.postgresql.org/docs/current/runtime-config-resource.html)).
  PgBouncer is added when peak connections pass about 70 % of
  `max_connections` or many projects run replicas.
- **The `work_mem` risk.** A tenant can `SET work_mem = '2GB'`, and a query
  may use several times that. Instance memory and connection limits bound
  it, but an OOM restarts the instance for every tenant. This is the main
  reason for D.
- **Backups and downloads.** Nightly `pg_dump -Fc` per database, encrypted
  with age and stored off the host like the control-plane backup, kept 7
  days (longer may come with a team tier), with a scheduled restore drill.
  Point-in-time recovery waits for a team or paid tier, or for data that
  cannot be recreated; until then the docs state that up to one day of data
  can be lost (RPO 24 h). Owners can download a dump of their database from
  the Console, rate-limited, as the [Terms](/syarat) keep data the user's. A
  simple SQL console may come later.
- **Visibility.** Tenants can list other database and role names; PostgreSQL
  "is not designed to hide this information"
  ([pgsql-hackers](https://postgresql.org/message-id/671405.1716570133%40sss.pgh.pa.us)).
  Names are random.
- **Sleep, deploys, self-host.** The instance is always on at a fixed cost;
  a sleeping project holds no connections and wakes without waiting for it.
  Branching and scale to zero are not offered (option C). Migrations run in
  the release command before the new version takes traffic. Self-host gets
  this as an optional component in `gmedia/sakala`, off by default.

### Measurement under gVisor

`postgres:18-alpine` (18.7), 256 MB memory limit, `shared_buffers=32MB`,
`max_connections=20`, one run per runtime on 2026-11-18, on the shared
staging host (2 vCPU Haswell, 1.9 GiB RAM, load average 2.9 to 5.2), runsc
`release-20261102.0` with systrap and directfs.

| Measure                                   | runc              | runsc             |
| ----------------------------------------- | ----------------- | ----------------- |
| First start with initdb, to `pg_isready`  | 6.5 s             | 24.1 s            |
| Stop then start, to `pg_isready` (3 runs) | 4.4 / 4.9 / 3.2 s | 7.6 / 4.6 / 2.2 s |
| Idle memory after init (`docker stats`)   | 18.1 MiB          | 61.6 MiB          |
| `pg_test_fsync` fdatasync (8 kB)          | 53.9 ops/s        | 10.4 ops/s        |
| `pgbench -i -s 5`                         | 22.1 s            | 17.1 s            |
| `pgbench -c 4 -j 2 -T 30`: TPS, latency   | 26.0, 153.9 ms    | 26.8, 149.0 ms    |

gVisor costs about 43 MiB per idle instance and 2 to 5 times slower
fdatasync. Throughput was equal most likely because the disk is the
bottleneck (about 18 ms per fdatasync even under runc), hence the disk
requirement above. For D, a sandboxed database idles at about 60 MiB and
restarts within the 10 to 13 s app wake. With one noisy run each,
differences below about 2 times are not meaningful.

### Moving to option D

When a database needs a superuser-only extension or another major version;
one tenant repeatedly tops CPU or IO or causes an OOM; a team or paid tier is
introduced; a university needs stronger isolation (for example graded
assessments); or the instance passes about 70 % of `max_connections` or
memory at peak.

### Consequences

- The instance is a shared dependency: a restart or OOM affects every
  database in the region.
- The boundary between tenants is credentials and the CONNECT privilege, not
  the network. Workspace quotas protect the shared instance.
- Managed databases stay part of one product (same Console, accounts,
  workspaces, limit profiles) but keep a clean boundary: their own API
  resource and quota rules outside project logic, their own Agent role on the
  database host, and projects that consume them only through attachment and
  connection variables. They could later be offered as a separate service
  without a rewrite.
- The API gains a resource holding secrets, so this work stays with
  maintainers. External databases stay supported.

### Open questions (owner: maintainer)

- The concrete database host machine and provider per region, which depends
  on GMEDIA infrastructure.

### Plan

No dates; each phase starts after the previous one.

1. Provision a database host on staging and measure its disk against the
   requirement above.
2. API: a workspace-scoped `databases` resource with a region and project
   attachments (create, attach, detach, rotate, dump download, delete),
   variable injection into attached projects, and `max_databases` and
   `max_database_storage_mb` in limit profiles.
3. Agent database role: provisioning, size watcher, nightly dumps, restore
   drill; a user guide on the landing that states the RPO.
4. Console: a Databases page next to projects (usage against the quota,
   attachments, dump download) and the attached database in each project's
   environment view, values hidden, with the cross-region warning.
5. The "copy database" action and the optional self-host component in
   `gmedia/sakala`.

### Update 2026-11-23: phase 1 and the production pilot

Phase 1 shipped in sakala-api v0.9.0 (the `databases` resource, attachments,
injection, quotas, rotation), sakala-agent v0.12.0 (the database role), and
Console v0.10.0 (the Database page); the wizard's database choice followed
in Console v0.11.0. What changed against the decision above:

- **Variable names.** Attached projects receive `DATABASE_URL`
  (`postgresql://...?sslmode=require`), `DB_CONNECTION=pgsql`, `DB_HOST`,
  `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`, built at
  deployment time and never stored as project variables. A project variable
  with the same name wins.
- **Locking at the quota.** A full workspace gets its roles set to
  `NOLOGIN` and their sessions terminated, not `ALLOW_CONNECTIONS false`,
  because the latter also blocks the superuser and would stop the nightly
  backup exactly when the data matters most.
- **Production host.** The production pilot instance runs on the runtime
  node, with a 512 MB memory cap and 50 connections, until a dedicated
  database VM exists (maintainer decision of 2026-11-20). This is the
  exception the "Database host" bullet reserves for single-node installs,
  accepted for a small pilot: the default quota on production is 0, and
  workspaces are opened one by one through limit profiles, starting
  2026-11-23.
- **Backups.** Nightly `pg_dump -Fc` per database, encrypted with age, 7
  sets kept on the database host; in production a copy is pulled nightly to
  the control-plane host and kept for 14 sets. A restore drill from that
  off-host copy on 2026-11-23 matched the live database.
- **Not built yet.** Dump download in the Console, restore by the owner, and
  "copy database". Restores are done by a maintainer, and the [Managed Databases](/docs/database-terkelola)
  user guide says so, together with the RPO of up to one day.

**Tenant dumps are never restored as a superuser.** A dump holds objects the
tenant defined, and restoring it runs some of them: functions called by
`CHECK` constraints, index expressions, column defaults, and triggers. They
run with the privileges of the restoring session. Under a superuser session
that tenant code runs as superuser, and `pg_restore --role` does not contain
it, because `SET ROLE` can be undone with `RESET ROLE` while the session user
is a superuser
([PostgreSQL](https://www.postgresql.org/docs/current/sql-set-role.html)).
From there it could, for example, make its own role a superuser or read
other tenants' databases. So a restore logs in as a role without superuser:
the tenant's own role for a real restore, or for a drill a throwaway role
with no other privileges in a scratch database, which is what
`restore-database.sh` in `sakala-deployment` does. Extensions on the
allow-list, which need the superuser, are created first and left out of what
that role restores.

## ADR-021 — Managed Object Storage for Projects

**Status:** Proposed (direction set by the maintainer on 2026-11-23; becomes
Accepted when the first managed bucket serves a project)

### Context

Sakala has no file storage for projects. Every deployment creates a new
container, and the runtime never mounts host volumes into workloads
(sakala-agent `docs/DOCKER_RUNTIME.md`), so anything an application writes to
its filesystem, such as uploaded images, Laravel's `storage/app`, or a SQLite
file, is lost on every redeploy and rollback. On hosted Sakala it is lost even
sooner: workloads run under gVisor (ADR-014) with its root overlay inside the
sandbox, so writes disappear whenever the container stops, including idle
sleep (ADR-015), **Restart**, and an automatic restart after a crash (tested
on the staging runtime node on 2026-11-23; under plain runc the same file
survives a stop and start). Each replica (ADR-019) has its own filesystem, so
replicas do not even see each other's files.

Today users are told to use an S3-compatible provider outside Sakala
([File Storage guide](/docs/penyimpanan-file)): one more account and keys to
copy. A first application that accepts uploads works until its next deploy,
then loses them. The roadmap, PRD, and vision already list managed object
storage as a direction.

Users need a bucket inside Sakala, credentials they never copy, and a clear
size limit. The platform needs tenant isolation, an enforceable quota,
protection of the shared domain's reputation (ADR-016), and a footprint one
person can run when self-hosted (ADR-017).

### Options considered

1. **RustFS** ([rustfs/rustfs](https://github.com/rustfs/rustfs)), Apache
   2.0, an S3-compatible store written in Rust. Version 1.0.0 was released on
   2026-09-16 and 1.0.6 on 2026-11-15. Its README lists IAM policies, bucket
   quota, and multi-tenancy as available, and marks S3 Tables (Iceberg REST)
   and MinIO on-disk compatibility as preview, behind an opt-in flag or with
   a bounded compatibility claim; Sakala needs neither. It already runs
   inside the control plane as internal avatar storage reachable only by the
   API (`sakala-deployment`, pinned to 1.0.0), so operators know it.
2. **Garage** ([deuxfleurs](https://garagehq.deuxfleurs.fr/)), AGPLv3, built
   for self-hosting on modest hardware: a single dependency-free binary, 1 GB
   RAM and 16 GB disk as its stated minimum, and a geo-distributed design
   meant for nodes in several physical locations. It has per-key permissions
   on each bucket and bucket quotas on size and object count. Lighter than
   RustFS, and a strong candidate; not chosen, by the maintainer's choice of
   RustFS below.
3. **MinIO Community.** Its README declared maintenance mode on 2025-12-03 and
   "no longer maintained" on 2026-02-12, pointing to the commercial AIStor
   editions, and the `minio/minio` repository is archived on GitHub (checked
   2026-11-23). Rejected: no security fixes can be expected for a service
   exposed to the internet.
4. **SeaweedFS.** Viable and mature, but more moving parts for a pilot: a
   master, volume servers, a filer, and the S3 gateway.
5. **Ceph RGW.** Proven at scale, but far too heavy for the pilot's hardware:
   monitors, managers, OSDs, and the gateway.
6. **Per-project host volumes.** Rejected: a volume pins a project to one
   node, conflicts with replicas, with the edge tier moving traffic between
   nodes (ADR-019), and with rollback to a deployment whose files no longer
   match, and every volume becomes a separate backup and restore problem.
7. **External providers only** (status quo): no operations, no user need met.

### Decision

Option 1, RustFS, for v1, chosen by the maintainer on 2026-11-23 for
consistency with Sakala's Rust components (the agent, ADR-004, and Sakala
Edge, ADR-019) and for
its permissive license, the same Apache 2.0 that Sakala uses. It runs as a
separate service that Sakala reaches over the S3 and admin HTTP APIs.

- **A bucket belongs to a workspace**, personal or team (ADR-018), like a
  managed database (ADR-020). It has its own place in the Console, can exist
  without a project, survives project deletion, and attaches to zero, one, or
  several projects of the same workspace. Attaching injects the connection
  variables; detaching removes them and keeps the objects.
- **Quotas** live in limit profiles as new fields, for example `max_buckets`
  and `max_bucket_storage_mb` (names decided at implementation). The default
  on hosted is 0, and workspaces are opened one by one through limit
  profiles, as in the database pilot. Enforcement relies on RustFS bucket
  quotas once they are confirmed (see the open questions); until then a size
  watcher sums bucket usage, warns at 80 %, and blocks writes at the limit,
  as ADR-020 does for databases.
- **Credentials.** One access key per bucket, whose IAM policy allows object
  reads and writes on that bucket only, with no admin, bucket-policy, or
  other-bucket actions. Keys are created by Sakala, encrypted, redacted from
  logs, and rotatable like a database password, with an automatic redeploy
  of attached projects.
- **Injected variables** use the names AWS SDKs and Laravel already read:
  `AWS_ENDPOINT_URL` (read by AWS SDKs, including JavaScript v3 and PHP)
  and `AWS_ENDPOINT` (read by Laravel's `s3` disk), `AWS_ACCESS_KEY_ID`,
  `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET`, and
  `AWS_USE_PATH_STYLE_ENDPOINT=true`. The JavaScript SDK reads the region
  from `AWS_REGION`, not `AWS_DEFAULT_REGION`, so injecting both is to be
  settled at implementation. As with databases, a project variable with the
  same name wins.
- **Endpoint.** One public HTTPS endpoint on the user-content domain, never
  on `sakala.dev` (ADR-016): `s3.sakala.app` in production and
  `s3.staging.sakala.app` on staging, path-style only, so no per-bucket
  subdomains or certificates are needed. The slug `s3` joins the reserved
  slugs. It is public because browsers must reach presigned URLs.
- **Private by default.** Buckets do not allow anonymous reads. Browsers get
  files through presigned URLs that the application creates.
- **Placement.** The pilot runs a RustFS instance on the runtime node, as the
  database pilot does, separate from the control plane's avatar store, so a
  tenant's load or abuse cannot reach control-plane data. Quotas are tight.
  The agent's disk guard marks the node degraded and refuses new builds under
  critical disk pressure, but it does not stop RustFS from filling the disk,
  so the sum of bucket quotas must stay below the node's free space. The
  instance moves to a dedicated storage or database VM when GMEDIA provides
  one (WP-14).
- **Deletion.** A bucket attached to a project cannot be deleted; it is
  detached first, as with databases. Whether objects are removed at once
  like a managed database, or after a purge window like projects (30 days),
  is to be aligned with ADR-020's deletion when the API is built.

### Consequences

- The runtime node carries a second stateful service during the pilot. A
  full disk or a node failure affects applications, databases, and buckets
  together.
- A public S3 endpoint is a new internet-facing surface on `sakala.app`; its
  abuse handling joins the process in PLATFORM_OPERATIONS.
- The boundary between tenants is the access key and its IAM policy, not the
  network.
- RustFS reached 1.0 two months before this ADR, so Sakala depends on a young
  release line; versions are pinned and upgraded deliberately, as for the
  control plane.
- Applications that follow the [File Storage guide](/docs/penyimpanan-file)
  with an external provider can move by changing variables, as long as the
  injected names stay as above.
- Storing user files is a new data category, so the privacy notice needs a
  new version (after `privasi-v2`) before buckets open to users.

### Open questions (owner: maintainer)

- **Bucket quota on the pinned version.** RustFS lists bucket quota as
  available, but whether it rejects writes at the limit on the version
  Sakala pins is not verified yet. Step 2 tests it, together with a key
  limited to one bucket by IAM policy and memory use at idle.
- **Public-read buckets and static website hosting.** A bucket policy can
  make a bucket public-read, but anonymous hosting under `sakala.app`
  invites malware and phishing and harms the domain's reputation (ADR-016).
  Not offered in v1.
- **Backup.** Recommended: a nightly encrypted copy of bucket contents off
  the host, kept 14 days, matching the roughly 14 days of backup the privacy
  notice (`privasi-v2`) states for other data. Not decided yet, and until it
  is, the user guide must say that objects have no backup.
- The concrete storage host per region, which depends on GMEDIA
  infrastructure.
- Whether self-host ships RustFS as an optional component in
  `gmedia/sakala`, off by default, as planned for managed databases.

### Plan

No dates; each step starts after the previous one.

1. Docs and a Console warning: the [File Storage guide](/docs/penyimpanan-file)
   and this ADR, then a Console notice that container files are temporary.
2. RustFS on staging, operated by hand: buckets, per-bucket keys, quotas,
   and the public endpoint, with the checks in the open questions.
3. API, agent, and Console integration: a workspace-scoped `buckets`
   resource with attachments, variable injection, key rotation, quotas in
   limit profiles, and a Console page next to Database.
4. A production pilot behind limit profiles, after the privacy notice update
   and the backup decision.

### Update 2026-11-23: phase 1 as built

Step 3 of the plan is merged but not released: the `managed-s3` role in
sakala-agent (#138), the `buckets` resource in sakala-api (#204), and the
Console's Bucket page, which is still in review. The status stays Proposed
until the first managed bucket serves a project. What changed against the
decision above:

- **Variable names.** Attached projects receive `AWS_ENDPOINT_URL_S3`,
  `AWS_ENDPOINT`, `AWS_USE_PATH_STYLE_ENDPOINT=true`, `AWS_DEFAULT_REGION`,
  `AWS_REGION`, `AWS_BUCKET`, `AWS_ACCESS_KEY_ID`, and
  `AWS_SECRET_ACCESS_KEY`. `AWS_ENDPOINT_URL` is **not** injected: current
  AWS SDKs read it as the endpoint for every AWS service, so an application
  that also calls SES or SQS with its own keys would send those calls to the
  bucket endpoint. `AWS_ENDPOINT_URL_S3` applies to S3 only. Both region
  names are injected, because the JavaScript SDK v3 reads only `AWS_REGION`.
  `FILESYSTEM_DISK` and `AWS_URL` are not injected; the Console suggests
  `FILESYSTEM_DISK=s3` for Laravel instead.
- **Quota.** RustFS 1.0.6 enforces a hard quota per bucket, so there is no
  size watcher and no lock at 100 %: uploads past the quota are refused,
  and the workspace is notified at 80 %. A workspace's limit profile holds
  `max_buckets` and `max_bucket_storage_mb`, and the sum of its bucket
  quotas stays within the latter. Two known gaps: RustFS answers the first
  write after a quota change with `503 SlowDown`, which SDKs retry, and it
  checks the quota when a multipart upload completes, not per part, so
  parts of an abandoned upload take space until RustFS discards them after
  about an hour.
- **Names and keys.** The S3 bucket name is random (`b-` and 20
  characters), never derived from user input, so presigned URLs reveal no
  workspace or project name. One RustFS user per bucket, whose only policy
  is read and write on that bucket. Rotation changes the secret and keeps
  the access key ID. While a rotation is in flight and the node has not
  confirmed which secret works, deployments of attached projects and the
  owner's credential view answer `409 BUCKET_KEY_ROTATING`.
- **Deletion.** Like a managed database: refused while attached, otherwise
  the objects, key, and policy are removed at once, and backups keep them
  for up to 14 days.
- **Backup.** Decided: a nightly `rc mirror` of each bucket, encrypted with
  age, 3 sets kept on the storage host and 14 pulled off-host. The pilot
  runs on one drive with no redundancy, so losing the node loses up to 24
  hours of objects; the [Managed Buckets](/docs/bucket-terkelola) user
  guide says so.
- **Abuse.** A Sakala admin can lock a bucket from the command line, which
  disables its key, so applications can no longer read or write and
  presigned URLs stop working. The endpoint's reverse proxy is planned to
  add `X-Content-Type-Options: nosniff` and `Content-Security-Policy:
sandbox`, so HTML served through a presigned URL cannot run scripts.
- **Not built yet.** CORS for direct browser uploads, a wizard card,
  bucket download for owners, and erasure-coded or multi-node storage.

The production pilot still waits for a privacy notice version that covers
bucket contents, a backup restore drill, and the pilot runbook.

## ADR-022 — Worker Processes and Scheduled Jobs for Projects

**Status:** Accepted (30 November 2026). Workers and schedules were turned
on for `sakala.dev` on 30 November 2026 at 08:06 WIB with the option A
defaults. A test project on a demo account then ran a worker with its own
logs and schedules that succeeded, failed, timed out, and were cancelled,
and the quota refused an interval under 15 minutes and a third enabled
schedule. Drafted 2026-11-24 for stage 1 of the roadmap, which named this
as the condition for Accepted.

### Context

A project on Sakala is one process: the `web` container, or several replicas
of it (ADR-019), behind the node's router. The Agent starts it with a restart
policy of `unless-stopped`, proves it answers HTTP before switching the route,
and puts it to sleep when nobody visits (ADR-015). A Laravel or Node
application that is more than a site also needs work outside a request: a
queue worker such as `php artisan queue:work`, and jobs on a timetable such
as a nightly report or a cleanup. Today users can only start the worker in
the background of the web container, where nobody sees it crash and it
competes with the web server for the same memory limit, or call a URL of
their app from an outside cron service, which wakes the project and is
bounded by a request timeout.

Most of the building blocks exist:

- **One image, several uses.** A deployment can reuse the live image without
  a build, and that reuse does not count against builds per hour. The release
  command already runs once per deployment as its own container of the new
  image, with the deployment's variables, project network, resources, gVisor
  runtime, and security options, and no route.
- **Recorded settings.** A rollback runs with the settings its target
  recorded in its `DeployProject` payload, on the target's image.
- **Quotas.** Every replica counts against the workspace's
  `max_active_containers` on deploy and on wake, and the Agent refuses work
  past `SAKALA_MAX_ACTIVE_CONTAINERS` on the node.
- **Protocol.** New behaviour ships inside protocol revision 4 behind a node
  capability, such as `replicas`, `release-command`, and `image-reuse`. A new
  command type also stays in revision 4 when the API only assigns it to nodes
  that advertise it, as the database and bucket commands do.

Two constraints shape the design. The production runtime node has 2 vCPU and
3,910 MB of RAM and also hosts the managed PostgreSQL pilot (memory limit
512 MB), with the bucket pilot (384 MB) planned from 7 December 2026; staging
has 2 vCPU and 1,962 MB for everything. And the Agent runs at most
`SAKALA_MAX_CONCURRENT_COMMANDS` commands at once (default 4), one at a time
per project, so a job that runs as an ordinary command for ten minutes would
hold back a deploy or restart of the same project.

### Options considered

Process model:

1. **Status quo: everything in the web container** (`&`, supervisord).
   Rejected: no logs or restart per process, no separate memory, and a dead
   worker never fails anything.
2. **Worker processes as extra containers of the same deployment**, from the
   same image with another command. This is the Procfile model: on Heroku,
   `web` is "the only process type that can receive external HTTP traffic",
   and other process types run next to it from the same build
   ([Heroku](https://devcenter.heroku.com/articles/procfile)).
3. **A worker as a separate project** on the same repository. Rejected:
   variables are copied by hand, each project builds its own image, and the
   two drift to different commits after a deploy.

Who triggers a scheduled job:

1. **The API scheduler** records each due run and sends the node a command
   that runs one container from the live image.
2. **A scheduler inside the Agent**, fed with the schedules of the projects on
   its node. It keeps firing while the API is down, but the schedule table
   and the run history must then be synchronised both ways, a project that
   moves between nodes can run twice or not at all, every node clock becomes
   a source of truth, and quotas and suspension would be enforced in two
   places.
3. **Crontab or a scheduler process inside a container**, such as
   supercronic or `php artisan schedule:work`. No history, no timeout, no
   failure notice, and it sleeps with the project. It remains possible as a
   worker command, but is not the platform mechanism.
4. **An outside service calling a URL** of the app. Wakes the project, is
   bounded by a request timeout, and needs a public endpoint guarded by a
   secret.

Idle sleep for a project with workers:

1. **Never sleep.** Simple, but every worker becomes permanent load on a node
   that only fits a handful of awake containers (see Capacity below).
2. **Sleep as one unit**: web and workers stop together under the existing
   rule (no HTTP request within the window) and start together on wake.
3. **Only the web process sleeps** while workers keep running. Saves little,
   and a sleeping project would still hold most of its slots.
4. **Wake on queue depth.** Needs Sakala to read the application's queue,
   which only becomes possible with a managed queue store such as the Valkey
   service planned next in the roadmap.

### Decision

Process option 2, trigger option 1, and sleep option 2.

#### Processes

- **A project has one `web` process and zero or more worker processes**, at
  most 5 definitions per project (configuration, not a quota). A worker has a
  name (lowercase letters, digits, and dashes, starting with a letter, up to
  30 characters; `web`, `release`, and `job` are reserved), a command (1 to
  1000 characters, no control characters, the rule for the start and release
  commands), a replica count from 0 to the workspace's `max_replicas` (0
  keeps the definition and runs nothing), and memory and CPU within the
  workspace's per-container caps, by default the project's.
- **Same image, same variables.** A deployment builds once. Every process
  starts from that image with `sh -c <command>`, as the release command does,
  with the same variables, project network, runtime, security options,
  resource limits, and egress filter. A worker has no route, no published
  port, and no HTTP check, and is never in the route table or the traffic
  report.
- **Changes apply from the next deployment**, as replicas do. A deployment
  that only changes processes reuses the live image: no build, and no build
  counted.
- **Deployment order.** Build, then the release command once, then the web
  and worker candidates. Web replicas pass the HTTP readiness check as today;
  a worker is ready when it is still running `SAKALA_WORKER_STARTUP_SECONDS`
  after it started (starting value 10 seconds). Then the route switches,
  which stays the commit point, and the old web and worker containers get
  `SIGTERM` and `SAKALA_WORKER_STOP_GRACE_SECONDS` (starting value 30 seconds)
  before `SIGKILL`. A worker that exits before the commit point fails the
  deployment with `worker_start_failed`, and the previous version keeps
  serving with its own workers. For a few seconds both versions can take
  queue jobs, so jobs, like migrations under a release command, must
  tolerate the previous version running next to the new one.
- **Restarts.** Workers keep `unless-stopped`. An exit with code 0 is
  expected (Laravel's `--max-time` and `--max-jobs` end a worker on purpose)
  and is not a crash. Other exits follow the existing crash-loop rule. A
  crashing worker is shown on its process and notified; it does not mark the
  project as crashed and does not touch the web route.
- **Identity.** Worker containers carry `dev.sakala.workload-kind=worker`
  (web keeps `web`) and `dev.sakala.process=<name>`. Everything that reads
  workloads for routing, readiness, traffic, or replica restore filters on
  the kind.
- **Logs.** Each log line carries the process it came from (`web`, a worker
  name, `release`, or `job`), and the Console filters by it. Each process has
  its own log byte budget, so a chatty worker cannot use up the budget the
  web process needs.
- **Lifecycle.** `RestartProject` restarts every process of the live
  deployment, `SleepProject` and `StopProject` stop all of them, and
  `WakeProject` starts all of them after the capacity check. The release
  command still never runs on these commands.
- **Rollback** runs the processes recorded by the target deployment, on the
  target's image, like its commands and port today. A worker added after the
  target does not run after the rollback; the Console says so before
  confirming.
- **Protocol.** Still revision 4. `DeployProject` gains an optional
  `processes` list. Nodes that can run it advertise `worker-processes`; the
  API sends the field and places a deployment with workers only on such a
  node, as it does for `release-command`. Heartbeat metrics and crash
  details gain an optional `process` key.

#### Scheduled jobs

- **A schedule belongs to a project** and has a name, a command (the same
  rule as above), a standard five-field cron expression, a timezone
  (default `Asia/Jakarta`, so the Console shows WIB; slots are computed and
  stored in UTC), a timeout (default 300 seconds, at most 600, the release
  command's node deadline), and an enabled flag. Expressions are parsed with
  `dragonmantank/cron-expression`, which Laravel's own scheduler already
  depends on.
- **The API is the only scheduler.** A Laravel scheduler command,
  `schedules:dispatch`, runs every minute on one server like the existing
  sweeps. For each due slot it records a run, unique per schedule and slot,
  and creates a `RunJob` command pinned to the node that serves the project.
  The payload carries the command and timeout, and copies the image
  identity, variables, and resources from the live deployment's
  `DeployProject` payload, so a run uses exactly what the live version runs.
- **The Agent runs a job** as one container of the live image with
  `sh -c <command>`, with the isolation of the release container, no route,
  and no restart. It carries `dev.sakala.role=job` and the project and
  deployment labels, so image GC keeps the image while it runs. Jobs use
  their own pool, `SAKALA_MAX_CONCURRENT_JOBS` (starting value 2), outside
  the per-project command queue, so a long job never delays a deploy or
  restart of the same project. Each job is admitted under the node's
  capacity guard as one container. Output goes to the existing logs endpoint
  of the command; completion reports `exit_code`, `duration_ms`, and
  `oom_killed`; failures are `job_failed`, `job_timeout`,
  `job_image_missing`, and the existing `runtime_capacity_exceeded` and
  `runtime_cancelled`. **Stop run** in the Console uses the existing
  `cancel_requested`. Nodes advertise `scheduled-jobs`, and because an older
  Agent fails to read a poll response that holds an unknown command type,
  the API only assigns `RunJob` to nodes that advertise it.
- **Timing.** A run starts within about a minute of its slot: the scheduler
  interval, the Agent's poll (3 seconds by default), and the container start.
  Schedules are for "about this time", not for the exact second.
- **At most once per slot.** A slot that has not started 10 minutes after
  its time (or within the interval, if that is shorter) is recorded as
  `missed` with the reason: API down, node offline, no live deployment, or
  no capacity. Missed slots are recorded once and never run late in a burst.
  When the Agent disappears during a run, the command lease expires and the
  run is recorded as `lost`; the Agent removes leftover job containers when
  it starts again. Nothing is retried automatically, so a job must be safe to
  skip and safe to run again by hand. Kubernetes gives CronJobs the same
  advice and the same `startingDeadlineSeconds` idea
  ([Kubernetes](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)).
- **No overlap.** When a slot comes while the previous run is still open,
  the new slot is recorded as `skipped` with reason `overlap`, as Railway
  does ([Railway](https://docs.railway.com/reference/cron-jobs)). Other
  policies can come later.
- **Workspace concurrency.** A workspace runs at most
  `max_concurrent_job_runs` jobs at once. A due run beyond that waits in the
  API until a run finishes or its deadline passes.
- **History and notice.** The last 100 runs of a schedule are kept with
  status, exit code, start, and duration; their logs follow
  `SAKALA_LOG_RETENTION_DAYS` (7 days). Project members are notified when a
  schedule starts failing and when it recovers, not on every failure. After
  10 consecutive failures the schedule is paused, with a notice. Both
  numbers are starting values.
- **Run now** starts a run by hand under the same rules and is recorded in
  the audit log.
- **Suspended and deleted projects.** `RunJob` is blocked for a suspended
  project like `DeployProject`. Deleting a project deletes its schedules and
  cancels open runs.

#### Idle sleep

- A project sleeps as one unit, web and workers, under the existing rule:
  no HTTP request within the workspace's window. A worker that is busy does
  not keep the project awake, because the Agent cannot see an application's
  queue. A workspace that needs workers running all the time gets a limit
  profile with `idle_sleep_minutes` set to 0.
- A scheduled run does not wake the project. It needs only the image, which
  a sleeping project keeps, so it runs while web and workers sleep and does
  not count as traffic. A job that only pushes work onto a queue waits for
  the next wake; the guide says to do the work in the scheduled command
  itself.

#### Quotas

- **Workers count as containers.** Each worker container counts against
  `max_active_containers` like a replica, on deploy and on wake. A worker
  does not add capacity beyond the workspace's existing container quota; it
  uses one of its slots.
- **Job runs do not count as containers**, because they are short. They are
  bounded per workspace by `max_concurrent_job_runs` and per node by
  `SAKALA_MAX_CONCURRENT_JOBS` and the node's capacity guard.
- **New limit profile fields**, empty meaning "follow the global setting",
  as for the existing fields: `max_worker_containers`, `max_schedules`
  (enabled schedules per workspace), `min_schedule_interval_minutes`, and
  `max_concurrent_job_runs`. An expression is refused when two of its next
  1,000 slots are closer than the minimum interval.
- **Hosted defaults: option A**, chosen by the maintainer on 24 November 2026
  over the two alternatives below:

  | Field                           | Option A: small free quota | Option B: closed by default | Option C: workers free, schedules closed |
  | ------------------------------- | -------------------------- | --------------------------- | ---------------------------------------- |
  | `max_worker_containers`         | 1                          | 0                           | 1                                        |
  | `max_schedules`                 | 2                          | 0                           | 0                                        |
  | `min_schedule_interval_minutes` | 15                         | 15                          | 15                                       |
  | `max_concurrent_job_runs`       | 1                          | 0                           | 0                                        |

  Option A: a queue is a basic need of a Laravel app, a worker spends a
  container slot the workspace already has, and the arithmetic below keeps
  15-minute schedules small on today's node.

#### Laravel and Node

- Project inspection reports process suggestions from a closed set, as it
  already suggests a release command. With `artisan` in the project: a
  worker `php artisan queue:work --sleep=3 --tries=3 --max-time=3600`; in a
  workspace that never sleeps, also a worker `php artisan schedule:work`;
  in one that sleeps, a schedule `php artisan schedule:run` at the
  workspace's minimum interval, with the note that Laravel only runs tasks
  due in that minute. With a `worker` script in `package.json`: a worker
  `npm run worker`. The Console fills its forms from these; commands stay
  free text.
- For hourly and daily presets the Console picks a random minute, so
  schedules do not all start at minute 0.

#### Capacity on the current node

These figures are estimates to be replaced by workload metrics from staging
before release.

| Item                                                         | Memory (MB) | Basis                                        |
| ------------------------------------------------------------ | ----------- | -------------------------------------------- |
| Runtime node RAM                                             | 3,910       | measured                                     |
| Managed PostgreSQL limit                                     | −512        | production setting                           |
| Bucket pilot limit (from 7 December)                         | −384        | production setting                           |
| Operating system, Docker, Agent, router                      | −500        | assumed                                      |
| One build at a time                                          | −1,024      | assumed                                      |
| Left for project containers                                  | 1,490       |                                              |
| Laravel web container, idle, including about 45 MB of gVisor | 200         | assumed; gVisor overhead measured in ADR-020 |
| Laravel queue worker, idle                                   | 110         | assumed                                      |

About 1,490 MB fits roughly four Laravel projects with one worker each
(310 MB a pair), or seven without, awake at the same time; with every
container at its 512 MB cap, only two. Containers are capped, not reserved,
so the node relies on idle sleep to keep most of them stopped. For jobs, by
Little's law, 40 schedules every 15 minutes with runs of about 20 seconds
average 40 / 15 × 20 / 60 ≈ 0.9 running jobs; the same 40 all at minute 0
with 2 job slots drain in 40 × 20 / 2 = 400 seconds, inside the 10-minute
start deadline. A 1-minute interval for the same 40 schedules would average
13 running jobs, which this node cannot hold; hence 15 minutes on the free
quota. CPU limits throttle instead of killing, but two busy workers at
1,000 millicores each already fill both vCPUs.

#### Security

Workers and jobs add no privilege. They run user code in the same gVisor
sandbox, with the same dropped capabilities, `no-new-privileges`, resource
limits, project network, and host egress filter as the web container, which
matches every project bridge network without a change. Their commands run
inside the user's own container, never on the node. Variables travel
encrypted in the command payload and are decrypted only for the pinned
node, and log lines pass the same redaction. The new exposure is compute
that runs without visitors: it is bounded by the container quota, CPU
limits, idle sleep, and the concurrency limits on jobs, and outgoing mail on
TCP 25 stays blocked.

### Consequences

- The runtime node runs more kinds of containers, and its health and crash
  reports need a process dimension. The Agent, the API's command and quota
  code, and the Console change together, so this work stays with
  maintainers.
- Every reader of workload labels in the Agent must learn the worker kind.
  An Agent rolled back to a release without `worker-processes` must not meet
  worker containers: projects with workers are redeployed without them, or
  stopped, before such a rollback.
- Scheduled jobs depend on the API. While the API is down, running projects
  keep serving and running jobs finish, but no new run starts, and slots
  past their deadline are recorded as missed.
- Users get at-most-once runs and a start within about a minute, which suits
  reports, cleanups, and reminders, not tasks that need the exact second.
- Rollback and sleep keep their meaning: one deployment, one set of
  processes, one image.

### Decided on 24 November 2026 (maintainer)

- **Workers and schedules on the free quota**: option A.
- **Projects without a web process**, such as a chat bot that only polls:
  not in v1. They would never receive the traffic that keeps a project
  awake, and they are the easiest shape for abuse.
- **A schedule that wakes the project first**, for jobs that only dispatch
  to a queue: deferred until users ask for it.
- **A lower minimum interval** for paid or partner workspaces: decided with
  billing (stage 4 of the roadmap).
- **Starting values** in this ADR (10-minute late window, 100 runs kept per
  schedule, pause after 10 consecutive failures, a worker is ready when it
  is still running 10 seconds after start, 30-second stop grace) stand for
  v1 and are revisited after measuring on staging.

### Plan

No dates; each step starts after the previous one.

1. Agent: the `processes` payload and worker containers, the `RunJob` command
   with its own pool, process labels and log tagging, and the
   `worker-processes` and `scheduled-jobs` capabilities.
2. API: process definitions, schedules and runs, the dispatcher, quotas and
   profile fields, and capability-aware placement.
3. Console: "Proses" and "Jadwal" in project settings, logs per process, and
   run history.
4. Guides and a Laravel example with a queue and a schedule in
   `gmedia/sakala-examples`.
5. Staging, with memory measured per process to replace the estimates above,
   then production after stage 0 of the roadmap is closed.

### Update 30 November 2026: in production

Steps 1, 2, 3, and 5 of the plan are done, and the guide and the Laravel
example of step 4 are published alongside this update. Workers and schedules
run on staging since 24 November 2026 and on `sakala.dev` since 30 November
2026, with the option A defaults above. The build differs from the text
above in three small ways, recorded in the Agent contract:

- Old web replicas keep their 10-second stop grace; only workers get
  `SAKALA_WORKER_STOP_GRACE_SECONDS`.
- Log lines carry `process` only for workers and jobs. Web lines carry no
  `process`, as before workers existed.
- `StopProject` also cancels the project's running jobs on that node, with
  `runtime_cancelled`.

## ADR-023 — Managed Valkey for Projects

**Status:** Accepted (14 December 2026). Turned on for `sakala.dev` on
14 December 2026 (`SAKALA_VALKEY_ENABLED=true`) once `privasi-v4` took
effect, with a 384 MB node pool on the runtime node (`10.213.0.0/16`),
nightly encrypted backups + off-host pull, a verified production restore
drill (`VALKEY_RESTORE_OK` under `runsc`), and the first limited pilot quota
(1 store × 64 MB) granted to `GMEDIA - PT Media Sarana Data` (default quota 0).
Drafted 2026-11-24.

### Context

Laravel and Node applications that are more than a site often need a Redis
protocol store: for queues (Laravel's `redis` queue, Horizon, BullMQ), for
cache, and for sessions. Worker processes (ADR-022) make queues run on
Sakala; the store behind them is still missing. Today users either point
`REDIS_URL` at an outside provider, with one more account and connections
across the internet, or use Laravel's `database` driver on a managed
PostgreSQL database (ADR-020), which covers simple queues but not BullMQ,
Horizon, or applications already written for Redis.

The roadmap sets the frame: follow ADR-020 and ADR-021 (a resource owned by a
workspace, a quota in limit profiles defaulting to 0, connection variables
injected into attached projects, a pilot first), use Valkey for its
BSD-3-Clause license, let a cache be lost, and keep queues with AOF and a
nightly backup.

Facts that shape the design (observed on 2026-11-24 unless marked):

- **One small node.** The production runtime node has 2 vCPU and 3,910 MB
  of RAM and also hosts the managed PostgreSQL pilot (memory limit 512 MB)
  and, from 7 December 2026, the bucket pilot (384 MB). ADR-022 estimates
  about 1,490 MB left for project containers. Staging has 1,962 MB for
  everything.
- **No source address filter.** PostgreSQL is reached at `172.17.0.1:5432`
  on the runtime node, and `pg_hba.conf` admits only the project bridges, so
  image builds on `docker0` cannot log in. Valkey has no equivalent: anything
  that reaches its port can try to authenticate.
- **No container DNS under gVisor.** Workloads use the resolvers in
  `SAKALA_CONTAINER_DNS`, because Docker's embedded DNS is not reachable from
  runsc. A container name or network alias cannot be the host a project
  connects to; it has to be a stable IP address.
- **Same-network traffic is allowed.** The host egress filter treats every
  bridge network as workload traffic but lets bridged traffic between
  containers of the same network through.
- **Tenants run Lua.** Laravel's Redis queue and BullMQ both depend on
  `EVAL`, so scripting cannot be turned off for tenants. Lua inside the
  server has a history of serious bugs, most recently CVE-2025-49844, a
  use-after-free that lets an authenticated user run code through a script
  ([NVD](https://nvd.nist.gov/vuln/detail/CVE-2025-49844); fixed in Valkey
  7.2.11, 8.0.6, and 8.1.4).
- **Database-level ACLs exist, memory limits per tenant do not.** Valkey
  9.1.0 (May 2026) can restrict a user to some numbered databases (`db=0,1`)
  ([Valkey](https://valkey.io/blog/valkey-9-1-delivers-improvements-in-security-performance-and-more/)),
  but memory, eviction policy, and persistence remain settings of the whole
  instance.
- **The control plane already runs Valkey** (`valkey/valkey:9` with AOF) for
  the API's own cache and queue, so operators know the engine. It is not
  shared with tenants.

### Options considered

Deployment shape:

1. **One shared instance per environment, one ACL user per store with a key
   prefix** (`~<prefix>*`), placed like managed PostgreSQL. Cheapest in
   memory. No memory limit per tenant, one eviction and persistence policy
   for everyone, `SCAN` and `KEYS` reveal other tenants' key names unless
   refused, Laravel needs a prefix and loses `FLUSHDB` (so `cache:clear`
   fails), and a Lua escape exposes every tenant from a runc process on the
   host network.
2. **One shared instance, one numbered database per store**, guarded by
   Valkey 9.1's `db=` ACL. Fixes key visibility, but Laravel's default
   configuration uses two databases (0 for queue and sessions, 1 for cache),
   `FLUSHALL` fails, and memory, policy, and the Lua blast radius stay
   shared.
3. **One instance per workspace.** Memory and blast radius bounded per
   workspace, but a workspace with a cache store and a queue store needs two
   policies in one instance.
4. **One container per store.** Memory, policy, persistence, and blast
   radius per store, at the cost of a container and its overhead each.
5. **No managed store**: users keep Laravel's `database` driver or an
   outside provider.

Network path:

1. **Like PostgreSQL:** each store on the host network at `172.17.0.1` with
   its own port. Needs a port per store, an egress exception per port, and an
   nftables rule to keep builds out, and runs tenant Lua in a host-network
   process.
2. **The store joins each attached project's network**, as the runtime
   router does. No port on the host, but the address comes from Docker's
   automatic allocation and can change when the container is recreated;
   Docker only accepts a fixed `--ip` on networks with a configured subnet.
3. **A private internal network per store** with a fixed subnet, the store at
   a fixed address, and every container of an attached project joining that
   network.

Persistence:

1. Persistent only. 2. Cache only. 3. **Both, chosen per store at creation.**

### Decision

Deployment option 4, network option 3, and persistence option 3. Option 5
stays the path for workspaces without a Valkey quota.

- **A Valkey store belongs to a workspace**, personal or team (ADR-018), like
  a managed database or bucket: its own place in the Console, it can exist
  without a project, survives project deletion, and attaches to zero, one, or
  several projects of the same workspace. A project has at most one store,
  because the variable names are fixed. A store cannot be deleted while
  attached.
- **One container per store, under gVisor.** The Agent runs
  `valkey/valkey` 9.x, pinned by digest, with the runtime and hardening of
  workloads: runsc, read-only root filesystem, a non-root user, all
  capabilities dropped, `no-new-privileges`, and limits on memory, CPU
  (starting at 250 millicores), and PIDs. Security releases are applied
  within days.
- **A private network per store.** The Agent creates
  `sakala-valkey-<id>` as an internal bridge (no route out) with a /27 taken
  from an operator-set pool (`SAKALA_VALKEY_NETWORK_POOL`, checked at start
  against host routes and Docker's address pools), and starts the store at
  the subnet's `.2`. `DeployProject` gains an optional `valkey` field with the
  network and address; the Agent connects every container of the deployment
  to it before its process starts: web replicas, workers (ADR-022), the
  release command, and scheduled jobs, which copy the field from the live
  deployment. No port is opened on the host, the egress filter needs no new
  exception, builds on `docker0` and other workspaces are not on the
  network, and the store itself cannot reach anything outside it. Containers
  of several projects of one workspace that share a store can reach each
  other on that network; across workspaces this never happens.
- **Modes**, chosen at creation and fixed in v1:

  | Mode       | Use                        | Persistence                 | `maxmemory-policy` | Backup                                 |
  | ---------- | -------------------------- | --------------------------- | ------------------ | -------------------------------------- |
  | Cache      | cache that may be lost     | none (`save ""`, AOF off)   | `allkeys-lru`      | none                                   |
  | Persistent | queues, sessions, anything | AOF, `appendfsync everysec` | `noeviction`       | nightly, encrypted, about 14 days kept |

  `noeviction` is what BullMQ requires
  ([BullMQ](https://docs.bullmq.io/guide/going-to-production)) and keeps a
  queue job from vanishing under memory pressure; a full persistent store
  refuses writes instead. A full cache store evicts least recently used keys.
  Persistent data survives a container restart and loses at most about one
  second of writes when the process crashes, and up to 24 hours when the node
  or its disk is lost.

- **Credentials.** Applications use the `default` user with a random
  32-character password and `+@all -@admin`: everything except configuration,
  persistence, replication, monitoring, and ACL changes, so a tenant cannot
  raise its own memory or switch off persistence. `FLUSHDB`, `FLUSHALL`,
  `KEYS`, `SCAN`, and `INFO` stay allowed because the instance holds only
  that store's data. A separate admin user, whose password sits in a secret
  file mounted into the container, serves the Agent and backups. Passwords
  are encrypted in the API, redacted from logs, rotatable with an automatic
  redeploy of attached projects, and every reveal in the Console is audited.
  Rotation also closes existing connections, which otherwise stay logged in.
  No TLS in v1: the traffic never leaves a bridge on one node.
- **Injected variables**, built at deployment time and never stored as
  project variables; a project variable with the same name wins:
  `REDIS_URL` (`redis://:<password>@<address>:6379`), `REDIS_HOST`,
  `REDIS_PORT`, and `REDIS_PASSWORD`. The URL deliberately has no database
  number: Laravel would apply it to both its default and cache connections,
  and `cache:clear` would then flush queued jobs. `REDIS_CLIENT`,
  `QUEUE_CONNECTION`, `CACHE_STORE`, and `SESSION_DRIVER` are not injected,
  because they change how the application behaves; the Console suggests them.
- **Quotas.** Limit profiles gain `max_valkeys` and `max_valkey_memory_mb`
  (the sum of the workspace's store sizes), defaulting to 0 on hosted and
  opened per workspace, as for buckets. A store is 32, 64, or 128 MB of
  `maxmemory` (default 64), resizable within the quota. Each node also has a
  budget, `SAKALA_VALKEY_TOTAL_MEMORY_MB`, that the sum of `maxmemory` plus a
  fixed 64 MB per store must stay within; the Agent refuses a store past it.
  Owners are notified at 80 % of a store's memory. Stores do not count
  against `max_active_containers`.
- **Sleep.** A store does not sleep in v1. Queued jobs wait in a persistent
  store while a project sleeps and are processed when its workers wake.
- **Lock.** For abuse or suspension an admin disables the `default` user and
  closes its connections; the data stays and backups keep running.
- **Backups (persistent mode).** A nightly RDB snapshot per store through the
  admin user, encrypted with age to the same recipients as the other
  backups, 7 sets kept on the node and 14 pulled to the control-plane host,
  with a scheduled restore drill. **A snapshot is never loaded outside a
  sandbox:** an RDB file carries the tenant's Lua function libraries, which
  run when it is loaded, so restores and drills load it in a runsc container
  with no network, the counterpart of ADR-020's rule that tenant dumps are
  never restored as a superuser.
- **Agent role and protocol.** Still revision 4. Nodes that can run stores
  advertise `managed-valkey` (the role requires the Docker runtime driver,
  because stores share bridge networks with workloads). New commands:
  `CreateValkey`, `DeleteValkey`, `RotateValkeyPassword`, `LockValkey`,
  `UnlockValkey`, and `ResizeValkey`, sent only to such nodes. Heartbeats
  report memory used, evictions, out-of-memory errors, connected clients,
  and AOF write status per store. Attached projects are placed on their
  store's node. Names are final at implementation.
- **Self-host.** An optional component, off by default.

#### Capacity on the current node

These figures are estimates until measured under runsc on staging; the gVisor
overhead is the one measured in ADR-020.

| Item                                                     | Memory (MB) | Basis                         |
| -------------------------------------------------------- | ----------- | ----------------------------- |
| Left for project containers before Valkey (ADR-022)      | 1,490       | partly assumed                |
| One idle store: gVisor about 43, empty Valkey about 8    | about 55    | 43 measured, 8 assumed        |
| Container limit, cache store of 64 MB                    | 128         | `maxmemory` + 64              |
| Container limit, persistent store of 64 MB               | 192         | 2 × `maxmemory` + 64 for fork |
| Proposed production budget: 3 stores × (64 + 64)         | 384         | proposal                      |
| Three stores, idle to full                               | 165 to 357  |                               |
| Left for project containers with the budget used         | 1,106       |                               |
| Same three stores in one shared instance, for comparison | about 202   | option 1 or 2                 |

Per-store isolation costs about 155 MB against a shared instance, roughly one
Laravel web plus worker pair (310 MB in ADR-022's estimate) of the node's
capacity. With the free quota at 0 and one store per opened workspace, the
budget fits the pilot. A persistent 64 MB store needs up to about 640 MB of
disk (AOF growth, rewrite, and seven local backup sets), well inside the free
space the bucket pilot keeps.

### Consequences

- Every store is a container the node must keep running and a stateful
  directory in persistent mode. The Agent, the API, the Console, and the
  deployment's backup scripts change together, so this work stays with
  maintainers.
- Workloads with an attached store sit on two networks. The project network
  keeps the only route out, so the egress filter applies unchanged.
- A tenant's Lua escape reaches only that store's data, inside a sandbox with
  no network path out. A store is still co-located with applications, like
  the database and bucket pilots, until a separate machine exists.
- Store memory is permanent load: stores do not sleep in v1, and the node
  budget, not only workspace quotas, bounds them.
- Users get Redis-compatible behaviour with Laravel's and BullMQ's defaults
  (two databases, `FLUSHDB`, `INFO`, Lua), and a clear choice between "may be
  lost" and "kept and backed up".
- Valkey contents are a new category of user data (sessions, queue payloads,
  cached records), so the privacy notice needs a new version before stores
  open to users.

### Decided on 24 November 2026 (maintainer)

- **Free quota:** 0, as the roadmap says. Stores open per limit profile,
  starting with one 64 MB store each for the GMEDIA workspace and the
  interns' team. Laravel apps without a quota keep the `database` driver.
- **Privacy notice:** a separate version after `privasi-v3` takes effect on
  7 December 2026, announced at least seven days before it takes effect.
  The production pilot waits for that version. Code and staging do not wait
  for it.
- **Node memory budget** on production: 384 MB, revisited after measuring
  stores under runsc on staging.
- Pricing for paid workspaces belongs to stage 4 of the roadmap.
- Not in v1: changing a store's mode, stores that sleep with their projects,
  access from outside Sakala, stores above 512 MB, and replicas.

### Revisit triggers

- The node budget is used up and more workspaces ask for stores: stores that
  sleep when every attached project sleeps, or option 2 for cache-only
  stores.
- A second runtime node (stage 6): attaching across nodes needs a private
  network between them and TLS.
- Staging shows that runsc workloads on two networks, or fixed addresses on
  the store network, do not work: network option 2 with addresses refreshed
  on each deployment.

### Plan

No dates; each step starts after the previous one.

1. A staging spike without code: an internal network with a fixed subnet, a
   store under runsc at a fixed address, a workload on two networks reaching
   it, builds and other projects not reaching it, and memory measured idle
   and during an AOF rewrite.
2. Agent: the `managed-valkey` role, the six commands, the `valkey` field in
   `DeployProject` and `RunJob`, and heartbeat usage.
3. API: the workspace-scoped resource with attachments, quotas in limit
   profiles, variable injection, rotation, and locking, behind a flag that is
   off by default.
4. Console: a Valkey page next to Database and Bucket for workspaces with a
   quota, and wizard suggestions when a Redis client is detected.
5. Deployment: backup, pull, restore, and runbooks; then a user guide, the
   privacy notice version, and a Laravel example with a queue on Valkey,
   workers, and a schedule in `gmedia/sakala-examples`.
6. Staging end to end, then a production pilot for one workspace after stage
   0 of the roadmap is closed and the privacy notice version is in force.

## ADR-024 — Custom Domains for Projects

**Status:** Accepted (14 December 2026). Turned on for `sakala.dev` on
14 December 2026 (`SAKALA_CUSTOM_DOMAINS_ENABLED=true`) once `privasi-v4`
took effect, with local recursive resolver Unbound, host Caddy step 0
(no global `acme_dns`), and `sakala-edge v0.23.0` active, with a default
quota of 1 custom domain per workspace. Drafted 2026-11-25.

### Context

Every project is reachable at `<slug>.sakala.app` and nowhere else. Students
with a domain of their own, for a portfolio for example, cannot use it
([sakala-api#120](https://github.com/gmedia/sakala-api/issues/120)). The
roadmap sets the frame: ownership proven with a TXT record holding a random
token before any route is active, a domain verified on one project refused
for another, a CNAME to Sakala Edge, automatic TLS through ACME at the edge,
a per-workspace limit in limit profiles, and periodic re-checks that disable
(never silently delete) a domain that loses verification.

Facts that shape the design (observed on 2026-11-25 unless marked):

- **TLS today is one wildcard.** Host Caddy on the app node holds
  `*.sakala.app` through a Cloudflare DNS-01 challenge, and `sakala-edge`
  renders one host matcher per project inside that wildcard site (ADR-019).
  A matcher for an outside name inside that site never matches.
- **The edge contract rejects whole tables.** `sakala-edge` refuses the
  entire route table when one host is not exactly one label under the
  project domain, and ignores fields it does not know. Custom domains cannot
  join the existing `routes` array without taking every route down on an
  older Edge.
- **A global DNS challenge.** The production host Caddy sets the global
  option `acme_dns cloudflare`, which Caddy documents as applying to all
  ACME transactions. Certificates for outside domains would most likely be
  attempted through DNS-01 at Cloudflare and always fail. DNS-01 is not
  possible for a zone Sakala does not control.
- **The node router picks a project by `Host`.** The Agent writes one route
  file per project with the project domain as the site address, and rebuilds
  it on wake and restart from a container label. The idle-sleep traffic
  count is keyed by host through the same label, and the sleeping page calls
  the wake endpoint with the slug taken from the project domain.
- **Self-host already guards issuance.** The single-node installer issues
  on-demand certificates only for names the router has a route for, through
  Caddy's `ask`, and proposes an API endpoint that would also answer for
  verified custom domains later.
- **Let's Encrypt limits** (documentation checked 2026-11-25): 300 new
  orders per account per 3 hours, 50 new certificates per registered domain
  per 7 days across all accounts, 5 per exact set of names per 7 days, 5
  authorization failures per name per account per hour; renewals through
  ARI are exempt. Default lifetime drops to 64 days in February 2027 and 45
  days in February 2028.

### Options considered

Who issues certificates:

1. **On-demand TLS with `ask` answered by the API.** One static catch-all
   site; certificates only for names that are visited. Every handshake with
   an unknown server name calls the API, the first visitor waits for
   issuance and gets a TLS error if it fails, and Caddy does not document
   whether `ask` is consulted again before a renewal.
2. **On-demand TLS with `ask` answered by `sakala-edge` from its table.** No
   API load and works during an API outage, but adds a listening port to a
   service that has none, and keeps the first-visitor wait.
3. **One explicit site per verified domain, rendered by `sakala-edge`, with
   certificates managed by Caddy.** The Edge already reloads Caddy whenever
   the table changes and knows the exact list. No issuance oracle;
   certificates are obtained when a domain becomes active; a removed domain
   stops being renewed because its site is gone. Costs a larger reload.
4. **DNS-01 through a delegated `_acme-challenge` CNAME** into a Sakala
   zone. The only way to wildcard custom domains or a certificate before
   the DNS switch, at the cost of one more record per user and the
   Cloudflare token answering for tenant names.
5. **A managed product** such as Cloudflare for SaaS. Little to operate, but
   proprietary, unavailable to self-host operators (ADR-017), priced per
   hostname, and it would make Cloudflare a processor of project traffic.

How the application sees the host:

1. **The Edge rewrites `Host` to `<slug>.sakala.app`** and passes the
   original in `X-Forwarded-Host`. No Agent change, but applications that
   build URLs from `Host` redirect visitors to the Sakala address, and
   frameworks that compare `Origin` with `Host` for CSRF reject forms.
2. **The node router knows custom domains as extra site addresses** of the
   project, so the application receives the original `Host`.

What the user points at Sakala:

1. **A and AAAA records with the edge addresses.** Every address change or
   added Edge would require every user to edit DNS, and a record left on a
   reused address is a takeover path.
2. **A CNAME to `<slug>.sakala.app`.** Resolves today, but breaks when the
   project domain moves, as it did from `run.sakala.dev` in November 2026.
3. **A CNAME to a per-project target** such as `<id>.edge.sakala.app`.
   Allows steering each project to a region later without user changes;
   random names are harder to support over chat, and there are no regions
   yet.
4. **A CNAME to one stable name, `edge.sakala.app`.**

### Decision

Certificate option 3, host option 2, target option 4, with TXT ownership.

- **Ownership.** A custom domain belongs to a project. Adding one creates a
  `pending` claim with a 128-bit random token for that claim only. The user
  publishes `_sakala.<domain>` TXT `sakala-verify=<token>`. The TXT record
  sits on its own label because a CNAME cannot share a name with any other
  record. Several claims for the same name may be pending at once, so
  nobody can lock a domain by claiming it first; the first to verify wins,
  enforced by a partial unique index on verified names. A name verified on
  any project is refused with `409`.
- **Pointing.** CNAME only, as decided by the maintainer. A subdomain needs a
  CNAME chain that reaches `edge.sakala.app` (staging:
  `edge.staging.sakala.app`); an `A` record with the edge address is
  refused, because it breaks when the address changes. An apex domain needs
  a DNS provider with CNAME flattening, ALIAS, or ANAME: the check accepts a
  CNAME to the target or, for a flattened answer, every A and AAAA address
  of the domain being one of the addresses `edge.sakala.app` resolves to at
  that moment. A literal `A` record with the same address cannot be told
  apart and is accepted with a warning in the Console. Users whose provider
  cannot flatten use `www` and redirect the apex at their provider. The
  Console never shows Sakala's IP addresses.
- **Why a CNAME.** It does not hide the edge address; the target resolves to
  it, as `*.sakala.app` does today. The reasons are that Sakala can move or
  add Edge hosts by changing one record it controls, users make fewer
  mistakes copying a name than an address, and no user DNS points at an
  address Sakala may give up. `edge.sakala.app` gets an explicit DNS-only
  record rather than relying on the wildcard, and `edge` joins the reserved
  project slugs.
- **Readiness.** A domain becomes `verified` only when ownership (TXT),
  pointing (CNAME or flattened addresses), and CAA (no record forbidding
  Let's Encrypt) pass together. Checking the pointing before the route goes
  live keeps Caddy from requesting certificates for names whose traffic
  still goes elsewhere, which would only fail validation. Checks query the
  domain's authoritative name servers, so a cached negative answer does not
  delay a user who checks too early. Pending claims are checked every minute
  for 30 minutes and on demand, then every 15 minutes, and become `failed`
  with a reason after 72 hours.
- **Re-checks and disabling.** Verified domains are re-checked every 6
  hours. Any result other than a pass starts a clock; a pass clears it. At
  24 hours the workspace owners and the person who added the domain get an
  email; at 72 hours the domain becomes `disabled`, its routes are removed,
  and they get a second email. Disabled domains are re-checked daily for 30
  days and return to `verified` on their own when DNS is right again. A
  domain is never deleted automatically. Another project may claim a
  disabled name with its own token; the old claim then becomes `released`
  and its owners are told. All durations are configurable.
- **Edge.** The route table gains a separate `custom_routes` array (with its
  own expected minimum) that older `sakala-edge` versions ignore. A domain
  is listed while verified and its project is not deleted; without a
  workload its upstream list is empty and the site answers with the same
  not-found page as the wildcard. `sakala-edge` renders one site per domain
  into its own include file, validated separately so a bad custom route
  never holds back project routes. The site trusts no proxy, so forwarded
  headers are overwritten as on `*.sakala.app`.
- **TLS.** Caddy on the Edge host manages each custom site's certificate
  through HTTP-01 or TLS-ALPN-01, with Let's Encrypt as the only, explicit,
  issuer. Certificates live in Caddy's storage on that host and are not
  backed up, because reissuing is cheaper than restoring. The global
  `acme_dns` option is replaced with explicit `tls { dns cloudflare ... }`
  blocks in the sites that use it before any custom domain is served. Sakala
  adds no HSTS header to custom domains; an application's own HSTS passes
  through unchanged.
- **Node router.** Every command that writes a project route (`DeployProject`,
  `WakeProject`, `RestartProject`, `SleepProject`) carries the project's
  current `custom_domains`, and a new `UpdateProjectDomains` rewrites the
  route without a redeploy. The Agent refuses a custom domain under a
  platform suffix or already present in another project's route file, and
  counts requests to custom hosts toward the project's idle-sleep traffic.
  Nodes advertise the `custom-domains` capability; the protocol revision is
  unchanged.
- **Removal.** Deleting a domain or its project removes the Edge site within
  about 10 seconds and the router entry on the next command. The name can
  then be claimed elsewhere, again only with TXT. `<slug>.sakala.app` keeps
  working throughout.
- **Quota.** A new limit profile field, `max_custom_domains`, counts every
  claim that is not deleted, pending included. Null follows a global
  default.
- **Who may change domains.** The roles that may update the project; viewers
  can read the records. Sakala admins can disable a domain with a reason,
  recorded in the audit log.

### Maintainer decisions (2026-11-25)

- The core team implements custom domains in full; the issue is no longer
  open to outside contributors.
- CNAME only in v1. Sakala never asks users to publish A or AAAA records
  with its addresses. Subdomains use a CNAME to a stable target; apex domains
  only through CNAME flattening, ALIAS, or ANAME, verified by the resolved
  addresses; otherwise `www` with a redirect at the user's provider. The TXT
  token stays required.
- **Default quota:** 1 domain per workspace on hosted; an admin can set 0
  per limit profile.
- **TXT record:** stays required and is re-checked with the CNAME every 6
  hours.
- **Grace period:** warn at 24 hours, disable at 72 hours, reactivate
  automatically for 30 days; never deleted automatically.
- **Certificate path:** explicit sites per domain at the Edge (option 3), not
  on-demand TLS with an `ask` endpoint.
- **Privacy notice:** the Let's Encrypt recipient joins the version planned
  for managed Valkey; production custom domains wait for it to take effect.
- **Port 80:** checked on 25 November 2026; both the staging and the
  production origin answer on port 80 from the internet.
- **Slug `edge`:** `edge.sakala.app` and `edge.staging.sakala.app` already
  have A records, so the API reserves the project slug `edge`.

### Consequences

- One more strong dependency for visitors of a custom domain: the user's own
  DNS. Let's Encrypt, the API, and the DNS checker are weak dependencies,
  because issued certificates and the Edge snapshot keep serving.
- The domain name goes to Let's Encrypt and appears in public Certificate
  Transparency logs. That is a new recipient outside Indonesia, so the
  privacy notice needs a new version before production.
- Many custom subdomains under one registered domain share Let's Encrypt's
  50 new certificates per week, including the owner's own certificates.
  Classes using campus subdomains should keep `<slug>.sakala.app`.
- Each table change reloads Caddy with one site per custom domain. The
  reload time is measured on staging; a sustained reload above about 2
  seconds, or more than about 1,000 domains, reopens certificate option 2.
- A second Edge (stage 6 of the roadmap) needs shared certificate storage,
  because an ACME challenge can reach an Edge that did not start the order.
- No wildcard custom domains and no certificate before the DNS switch; a
  move from another host has a short gap of the old record's TTL plus up to
  about a minute.
- Users behind Cloudflare's proxy (orange cloud) must switch it off for the
  domain in v1; the check reports the addresses as pointing elsewhere.
- Self-host stays as it is in v1. Its existing `ask` site would cover custom
  domains once the router knows them, through one catch-all on-demand site.

### Plan

1. **Deployment.** Replace the global `acme_dns` with per-site `tls` blocks
   and prove on staging that existing certificates are reused; add the
   static custom-domain site file and the empty include; create
   `edge.sakala.app` and `edge.staging.sakala.app`.
2. **Agent.** `custom_routes` rendering in `sakala-edge`; the
   `custom-domains` capability, `custom_domains` on route-writing commands,
   `UpdateProjectDomains`, and traffic counting in the Agent.
3. **API.** Domain claims, checks, re-checks, notices, quota, admin disable,
   and `custom_routes`, behind `SAKALA_CUSTOM_DOMAINS_ENABLED`, off by
   default.
4. **Console.** A Domains panel in project settings that explains apex and
   subdomains differently, with copyable records, status, and reasons.
5. **Landing.** A user guide for two or three DNS providers common among
   students, and the privacy notice.
6. **Staging** with a real test domain (subdomain, flattened apex, removed
   TXT and CNAME, sleep and wake, replicas, deletion, API outage), then
   production after stage 0 of the roadmap and the privacy notice.

## ADR-025 — Campus Email Verification for Personal Workspaces

**Status:** Accepted (14 December 2026). Turned on for `sakala.dev` on
14 December 2026 (`SAKALA_CAMPUS_VERIFICATION_ENABLED=true`) once
`privasi-v4` took effect, with `.ac.id` suffix, an active cap of 20
accounts, and the `"Kampus terverifikasi"` limit profile (1 database,
256 MB) installed. Drafted 2026-11-30.

### Context

Managed databases, buckets, and Valkey stores have a default quota of 0 on
hosted Sakala. Only workspaces with a limit profile set by an admin can
create them (ADR-020, ADR-021, ADR-023). Interns from a university asked for
a personal database each, and opening the default quota to every account
would hand the shared runtime node to anyone who signs up. Proof of a campus
email address, as student programmes elsewhere use it, gives the first
audience of Sakala Learn a little more capacity without opening it to all.

Facts that shape the design (observed on 2026-11-30 unless marked):

- **A limit profile is one whole row per workspace.** A workspace has one
  `limit_profile_id`; fields left empty follow the global default, except
  the five base limits (projects, running containers, concurrent
  deployments, memory, CPU), which are required.
- **The profile is read in SQL as well as in PHP.** Idle sleep groups
  workspaces by `limit_profile_id` in a query, so a profile computed only
  when limits are read would be wrong there.
- **Lower limits do not undo what exists, except for database storage.** A
  sweep runs every minute and locks every database of a workspace at or
  above its storage quota (the role turns `NOLOGIN`, nightly backups keep
  running) and unlocks them when the quota rises again. With the production
  default of 0 MB, a workspace that loses its profile has its databases
  locked within a minute, and nothing is deleted.
- **Valkey and buckets have no quota lock.** A Valkey store is locked only by
  an admin or a suspension; a bucket relies on the node's hard quota.
- **Valkey budget.** A store takes `maxmemory` plus 64 MB from the node
  budget. The production budget of 384 MB minus the two planned 64 MB pilot
  stores leaves 128 MB: room for one 32 MB store.
- **PostgreSQL connections.** The production instance allows 50
  connections with 3 reserved, has 512 MB of memory, and every tenant
  database gets `CONNECTION LIMIT 5`. The current pilot can use up to 20 of
  the remaining 47.
- **Email verification today uses GET links** that apply the change when
  opened. Mail security scanners at universities may open such links on
  their own. Accounts created through GitHub get a verified email from
  GitHub, which does not prove the person still holds that address.
- **The Public Suffix List is already shipped** with the API for custom
  domains; `ac.id` and `sch.id` are ICANN suffixes in it.

### Options considered

What proves the address:

1. **A signed link**, like email verification today. Familiar, but a scanner
   opening the link verifies an account for whoever typed the address.
2. **A link to a Console page with a confirm button** (POST) for the same
   signed-in account. Safe against scanners, but fails when the email is
   opened on a device that is not signed in.
3. **A 6-digit code typed in the Console.** Safe against scanners and works
   across devices; needs attempt limits.
4. **Sign-in with the campus Google or Microsoft tenant.** Strong signal,
   but needs an OAuth app per provider and does not cover campuses on other
   mail systems.

Where the profile lives:

1. **Computed when limits are read** from the account's verification. No
   change to stored profiles, but wrong for idle sleep, which reads profiles
   in SQL, and invisible in the admin pages.
2. **Written to `limit_profile_id`**, like an admin profile, with a column
   recording who set it.

Which address:

1. **Only the account's primary email.** Many accounts come from GitHub with
   a personal address, and changing the primary email would change the
   campus status.
2. **A separate campus address per account**, which may be the same as the
   primary email.

### Decision

Proof option 3, profile option 2, address option 2.

- **Who.** An account verifies one campus address. The address matches when
  its host, parsed against the ICANN section of the Public Suffix List, has
  a public suffix in `SAKALA_CAMPUS_EMAIL_SUFFIXES` (`ac.id` on hosted,
  empty by default) and a registrable domain above it. The registrable
  domain identifies the institution, so `mhs.example.ac.id` and
  `student.example.ac.id` are one institution. An entry may also be a
  registrable domain, so a self-hosting campus can accept only its own.
- **Proof.** A 6-digit code sent to the address, valid 30 minutes, at most 5
  attempts, stored as an HMAC. The email holds fixed text only, never a name
  or other text an account controls. A primary email under `.ac.id` is
  offered as a suggestion, and a code is still sent.
- **One address, one account.** A partial unique index on the canonical
  address (local part without `+tag`) covers verified claims and claims in
  their grace period. Several pending claims may exist for one address, so
  nobody can lock out the owner by claiming first. When the address is held
  by another account, the API answers the same `202`, sends no code, and
  tells the address that it is in use.
- **Benefit.** A normal limit profile marked with
  `limit_profiles.automatic_grant = 'campus_email'`, applied to the
  account's personal workspace. Admins edit its values like any profile.
  The base limits become nullable so the profile can follow the defaults of
  an ordinary account. Team workspaces are never touched.
- **Admin profiles win.** `workspaces.limit_profile_source` records `admin`
  or `institution`. Verification applies the campus profile only to a
  workspace without a profile; expiry removes it only when its source is
  `institution`; an admin removing a profile from a verified account puts
  the campus profile back. Existing profiles are marked `admin` by the
  migration.
- **Validity.** 12 months, renewable from 60 days before. Reminders go to
  the account and campus addresses 30 and 7 days before. At expiry a
  30-day grace period starts with the profile still applied; at its end the
  profile is removed, the existing sweep locks the databases, and the owner
  is told that nothing was deleted and that verifying again unlocks them.
  Releasing a verification by choice starts the same grace period, and the
  address stays unavailable to other accounts until it ends. An admin may
  revoke a verification for abuse, with a reason, which removes the profile
  at once.
- **Capacity.** `SAKALA_CAMPUS_VERIFICATION_MAX_ACTIVE` caps verified and
  grace claims; a full cap refuses new requests before any email is sent,
  and admins are told at 80 %. Renewals are not refused.
- **Abuse controls.** Admins can block a host suffix (for example a
  subdomain whose mailboxes anyone can create) and are told when one
  institution gains more than 10 verifications in 24 hours. Codes are rate
  limited per account, per address, per institution, and per day overall,
  so a flood cannot use up the email quota that password resets share.
  Audit events record account IDs and the institution domain, never the
  address.
- **Flag.** `SAKALA_CAMPUS_VERIFICATION_ENABLED`, off by default. The campus
  profile is created by an explicit command, so a self-hosted installation
  never gets one by accident.

### Consequences

- The binding limit is PostgreSQL connections, not disk. Twenty databases
  at five connections each could reach 100 against 27 left after the
  pilot; typical use is far lower because idle projects sleep, but a class
  deadline could exhaust connections for every tenant. The cap starts small
  and rises only after peak connections are measured.
- Valkey and buckets are not part of the campus profile until their budgets
  allow it; adding them later needs a quota lock for both.
- Graduates whose campus keeps their mailbox pass renewal. Renewal proves
  the mailbox still works, not that the person is still enrolled.
- Two aliases of one mailbox can verify two accounts; the cap bounds the
  effect.
- Locked databases keep using disk. No automatic deletion in this version;
  admins review databases locked for more than 90 days and email the owner
  14 days before any deletion.
- New personal data (campus address, institution, dates) needs a privacy
  notice version before production.
- Schools extend the same table: a teacher's `.sch.id` address or a TXT
  record on the school's domain (the ADR-024 checker) grants a school team
  workspace rather than a personal profile. Students under 18 need a legal
  answer on consent before that design.

### Open questions (owner: maintainer)

- Profile contents (proposed: 1 database, 256 MB in total, no Valkey or
  buckets, other limits as an ordinary account).
- Cap on active verifications (proposed: 20 in production, 5 on staging).
- Whether all `.ac.id` domains qualify (proposed: yes, with the cap and a
  block list).
- Proof by code instead of a link (proposed: code).
- Grace period and locked-database review (proposed: 30 days; review after
  90 days locked).
- Privacy notice version (proposed: the version planned for managed Valkey
  and custom domains, if its text is still open; otherwise the next one).

### Plan

1. **API.** Claims, matching, code delivery and confirmation, the profile
   source column, the daily sweep for reminders, grace, and removal, admin
   revoke and block list, behind the flag.
2. **Console.** A Campus tab in account settings, a step from the database
   page when the quota is 0, and admin views for claims and domains.
3. **Landing.** A short guide and the privacy notice.
4. **Staging** with email written to the log, an accelerated expiry, the
   cap, the block list, admin-profile precedence, and team workspaces left
   alone; production after the privacy notice takes effect, with one intern
   testing delivery to a real campus mailbox.

## ADR-027 — Runtime Log Search and Uptime Notifications

**Status:** Accepted (29 December 2026). Turned on for `sakala.dev` on
29 December 2026 at 08.00 WIB (`SAKALA_RUNTIME_LOG_SEARCH_ENABLED=true`,
`SAKALA_UPTIME_ALERTS_ENABLED=true`, and a 60-second check interval on the
Agent), once `privasi-v5` took effect. That day the maintainer used log search
in the production Console; the uptime emails had been sent on staging only.
Drafted 2026-12-05, when the maintainer followed the design's recommendation
on every open question (recorded below).

### Context

Once a deploy succeeds, two things are hard to see: what the running
application printed a few days ago, and whether it still answers.

Facts that shape the design (read from `main` on 2026-12-05: API v0.13.1,
agent v0.20.0, Console v0.14.0):

- **Runtime logs disappear early.** A live deployment has the terminal status
  `succeeded`, and the daily prune deletes every log line of a terminal
  deployment that finished more than 7 days ago. An application deployed 8
  days ago therefore has no logs at all, including yesterday's.
- **Runtime logs share the deploy budget.** The Agent ships a running
  container's output, each line prefixed `[runtime] `, under the deploy
  command, which has a 10 MB lifetime log budget. Once it is used up, the API
  answers `422`, the Agent stops sending for good, and runtime logs stop
  until the next deploy.
- **Followers do not come back.** The Agent attaches a log follower at deploy
  and at its own startup only. After a sleep and wake, a restart, or a
  replica restore, runtime logs stop.
- **Search happens in the browser**, inside one deployment's loaded lines.
- **Nothing checks a running application over HTTP.** Readiness sends one
  `GET /` at deploy and wake. A container that exits is reported through the
  heartbeat and emailed once (`app_crashed`), but an application that keeps
  running while answering `502` or hanging is invisible.
- **The notification pieces exist**: categories with per-user bell and email
  preferences, emails coalesced per recipient, project, and kind over 30
  minutes, and one-click unsubscribe.
- **Scale.** About 20 projects produce runtime logs. Assuming 5,000 lines of
  160 bytes per project per day and about 650 bytes per stored row with
  indexes, 7 days of logs take about 0.46 GB, and about 2.4 GB if every
  project hits the daily budget below.

### Options considered

Where runtime logs are stored and searched:

1. **The existing `deployment_logs` table**, with a `project_id` and a
   `runtime` column, two partial indexes, rolling retention per line, and a
   case-insensitive substring search bounded by project and time window under
   a statement timeout.
2. **A partitioned table** per day: two copies of each line during the move,
   and a job that creates partitions.
3. **Logs kept on the node**, searched by an Agent command: slow, lost on
   every redeploy, and a second path for personal data.
4. **Loki or Elasticsearch**: one more service to run, secure, and back up,
   for a worst case of about 2.4 GB and a substring query inside one project.

Where the uptime check comes from:

1. **The Agent**, from inside the node through the router container, with the
   readiness rule, reporting in its heartbeat; the API keeps the state.
2. **The control plane opening the public URL**: counts as traffic, so
   applications never sleep, and one Edge outage would email every owner.
3. **Passive signals** such as 5xx rates or restarts: too many false
   positives.

### Decision

Log option 1 and uptime option 1, each behind its own flag:
`SAKALA_RUNTIME_LOG_SEARCH_ENABLED` and `SAKALA_UPTIME_ALERTS_ENABLED`, both
off by default. While the search flag is off, the endpoint answers `404`, and
retention and log budgets are byte-for-byte as before. While the uptime flag
is off, probes in the heartbeat are validated and ignored, and the endpoint
answers `404`.

**Runtime log search**

- **What a runtime line is.** A line of a `DeployProject` command whose
  `process` is not `job` and whose message starts with `[runtime] `. The
  prefix is a wire contract, pinned by an Agent test. The API fills
  `project_id` and `runtime` at ingest whether the flag is on or off, with no
  backfill.
- **Search.** `GET /api/v1/app/projects/{project}/runtime-logs`, for owners,
  members, viewers, and admins. A case-insensitive literal substring of up to
  200 characters; a window of 24 hours by default and at most 7 days; filters
  for stream, process (`web` or a worker), and deployment; newest first with
  a keyset cursor, 100 lines per page by default and 200 at most. The query
  runs under `SET LOCAL statement_timeout` (5,000 ms); a timeout answers
  `422 LOG_SEARCH_TOO_BROAD` with a suggested 24-hour window. Each user may
  search 30 times per minute.
- **Retention.** Each runtime line is deleted when its `recorded_at` is older
  than the log retention (`SAKALA_LOG_RETENTION_DAYS`, 7 days), whatever the
  status of its deployment. The terminal-deployment rule gains
  `AND NOT runtime`, so build, release, and job logs keep the earlier rule.
- **Daily budget.** 4 MB (4,194,304 bytes) per project per UTC day, web and
  workers together (`SAKALA_RUNTIME_LOG_DAILY_BYTES`). Lines over it are
  acknowledged with `200` and dropped, never refused with `422`, because the
  Agent stops a reporter for good after a `422`. Once a day per project, the
  API stores one `system` line saying the budget is reached until 07.00 WIB.
  Build, release, and job lines keep the 10 MB budget per command.
- **Agent.** `DeployProject.log_bounds.runtime_max_bytes_per_day` carries the
  budget while the flag is on. An Agent with the `runtime-log-window`
  capability gives each follower its own reporter for the same command, with
  no lifetime budget and a local guard per UTC day, and keeps the value on a
  container label. An older Agent ignores the field.
- **Followers come back.** Not behind a flag, as a bug fix: each pass of the
  Agent's runtime health worker attaches a follower to every running workload
  container that has none, reading `docker logs --timestamps --since` right
  after the last line the previous follower sent, so each line arrives once.
  Startup recovery keeps `--tail 0`. A host clock that steps backwards can
  skip lines, never send them twice.
- **Console.** A sixth project tab, **Log**, shown only when
  `pilot-limits.runtime_log_search.enabled` is true.
- **Backups.** The nightly `pg_dump` keeps the `deployment_logs` table
  definition and leaves out its rows (`--exclude-table-data`). Logs are
  short-lived diagnostic data, and a 14-day backup would otherwise keep them
  for about 21 days instead of 7.

**Uptime notifications**

- **The check.** An Agent with `SAKALA_WORKLOAD_PROBE_INTERVAL_SECONDS` above
  0 (allowed: 15 to 120 seconds; staging and hosted use 60) advertises
  `workload-probes`. Each round sends the readiness request from the router
  container to each running web replica: `GET /` with
  `Host: container:port`, a 5-second read timeout, and the User-Agent
  `sakala-uptime`. A status below 500 means answering, and a deployment is up
  when one replica answers. At most 4 checks run at once, and a round ends
  within its interval. Inconclusive results are left out: a failed
  `docker exec`, a missing tool or router, a project command in progress, or
  a replica that started less than 30 seconds ago or is restarting. The
  request does not pass the router's HTTP listener, so it does not count as a
  visit and applications still sleep.
- **Reporting.** Results travel in `metadata.workloads.probes`, at most 200
  items, only in the first heartbeat after a round, and are never stored in
  the node's metadata. Individual results are not stored; the API keeps one
  state row per project and one row per incident.
- **Which checks count.** Only checks of the active deployment from the node
  that serves it, while the project is active, running, and not deploying.
  Otherwise the project is not monitored, and an open incident closes
  without an email. A static site that the node serves as files, without a
  container, is not checked either. A round with at least 4 checks of which half or more
  failed is ignored as a node or router problem, and the API logs
  `uptime.platform_guard`.
- **State.** 3 failed checks in a row turn the status to down and open an
  incident from the first failure (`SAKALA_UPTIME_FAILURES_BEFORE_ALERT`); 2
  answered checks in a row turn it back up
  (`SAKALA_UPTIME_SUCCESSES_BEFORE_RECOVERY`). Without a counted check for
  300 seconds (`SAKALA_UPTIME_STALE_AFTER_SECONDS`, never below 300, that is
  2.5 times the 120-second maximum interval) the project is no longer
  monitored. Ended incidents are deleted after 30 days.
- **Notices.** A new category, `project_uptime`, with bell and email on by
  default. The bell goes to owners and members. The `app_unreachable` email
  goes to owners and to the person who requested the active deployment while
  they can still deploy it. A crash the Agent has reported is not monitored,
  because the heartbeat applies its crash report before its checks, so no
  `app_unreachable` goes out while it lasts. An application that stops
  answering before it counts as crashed can get `app_unreachable` before
  `app_crashed`, and once the Agent stops reporting the crash, one that still
  fails its checks gets `app_unreachable` as a new problem.
  `app_recovered` is emailed only when the down email reached
  at least one recipient. Emails are coalesced over 30 minutes and use fixed
  text; the application's response body is never stored or emailed.
- **Reading.** `GET /api/v1/app/projects/{project}/uptime` for owners,
  members, viewers, and admins, and an **Uptime** card on the Console's
  **Metrik** tab with the last 7 days of incidents.
- **Probe lines.** Search leaves out lines that contain `sakala-uptime`
  unless `include_probes=1` is asked for.

### Consequences

- The last 7 days of an application's runtime output are searchable however
  old its deployment is, up to 4 MB per day, and logs no longer stop after a
  sleep, wake, or restart.
- Lines over the daily budget are lost, and the Agent cannot tell, because
  the acknowledgement could not grow. The Console shows the day's use and the
  number of dropped lines.
- Containers deployed before the flag was on, or by an older Agent, keep the
  10 MB lifetime budget until they are redeployed. The user guide asks for one
  redeploy.
- Turning the search flag off after it was on leaves deployments created
  while it was on without a lifetime budget on the Agent and with one on the
  API; their logs stop at 10 MB until they are redeployed.
- Ingest still costs one insert, one sequence update, and one broadcast per
  line, about 1.2 lines per second typical and 6 at the budget.
- Viewers read runtime logs, as they already read deployment logs. Admin log
  reads are still not recorded in the audit trail.
- A restore from backup brings back no logs.
- An application that answers `/` with a 4xx status counts as up. A custom
  check path is later work.
- An application that logs every request gets about one extra line per
  minute; it is hidden from search, and still counts toward the budget.
- At most one down email and one recovery email per recipient per incident,
  at most two of each per hour for a flapping application, and none for an
  outage on Sakala's side that trips the guard.
- Rolling the Agent back stops the checks; the projects become not monitored
  after 300 seconds, and followers again stop after a wake or restart.

### Decided on 5 December 2026 (maintainer)

The maintainer followed the recommendation on every question:

1. The privacy notice change ships with the next version, together with
   Sakala Learn; if that version slips past about 21 December 2026, logs and
   uptime get a version of their own.
2. The runtime log budget is 4 MB per project per UTC day, as global
   configuration.
3. `deployment_logs` rows are left out of the nightly backups.
4. A new notification category, `project_uptime`, with email on by default.
5. Email goes to owners and the requester; members get the bell.
6. The recovery email is sent only after a down email.
7. Alert after 3 failures at a 60-second interval, recover after 2 answers,
   coalesce over 30 minutes; all configurable.
8. The check is `GET /` with the readiness rule; a custom path comes later.
9. The User-Agent is `sakala-uptime`, and its lines are hidden from search by
   default.
10. No pg_trgm index unless the measured latency targets are missed.
11. Viewers can search.
12. Auditing admin log reads is a separate item.
13. **Log** is a sixth project tab behind the flag.
14. The Agent side ships in the next Agent release after v0.20.0.

### Revisit triggers

- Live log rows pass 20 GB, the measured p95 of a 7-day search passes 2
  seconds, or more than about 100 projects produce logs: add pg_trgm first,
  then consider partitions or a log store. The targets are a p95 under 300 ms
  for 24 hours and under 2 seconds for 7 days.
- Users report alerts for applications that were fine, or the platform guard
  fires often: revisit the thresholds and the guard.
- Users need a check on a path other than `/`, or for workers.

### Plan

No dates; each step starts after the previous one.

1. API, Agent, and Console changes behind the flags, merged after the API
   v0.14.0 and Console v0.15.0 tags.
2. An Agent release with `runtime-log-window`, the follower fix, and
   `workload-probes`.
3. Deployment repository: both flags on and a 60-second check interval on
   staging, and log rows left out of backups, merged after the API release.
4. Staging checks: real log volume, followers after sleep and restart, the
   budget with a small value, search latency over 182,000 rows, retention of
   a live deployment, the uptime cases (a toggled `500`, sleep, stop, deploy,
   crash, router down, flapping), notification settings, and heartbeat size.
5. The user guide and the privacy notice version; then both flags on in
   production with permission, and users asked to redeploy once.
