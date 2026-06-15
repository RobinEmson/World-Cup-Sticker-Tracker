# IIS Deployment Guide

## Prerequisites (on the server)

- [.NET 10 Hosting Bundle](https://dotnet.microsoft.com/download/dotnet/10.0) — installs runtime + IIS module. Run `iisreset` after.
- [IIS URL Rewrite Module](https://www.iis.net/downloads/microsoft/url-rewrite)
- Node.js 18+ (on whichever machine you build the frontend)
- Microsoft SQL Server (2016 or later)

> **Note:** If IIS uses Shared Configuration, disable it before installing the Hosting Bundle, then re-enable it after.

---

## Step 1 — Build the backend

On your dev machine, in the `Backend` folder:

```bash
dotnet ef migrations add InitialCreate   # first time only
dotnet publish -c Release -o ./publish
```

Copy everything in `Backend/publish/` to your IIS folder, e.g. `C:\inetpub\panini-tracker-backend\`

---

## Step 2 — Configure the backend

Create `appsettings.Production.json` in the IIS folder (this file is gitignored):

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=PaniniTracker;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "your-long-random-production-secret-key-32-chars-min",
    "Issuer": "PaniniTracker"
  },
  "AllowedOrigins": "http://your-frontend-domain.local"
}
```

Or edit `appsettings.json` directly in the IIS folder (it won't be committed to git since it's in the publish output).

---

## Step 3 — Set up the API site in IIS

1. Create a folder: `C:\inetpub\panini-tracker-backend\` and copy publish files there
2. Create a `logs\` subfolder inside it
3. In IIS Manager → **Application Pools** → **Add Application Pool**:
   - Name: `PaniniTrackerPool`
   - .NET CLR Version: **No Managed Code**
4. Set the app pool **Identity** to an account with SQL Server access (e.g. a Windows service account or `Administrator`)
5. In IIS Manager → **Sites** → **Add Website**:
   - Site name: `PaniniAPI`
   - App pool: `PaniniTrackerPool`
   - Physical path: `C:\inetpub\panini-tracker-backend\`
   - Binding: your hostname or port

---

## Step 4 — Build the frontend

On your dev machine, in the `Frontend` folder:

Create `.env.production`:
```
VITE_API_URL=http://your-api-domain.local/api
VITE_USE_MOCK=false
```

Then:
```bash
npm install
npm run build
```

Copy everything in `Frontend/build/` to your IIS folder, e.g. `C:\inetpub\panini-tracker-frontend\`

---

## Step 5 — Set up the frontend site in IIS

1. Copy `Frontend/build/` contents to e.g. `C:\inetpub\panini-tracker-frontend\`
2. Create a `web.config` file in that folder:

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

3. In IIS Manager → **Sites** → **Add Website**:
   - Site name: `PaniniFrontend`
   - Physical path: `C:\inetpub\panini-tracker-frontend\`
   - Binding: your frontend hostname or port

---

## Step 6 — First run

Start both IIS sites. On first startup the backend automatically:
- Creates the `PaniniTracker` database
- Runs migrations
- Seeds all 992 stickers
- Creates the default admin account (`admin` / `Admin123!`)

Verify the API is running by visiting:
```
http://your-api-domain/api/stickers/leaderboard
```
You should get a `401 Unauthorized` response (correct — the endpoint requires login).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| 500.30 on startup | Check Event Viewer → Application for the real error |
| App pool keeps stopping | Check identity has SQL Server access; check Event Viewer |
| CORS error in browser | Check `AllowedOrigins` in `appsettings.json` exactly matches the frontend URL including `http`/`https` |
| Blank page on frontend | Make sure `web.config` with URL Rewrite rules is in the frontend folder |
| 502.5 Bad Gateway | .NET 10 Hosting Bundle not installed, or `iisreset` not run after install |
| Hosting Bundle won't install | Disable IIS Shared Configuration first, install bundle, then re-enable |
| Migration error on startup | Run the SQL below in SSMS to mark migration as applied |

**If you get "There is already an object named Stickers"** — the tables exist but the migration history is missing. Run in SSMS:

```sql
USE PaniniTracker;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES ('20260615104047_InitialCreate', '10.0.7');
```
