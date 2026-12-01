<!--
Deployment guide for Stronger Communities Studio (this Postiz fork).
Explains the files next to it: deploy/railway/* (Railway services),
apps/frontend/vercel.json (Vercel project), deploy/railway.env.example and
deploy/vercel.env.example (all variables).
-->

# Deploying Stronger Communities Studio

| Piece                                                   | Where                                            | Config                                                   |
| ------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------- |
| Frontend (`apps/frontend`, Next.js)                     | Vercel                                           | `apps/frontend/vercel.json`, `deploy/vercel.env.example` |
| Backend API (`apps/backend`, NestJS)                    | Railway service `backend`                        | `deploy/railway/backend.railway.toml`                    |
| Worker (`apps/orchestrator`, Temporal worker)           | Railway service `orchestrator`                   | `deploy/railway/orchestrator.railway.toml`               |
| Temporal server 1.28 (SQL visibility, no Elasticsearch) | Railway service `temporal`                       | `deploy/railway/temporal.railway.toml`                   |
| PostgreSQL                                              | Railway database `Postgres`                      | app DB + `temporal` + `temporal_visibility`              |
| Redis                                                   | Railway database `Redis`                         |                                                          |
| Media                                                   | Cloudflare R2 bucket `strongercommunities-media` |                                                          |

Domains: `app.strongercommunities.studio` (Vercel) and `api.strongercommunities.studio`
(Railway). They must share the parent domain because the login cookie is set on
`.strongercommunities.studio`. `*.vercel.app` + `*.up.railway.app` cannot log in.

Variables for every service are listed, with comments, in
[`railway.env.example`](./railway.env.example) and [`vercel.env.example`](./vercel.env.example).

## 1. Cloudflare R2

1. Create the bucket `strongercommunities-media`.
2. Bucket > Settings > Public access: enable the **r2.dev** URL. Use it (no trailing
   slash) as `CLOUDFLARE_BUCKET_URL`.
3. Bucket > Settings > CORS policy. Browsers upload straight to R2 with presigned
   multipart URLs, so the app origin needs `PUT` and must be able to read `ETag`:

   ```json
   [
     {
       "AllowedOrigins": ["https://app.strongercommunities.studio"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

4. R2 > Manage API tokens > create an **Object Read & Write** token scoped to the
   bucket. Its Access Key ID / Secret go to `CLOUDFLARE_ACCESS_KEY` /
   `CLOUDFLARE_SECRET_ACCESS_KEY`; the account id to `CLOUDFLARE_ACCOUNT_ID`.

## 2. Railway

1. New project from this GitHub repository. Add **PostgreSQL** and **Redis**; keep
   their default names `Postgres` and `Redis` (the variable references use them).
2. Create three services from the same repository, named exactly `backend`,
   `orchestrator` and `temporal`. For each, Settings > Config-as-code > **Config file
   path**:

   - `backend` → `/deploy/railway/backend.railway.toml`
   - `orchestrator` → `/deploy/railway/orchestrator.railway.toml`
   - `temporal` → `/deploy/railway/temporal.railway.toml`

   Railway no longer accepts a config file path on newly created services (Config as
   Code is deprecated there). If the field is missing or refused, copy the settings from
   each toml into the service settings by hand (Dockerfile path, watch patterns,
   pre-deploy command, start command, health check path and timeout, restart policy).
   The production deployment was set up this way, so later edits to the toml files do
   not change it; change the service settings instead.

   Leave the Root Directory empty (the Dockerfiles build from the repository root).

3. Variables: Project Settings > Shared Variables gets section 1 of
   `railway.env.example` and is shared with `backend` and `orchestrator`; sections 2–4
   go on their own service. Generate `JWT_SECRET` and `ENCRYPTION_KEY` (commands in the
   file) and keep a copy of `ENCRYPTION_KEY` somewhere safe.
4. Networking: only `backend` gets a public domain, the custom domain
   `api.strongercommunities.studio` (Railway shows the CNAME target to add in DNS).
   `temporal` and `orchestrator` stay private.
5. Deploy order the first time: `Postgres`, `Redis` → `temporal` (wait for
   "Temporal server started" and the `default` namespace in its log) → `backend` →
   `orchestrator`. After that, a push to the deployed branch redeploys only the
   services whose watch patterns match.

What happens on each deploy:

- **Schema**: `backend` runs `pnpm run prisma-db-push` as its pre-deploy command
  (same mechanism upstream uses on start). It applies additive changes and fails the
  deploy, leaving the old version running, if a change would lose data.
- **Health checks**: `backend` must answer `/`; `orchestrator` must answer
  `/health/status`, which only returns 200 once it can talk to Temporal.
- **Temporal**: `auto-setup` creates/updates its two databases on the shared Postgres
  and registers the `default` namespace (24h retention). The backend adds the
  `organizationId`/`postId` search attributes at start. This only works because the
  Dockerfile sets `SKIP_ADD_CUSTOM_SEARCH_ATTRIBUTES=true`; see "Temporal search
  attributes" below. SQL visibility needs that one extra step, it is not fully
  zero-config.

### Temporal search attributes

Postgres visibility allows at most 3 `Text` search attributes per namespace.
`temporalio/auto-setup` creates two (`CustomStringField`, `CustomTextField`), and the
backend needs two more (`organizationId`, `postId`), so the backend fails at start with
`cannot have more than 3 search attribute of type Text`. New servers are fine: the
Dockerfile skips the pre-created ones. On a server that already ran without that
setting, remove them once (Railway CLI, from the repository's linked project), then
redeploy `temporal` and `backend`:

```bash
railway ssh --service temporal -- sh -c 'for a in CustomStringField CustomTextField; do temporal operator search-attribute remove --name $a --address $(hostname -i | cut -d" " -f1):7233 --namespace default --yes; done'
```

Nothing uses those two attributes in Postiz.

Temporal UI is optional and has no login. If you need it, add a service from the image
`temporalio/ui:2.34.0` with `TEMPORAL_ADDRESS=${{temporal.RAILWAY_PRIVATE_DOMAIN}}:7233`,
use it through a temporary Railway domain, and remove the domain afterwards.

Rough cost on Railway Hobby (usage-based): backend, orchestrator and temporal at
~300–500 MB RAM each plus Postgres and Redis come to roughly $15–30/month at
this traffic. Watch Usage in the first weeks.

## 3. Vercel

1. New project from this repository. **Root Directory**: `apps/frontend`, keep
   "Include files outside the root directory" on. Framework: Next.js.
   Install and build commands come from `apps/frontend/vercel.json` (pnpm 10.6.1 at the
   workspace root, then `next build` for the frontend only, with a 4 GB heap).
2. Settings > General > Node.js Version: **22.x**. Vercel only pins the major
   version; the repository targets 22.23.4.
3. Environment Variables: everything in `vercel.env.example`.
4. Domains: add `app.strongercommunities.studio`.

Sentry is optional. Without `SENTRY_AUTH_TOKEN` the build skips the source-map upload;
a failing upload only logs a warning (`errorHandler` in `apps/frontend/next.config.js`).

## 4. DNS (zone on Vercel)

| Name                                    | Type                                                      | Value                                          |
| --------------------------------------- | --------------------------------------------------------- | ---------------------------------------------- |
| `app`                                   | handled by Vercel when the domain is added to the project |                                                |
| `api`                                   | `CNAME`                                                   | the target Railway shows for the custom domain |
| `_railway-verify.api` (if Railway asks) | `TXT`                                                     | the value Railway shows                        |

## 5. First run

1. Open `https://app.strongercommunities.studio`. Registration is closed
   (`DISABLE_REGISTRATION=true`) but the very first account can always be created:
   that is the first administrator.
2. Mark that account as super admin in Postgres (Railway > Postgres > Data, or
   `railway connect Postgres`):
   `UPDATE "User" SET "isSuperAdmin" = true WHERE email = '<admin email>';`
3. Connect a Bluesky account (handle + app password) and publish a test post.

## Troubleshooting

- **Logged out right after login**: `FRONTEND_URL` and `NEXT_PUBLIC_BACKEND_URL` are
  not on the same parent domain, or one has a trailing slash.
- **Uploads fail in the browser**: R2 CORS is missing the app origin, `PUT`, or the
  `ETag` expose header.
- **Backend crashes with `cannot have more than 3 search attribute of type Text`**:
  the two default Text attributes still exist in Temporal. See "Temporal search
  attributes" above.
- **Orchestrator health check fails**: `temporal` is not up yet, or
  `TEMPORAL_ADDRESS` does not use `temporal.railway.internal:7233`.
- **Redis `ENOTFOUND`/timeouts**: `REDIS_URL` is missing `?family=0`.
