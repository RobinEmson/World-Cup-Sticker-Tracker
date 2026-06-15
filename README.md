# Panini World Cup 2026 Sticker Tracker

A full-stack web application to track your Panini FIFA World Cup 2026 sticker collection, compete with friends on a leaderboard, and monitor your progress nation by nation.

![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![SQL Server](https://img.shields.io/badge/SQL%20Server-2016+-CC2927?logo=microsoftsqlserver)

---

## Features

- Track all 992 stickers across 48 nations + special sections (FWC, Coca-Cola, Panini)
- Click stickers to toggle collected/not collected
- Progress bars per nation, group, and overall
- Leaderboard comparing all users
- JWT authentication with role-based access (Admin / User)
- Admin panel — create users, reset passwords, assign roles
- Each user sees only their own collection
- Mock mode for frontend development without a backend
- World Cup 2026 red/white/blue theme

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core 10 (C#) |
| Frontend | React 18 + Vite |
| Database | Microsoft SQL Server |
| Auth | JWT Bearer tokens |
| ORM | Entity Framework Core 10 |
| Hosting | IIS (with ASP.NET Core Module V2) |

---

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 18+](https://nodejs.org/)
- Microsoft SQL Server (any edition)
- [EF Core CLI](https://learn.microsoft.com/en-us/ef/core/cli/dotnet): `dotnet tool install --global dotnet-ef`

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/panini-tracker.git
cd panini-tracker
```

### 2. Configure the backend

Copy and edit the connection string and JWT key in `Backend/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=PaniniTracker;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "your-random-secret-key-at-least-32-characters",
    "Issuer": "PaniniTracker"
  },
  "AllowedOrigins": "http://localhost:3000"
}
```

> Never commit real credentials to git. Use `appsettings.Production.json` (which is gitignored) for production secrets.

### 3. Run the backend

```bash
cd Backend
dotnet ef migrations add InitialCreate
dotnet run
```

The API starts at `http://localhost:5000`. On first run it automatically creates the database, runs migrations, seeds all 992 stickers, and creates the default admin account.

### 4. Run the frontend

```bash
cd Frontend
cp .env.example .env.local   # then edit VITE_API_URL if needed
npm install
npm run dev
```

The app opens at `http://localhost:3000`.

### 5. Log in

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `Admin123!` |

> Change the admin password immediately after first login.

---

## Frontend Mock Mode

You can run the frontend without any backend or database:

```bash
# In Frontend/.env.local
VITE_USE_MOCK=true
```

All sticker data is simulated in-browser. Collected state persists in localStorage.

---

## IIS Deployment

See the full deployment guide in [DEPLOYMENT.md](DEPLOYMENT.md).

**Summary:**
1. Install [.NET 10 Hosting Bundle](https://dotnet.microsoft.com/download/dotnet/10.0) on the server
2. Install [IIS URL Rewrite Module](https://www.iis.net/downloads/microsoft/url-rewrite)
3. Publish backend: `dotnet publish -c Release -o ./publish`
4. Build frontend: `npm run build`
5. Create two IIS sites — one for the API, one for the React build folder
6. Set the API app pool to **No Managed Code**
7. Add the React Router `web.config` to the frontend site folder

---

## Sticker Sections

| Groups | Nations | Stickers each |
|---|---|---|
| Groups A–L | 48 nations | 20 |
| Special | FIFA World Cup History (FWC) | 19 |
| Special | Panini | 1 |
| Special | Coca-Cola (CC) | 12 |
| **Total** | | **992** |

Official Panini nation abbreviations are used (e.g. `ENG`, `BRA`, `CIV`, `BIH`).

---

## Default Admin Account

On first startup the app seeds a default admin:

| Username | Password |
|---|---|
| `admin` | `Admin123!` |

Change this immediately. Additional users are created via the Admin panel.

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| POST | `/api/auth/change-password` | User | Change own password |
| GET | `/api/stickers` | User | All stickers with collected status |
| POST | `/api/stickers/toggle` | User | Toggle a sticker |
| GET | `/api/stickers/stats` | User | Your stats |
| GET | `/api/stickers/leaderboard` | User | All users ranked |
| GET | `/api/users` | Admin | List all users |
| POST | `/api/users` | Admin | Create user |
| PUT | `/api/users/{id}` | Admin | Update user |
| POST | `/api/users/{id}/reset-password` | Admin | Reset password |
| DELETE | `/api/users/{id}` | Admin | Deactivate user |

---

## Contributing

Pull requests welcome. For major changes please open an issue first.

---

## Disclaimer

This project is not affiliated with or endorsed by Panini Group or FIFA.
"FIFA World Cup 2026" is a trademark of FIFA.
