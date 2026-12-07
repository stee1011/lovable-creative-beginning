# Nyundo Hardware Store

A hardware storefront and business management app with a React/Vite frontend and a Django REST
API backed by SQLite.

## Requirements

- Git
- Node.js 22 or newer and npm
- Python 3.12 or newer
- ngrok only if you want to test Safaricom Daraja callbacks

## First-time setup

Clone the repository and enter its folder:

```sh
git clone https://github.com/stee1011/lovable-creative-beginning.git
cd lovable-creative-beginning
```

### Start the backend

Run these commands in **Terminal 1**.

#### Linux

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

#### Windows PowerShell

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

If PowerShell prevents virtual-environment activation, either use the Command Prompt steps below
or allow scripts for this terminal only:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

#### Windows Command Prompt

```cmd
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\activate.bat
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000
```

Keep this terminal open while using the app. Django's API is available at
`http://127.0.0.1:8000/api/v1/`.

### Start the frontend

Open **Terminal 2** in the repository root (the folder containing `package.json`):

```sh
npm install
npm run dev
```

On Windows, run the same commands in PowerShell or Command Prompt. Keep this terminal open too.
Open **http://127.0.0.1:8080** in your browser. The frontend proxies API requests to the Django
server on port 8000, so no separate frontend API URL configuration is needed.

If `npm install` fails with a TLS/certificate error on Windows, try this in PowerShell and then
retry the install:

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
npm install
```

To stop either development server, press `Ctrl+C` in its terminal.

## Demo sign-in

The storefront and product catalog are available without signing in. Use the staff login for
business dashboards:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@nyundo.demo` | `DemoPass!234` |
| Accountant | `accounts@nyundo.demo` | `DemoPass!234` |
| Owner | `owner@nyundo.demo` | `DemoPass!234` |

These are local demo accounts created by `seed_demo`; never use demo credentials for real staff
or production systems.

## Safaricom Daraja sandbox (M-Pesa STK Push)

The checkout can request an M-Pesa STK Push. For local testing, the backend sends the request to
Safaricom's sandbox, and Safaricom needs a publicly reachable callback URL to report the result.
Use ngrok to expose the Vite frontend; Vite forwards `/api/v1` requests (including the callback)
to Django.

### 1. Create sandbox credentials

1. Create/sign in to a developer account at
   [Safaricom Daraja](https://developer.safaricom.co.ke/).
2. Create a sandbox app with the Lipa Na M-Pesa Online/STK Push product enabled.
3. Copy the sandbox consumer key, consumer secret, passkey, and shortcode from the portal.
   Use the portal's current sandbox test values; do not use live/production credentials.

### 2. Install and start ngrok

Install ngrok using its [official download guide](https://ngrok.com/download), then configure
your ngrok account's auth token once:

```sh
ngrok config add-authtoken YOUR_NGROK_AUTH_TOKEN
```

Start the frontend and backend as described above, then open a **third terminal** and run:

```sh
ngrok http 8080
```

Copy the HTTPS forwarding address printed by ngrok, for example
`https://example.ngrok-free.app`. Keep ngrok running while testing. The temporary domain may
change when ngrok restarts.

### 3. Configure the backend callback and credentials

Set these variables in the same terminal that will run Django. Replace the example values with
your own sandbox credentials and the HTTPS hostname assigned by ngrok. Do not commit credentials
or put them in frontend `VITE_*` variables.

#### Linux

```sh
export MPESA_CONSUMER_KEY="your-sandbox-consumer-key"
export MPESA_CONSUMER_SECRET="your-sandbox-consumer-secret"
export MPESA_PASSKEY="your-sandbox-passkey"
export MPESA_SHORTCODE="your-sandbox-shortcode"
export MPESA_BASE_URL="https://sandbox.safaricom.co.ke"
export MPESA_CALLBACK_URL="https://YOUR-NGROK-HOST/api/v1/mpesa/callback"
cd backend
source .venv/bin/activate
python manage.py runserver 127.0.0.1:8000
```

#### Windows PowerShell

```powershell
$env:MPESA_CONSUMER_KEY = "your-sandbox-consumer-key"
$env:MPESA_CONSUMER_SECRET = "your-sandbox-consumer-secret"
$env:MPESA_PASSKEY = "your-sandbox-passkey"
$env:MPESA_SHORTCODE = "your-sandbox-shortcode"
$env:MPESA_BASE_URL = "https://sandbox.safaricom.co.ke"
$env:MPESA_CALLBACK_URL = "https://YOUR-NGROK-HOST/api/v1/mpesa/callback"
cd backend
.\.venv\Scripts\Activate.ps1
python manage.py runserver 127.0.0.1:8000
```

#### Windows Command Prompt

```cmd
set MPESA_CONSUMER_KEY=your-sandbox-consumer-key
set MPESA_CONSUMER_SECRET=your-sandbox-consumer-secret
set MPESA_PASSKEY=your-sandbox-passkey
set MPESA_SHORTCODE=your-sandbox-shortcode
set MPESA_BASE_URL=https://sandbox.safaricom.co.ke
set MPESA_CALLBACK_URL=https://YOUR-NGROK-HOST/api/v1/mpesa/callback
cd backend
.\.venv\Scripts\activate.bat
python manage.py runserver 127.0.0.1:8000
```

Replace `YOUR-NGROK-HOST` with the ngrok hostname only (no `https://` in that placeholder), so
the final callback looks like `https://example.ngrok-free.app/api/v1/mpesa/callback`. If ngrok
gives you a new hostname, update `MPESA_CALLBACK_URL` and restart Django.

### 4. Test the sandbox flow

Open the app locally at `http://127.0.0.1:8080`, add an item to the cart, choose M-Pesa, and
submit a sandbox-supported phone number. Use the test numbers and instructions shown in your
Daraja sandbox app. The callback travels through ngrok and the Vite API proxy to Django, where
the transaction result is recorded and shown in checkout.

Sandbox requests are simulated and do not debit a real M-Pesa account. A successful test
requires valid sandbox credentials, an eligible sandbox test number, and the active ngrok
callback URL. Do not expose the Django development server or use sandbox settings for production.

## Data and troubleshooting

- SQLite data is stored in `backend/db.sqlite3`; back it up before replacing it.
- If the database is empty, rerun `python manage.py migrate` and `python manage.py seed_demo`
  from the `backend` directory.
- If the frontend cannot reach the API, confirm both servers are running on ports 8080 and 8000.
- If an STK Push fails, check that the sandbox environment variables are set in Django's terminal,
  the callback URL matches the current ngrok HTTPS address, and the sandbox phone number is valid.
- `VITE_USE_MOCKS=true` switches the frontend to browser-local mock data instead of the API.

## Production warning

These instructions are for local development and sandbox testing only. Before production, use
secure environment-managed secrets, replace demo accounts, configure HTTPS and restrictive
allowed hosts/CORS, use a production application server, and obtain Safaricom production
credentials and approval. Never commit passwords, API keys, passkeys, or other secrets.
