# Lovable Creative Beginning

start

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/976240e3-a779-4b6a-8569-8515edc6cfd7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Local Django API

The app uses Django REST Framework with SQLite for local persistence. Start the API in a
second terminal:

```sh
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
DJANGO_SETTINGS_MODULE=config.settings .venv/bin/python -m django migrate
DJANGO_SETTINGS_MODULE=config.settings .venv/bin/python -m django seed_demo
DJANGO_SETTINGS_MODULE=config.settings .venv/bin/python -m django runserver
```

Then start the frontend from the repository root with `npm run dev`. The default API URL is
`http://localhost:8000/api/v1`; override it with `VITE_API_BASE_URL` if needed. Set
`VITE_USE_MOCKS=true` only to use browser-local mock data instead of the API.

The seed command creates synthetic starter records and development accounts; these are not
Nyundo's real operational records. Each seeded account uses `DemoPass!234` (for example,
`owner@nyundo.demo`). Replace these credentials and import verified company data before any
production use.
