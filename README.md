# Lovable Creative Beginning

start

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/976240e3-a779-4b6a-8569-8515edc6cfd7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

You need **Node.js** (with npm) and **Python 3.12+**. The UI runs at
[http://localhost:8080](http://localhost:8080) and the Django API at
[http://localhost:8000](http://localhost:8000). Use two terminals: one for the API, one
for the frontend.

Copy `.env.example` to `.env` at the repo root. Keep `VITE_USE_MOCKS=false` to talk to
Django; set it to `true` only for browser-local fixtures.

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_USE_MOCKS=false
```

### Linux / macOS

**Terminal 1 — Django API**

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

**Terminal 2 — frontend**

```sh
npm install
npm run dev
```

### Windows (PowerShell)

**Terminal 1 — Django API**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

If execution policy blocks the venv, run
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or call the interpreter
directly without activating:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_demo
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

`manage.py` also works from the repository root:

```powershell
.\backend\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

**Terminal 2 — frontend**

```powershell
npm install
npm run dev
```

If `npm install` fails with a TLS / certificate error, retry with:

```powershell
$env:NODE_OPTIONS="--use-system-ca"
npm install
npm run dev
```

### Demo accounts

`seed_demo` creates synthetic starter records, not Nyundo's real operational data. Every
seeded account uses password `DemoPass!234` (for example `owner@nyundo.demo`). Replace
these credentials and import verified company data before any production use.
