# Student Budget Tracker

![Tests](https://github.com/henry784-hart/student_budget_tracker/actions/workflows/tests.yml/badge.svg)

A simple web app that helps university students record income and expenses, see their balance, and keep track of where their money goes.

**Live app:** [https://henry784-hart.github.io/student_budget_tracker/](https://henry784-hart.github.io/student_budget_tracker/)

## Features

- **Sign in / create an account** — each user only ever sees their own data
- Add, edit and delete income and expense transactions
- Optional note on each transaction
- Category suggestions while typing
- See total income, expenses and balance
- Spending breakdown by category
- Monthly budget limit with progress bar and warnings
- Newest transactions shown first
- Paste an M-Pesa message to fill in a transaction automatically
- Data is saved in a database through the Flask API (SQLite locally, PostgreSQL in production)
- Works on phones, tablets and laptops

## Built with

- **Frontend:** HTML, CSS and JavaScript
- **Backend:** Python, Flask, SQLite (local) and PostgreSQL on Neon (production)
- **Containerization:** Docker and Docker Compose
- **Web server:** Gunicorn

## Security

- Passwords are stored only as salted hashes (`werkzeug.security`), never in plain text.
- Sign-in state lives in an **httpOnly**, `SameSite` session cookie, so page scripts cannot read it.
- Every `/api` route except register/login/logout requires a signed-in user (401 otherwise).
- Every query is filtered by the logged-in `user_id`, including update and delete, so one user can never read or change another user's transactions or budgets.
- All SQL uses parameter binding (no string-built queries), amounts must be finite numbers in range, and text fields have length limits.
- Request bodies are capped at 64 KB, CORS is restricted to a known origin list, and responses carry `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Cache-Control: no-store`.
- Docker runs the backend using a dedicated non-root application user.
- Environment secrets and database files are excluded from Docker build context and Git.

## Deploying

The repo already contains a `Procfile` (`web: gunicorn --chdir backend app:app`), so Render starts the app correctly with no build command changes.

Set these **environment variables** on the host (Render → Environment). A ready-made list is in `backend/.env.example`:

| Variable | Value | Why |
| --- | --- | --- |
| `SECRET_KEY` | A long random string | Signs the session cookie. Without it the app refuses to start on a real host. |
| `CROSS_SITE_COOKIES` | `1` | GitHub Pages and Render are different sites, so the cookie must be `SameSite=None; Secure`. |
| `DB_PATH` | Path on a persistent disk | Stores the database on persistent storage. Without a persistent volume, data may disappear after deployment. |

Generate a key with:

```bash
python -c "import secrets; print(secrets.token_hex(48))"
```

Then run with `gunicorn`, never `debug=True`. Locally, a missing `SECRET_KEY` falls back to a throwaway key so development still works.

## Run it locally

1. Clone the repository:

   ```bash
   git clone https://github.com/henry784-hart/student_budget_tracker.git
   ```

2. Open the project folder in VS Code.

3. Start the backend:

   ```bash
   cd backend
   python -m venv .venv
   ```

   Activate the virtual environment:

   **Windows:**

   ```cmd
   .venv\Scripts\activate
   ```

   **macOS / Linux:**

   ```bash
   source .venv/bin/activate
   ```

4. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

5. Start the Flask backend:

   ```bash
   python app.py
   ```

6. Open `login.html` with the VS Code Live Server extension (port 5500).

7. Create an account — you are taken to `index.html` with your own data.

8. The API runs at `http://127.0.0.1:5000`.

> Upgrading from the version without sign-in? The old `budget.db` tables had no owner, so they are dropped once on first start and you begin with a clean database.

## Run with Docker

Docker provides a containerized way to run the Flask backend without manually installing Python dependencies.

### Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)

### Start the backend

1. Clone the repository and open its root directory.

2. Generate a local `.env` file containing a secure secret key.

   From the project root, run:

   ```bash
   python -c "from pathlib import Path; import secrets; p=Path('.env'); p.exists() or p.write_text('SECRET_KEY='+secrets.token_hex(48)+'\n', encoding='utf-8'); print('.env ready')"
   ```

   This creates a local `.env` file. Keep it private and never commit it.

3. Build the Docker image and start the container:

   ```bash
   docker compose up --build -d
   ```

4. Check that the container is running:

   ```bash
   docker compose ps
   ```

5. Test the API health endpoint:

   ```bash
   curl http://127.0.0.1:5000/api/health
   ```

   Expected response:

   ```json
   {"ok":true}
   ```

The Docker container runs the backend API only. The frontend can still be opened using VS Code Live Server (port 5500).

### Useful Docker commands

| Command | Purpose |
| --- | --- |
| `docker compose up -d` | Start the backend |
| `docker compose up --build -d` | Rebuild and start the backend |
| `docker compose down` | Stop and remove the container |
| `docker compose restart backend` | Restart the backend |
| `docker compose logs -f backend` | Follow backend logs |
| `docker compose ps` | Check container status |
| `docker compose build` | Rebuild the Docker image |

### Database persistence

The Docker backend stores its SQLite database in `docker-data/budget.db` on the host machine, mounted at `/data/budget.db` inside the container.

This keeps database data persistent when the container is restarted or recreated.

Running `docker compose down` removes the container but leaves `docker-data/` intact. Do not delete this directory if you want to keep your Docker database.

The `docker-data/` directory is excluded from Git. The Docker database is separate from the original local database.

**Important:** Keep `.env` private. Never commit it or share its secret key.

## API

All `/api` routes except the auth routes return `401` when you are not signed in, and every row is scoped to the signed-in user.

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account (email + password) and sign in |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | The signed-in user's email |
| GET | `/api/transactions` | List **your** transactions |
| POST | `/api/transactions` | Add a transaction |
| PUT | `/api/transactions/<id>` | Update a transaction |
| DELETE | `/api/transactions/<id>` | Delete a transaction |
| GET | `/api/budget?month=YYYY-MM` | Read the monthly limit |
| PUT | `/api/budget` | Set the monthly limit |
| POST | `/api/transactions/parse` | Turn an M-Pesa SMS into a draft transaction |

## Tests

Install the development dependencies:

```bash
cd backend
pip install -r requirements-dev.txt
```

Run the test suite:

```bash
python -m pytest tests -v
```

## Roadmap

- [x] Optional note on each transaction
- [x] Spending breakdown by category
- [x] Monthly budgets
- [x] Edit transactions
- [x] Category suggestions
- [x] Backend and database (Python + Flask)
- [x] M-Pesa message parser
- [x] Sign-in with per-user data isolation
- [x] Docker configuration for backend
