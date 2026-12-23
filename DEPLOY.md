# Deploy (MonsterASP.NET free plan, ASP.NET Core)

The site is deployed from this repository with the panel's **Git deploy → Build .NET app** type, so the host runs `dotnet publish` itself and only the compiled output goes to `/wwwroot`.

1. Control panel → Websites → create a website (free plan = one site per account), note the `*.runasp.net` address.
2. Website → **Git deploy**: repository URL `https://github.com/Shaker-Emad1/noventra-dental-os.git`, branch `main`, type **Build .NET app**, then **Enable Git deploy**.
3. **Pull latest** → **Build & publish**.
4. Website → **App settings** (or environment variables): `ADMIN_PASSWORD` = the clinic password (also kept in the vault), optional `DENTAL_DATA_DIR`.
5. Open the site: it redirects to `/login.html`. Sign in with `admin` + that password.
6. The SQLite file is created on first request at `App_Data/dental.db` inside the site root. Files that are not tracked by the repo are left untouched by later publishes, so the data survives redeploys.
7. Free plan serves HTTP only; HTTPS is enabled by a support ticket from the panel once the site is up.

Health check: `GET /api/health` returns `{"ok":true}`.
