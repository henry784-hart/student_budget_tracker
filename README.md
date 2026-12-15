# SmartTrack – Personal Budget Tracker

![Tests](https://github.com/henry784-hart/student_budget_tracker/actions/workflows/tests.yml/badge.svg)

**SmartTrack** is a personal budgeting web application designed to help university students manage their finances effectively. It allows users to record income and expenses, monitor their balances, manage monthly budgets, and understand their spending habits through clear visual summaries.

**Live Application:** [Launch SmartTrack](https://henry784-hart.github.io/student_budget_tracker/)

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Security](#security)
- [Application Architecture](#application-architecture)
- [Deployment](#deployment)
- [Running Locally](#running-locally)
- [Running with Docker](#running-with-docker)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Roadmap](#project-roadmap)

---

## Features

SmartTrack provides the following functionality:

### Financial Management
- **User Authentication:** Create an account and securely sign in.
- **Income Tracking:** Record and manage income transactions.
- **Expense Tracking:** Record, edit and delete expenses.
- **Transaction Notes:** Add optional descriptions to transactions.
- **Category Suggestions:** Receive category suggestions while entering transactions.
- **Financial Overview:** View total income, expenses and available balance.
- **Transaction History:** Display the newest transactions first.

### Budget Management
- **Monthly Budgets:** Set a spending limit for each month.
- **Budget Monitoring:** Track spending against the monthly budget.
- **Budget Warnings:** Receive warnings as spending approaches the configured limit.
- **Spending Analysis:** View spending breakdowns by category using visual charts.

### M-Pesa Integration
- **M-Pesa Message Parsing:** Paste an M-Pesa transaction message to automatically extract relevant financial information and populate a draft transaction.

### Data Management
- **Database Integration:** Store application data through a Flask backend API.
- **User Data Isolation:** Ensure users can only access and manage their own financial records.
- **Responsive Interface:** Access the application using smartphones, tablets and desktop computers.

---

## Technology Stack

SmartTrack is built using the following technologies:

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3 and JavaScript |
| Backend | Python and Flask |
| Local Database | SQLite |
| Production Database | PostgreSQL (Neon) |
| Web Server | Gunicorn |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Automated Testing | Pytest |
| Frontend Hosting | GitHub Pages |
| Backend Hosting | Render |

---

## Security

Security and data isolation are important parts of SmartTrack's architecture.

The application implements several security measures:

- **Password Hashing:** Passwords are stored as salted hashes using `werkzeug.security`, never as plain text.
- **Secure Sessions:** Authentication uses signed, HTTP-only session cookies that cannot be accessed through client-side JavaScript.
- **Authentication Enforcement:** Protected API endpoints require an authenticated session.
- **User Data Isolation:** Database queries are scoped to the authenticated user's `user_id`, preventing users from accessing or modifying another user's transactions and budgets.
- **SQL Injection Protection:** SQL queries use parameter binding rather than dynamically constructed SQL statements.
- **Input Validation:** Transaction amounts must be finite numbers within the permitted range, and text fields have length restrictions.
- **Request Size Limits:** Request bodies are limited to 64 KB.
- **CORS Restrictions:** Cross-origin requests are restricted to explicitly configured trusted origins.
- **Security Headers:** Responses include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Cache-Control: no-store`.
- **Container Security:** Docker runs the backend using a dedicated non-root application user.
- **Secret Protection:** Environment files, database files and other sensitive configuration files are excluded from Git and the Docker build context.

---

## Application Architecture

SmartTrack uses a frontend-backend architecture.

The frontend provides the user interface, while the Flask backend handles authentication, financial transactions, budget management and database operations.

```text
                  SMARTTRACK
                       |
          +------------+------------+
          |                         |
      FRONTEND                   BACKEND
          |                         |
     HTML / CSS / JS             Flask API
          |                         |
          |                   Authentication
          |                   Transactions
          |                   Budget Management
          |                   M-Pesa Parsing
          |                         |
          |                    DATABASE
          |                         |
          |              +----------+----------+
          |              |                     |
          |            SQLite             PostgreSQL
          |           (Local)              (Production)
          |
      GitHub Pages
                                    |
                                  Render
```

---

## Deployment

SmartTrack is configured for deployment using GitHub Pages and Render.

- **Frontend:** Hosted on GitHub Pages.
- **Backend:** Hosted on Render.
- **Production Database:** PostgreSQL hosted on Neon.

### Backend Configuration

The repository includes a `Procfile`:

```text
web: gunicorn --chdir backend app:app
```

This allows Render to start the Flask application using Gunicorn.

### Environment Variables

Configure the required environment variables in your Render service under:

**Render → Your Web Service → Environment**

The `backend/.env.example` file provides a reference for the application's environment configuration.

| Variable | Value | Purpose |
|---|---|---|
| `SECRET_KEY` | Long random string | Signs authentication session cookies. |
| `CROSS_SITE_COOKIES` | `1` | Enables cross-site secure cookies for the GitHub Pages and Render deployment. |
| `DB_PATH` | Persistent storage path | Configures SQLite database storage when using a persistent disk. |

**Important:** The production PostgreSQL connection must also use the database configuration supported by the backend. Refer to `backend/.env.example` for the actual configuration variables.

### Generating a Secure Secret Key

Generate a random secret key using Python:

```bash
python -c "import secrets; print(secrets.token_hex(48))"
```

Copy the generated value into the `SECRET_KEY` environment variable.

### Deployment Security

- Never commit environment secrets to Git.
- Never expose your database credentials.
- Use Gunicorn in production rather than Flask's development server.
- Do not enable `debug=True` in production.

Locally, the application can use a temporary fallback secret key for development.

---

## Running Locally

Follow these instructions to run SmartTrack on your computer.

### Prerequisites

Install the following:

- Python
- Git
- Visual Studio Code (recommended)
- VS Code Live Server extension

### 1. Clone the Repository

```bash
git clone https://github.com/henry784-hart/student_budget_tracker.git
```

### 2. Open the Project

Open the cloned project directory in Visual Studio Code.

### 3. Navigate to the Backend

```bash
cd student_budget_tracker/backend
```

### 4. Create a Virtual Environment

```bash
python -m venv .venv
```

### 5. Activate the Virtual Environment

**Windows:**

```cmd
.venv\Scripts\activate
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

### 6. Install Dependencies

```bash
pip install -r requirements.txt
```

### 7. Start the Flask Backend

```bash
python app.py
```

The backend API will be available at:

```text
http://127.0.0.1:5000
```

### 8. Start the Frontend

Open `login.html` using the VS Code Live Server extension.

The frontend will normally be available at:

```text
http://127.0.0.1:5500
```

### 9. Create an Account

Open the application, create an account and sign in.

You will be redirected to the SmartTrack dashboard, where you can start managing your finances.

**Database Migration Note:**

When upgrading from the older version that did not support authentication, the previous `budget.db` tables did not contain user ownership information. The application drops those legacy tables on the first startup and starts with a clean database.

---

## Running with Docker

SmartTrack supports Docker, allowing developers to run the Flask backend inside a container without manually installing the application's Python dependencies.

### Prerequisites

- Docker Desktop installed and running.
- Docker Compose (included with Docker Desktop).

### 1. Clone the Repository

```bash
git clone https://github.com/henry784-hart/student_budget_tracker.git
```

Navigate into the project directory:

```bash
cd student_budget_tracker
```

### 2. Generate a Local Environment File

From the project root, run:

```bash
python -c "from pathlib import Path; import secrets; p=Path('.env'); p.exists() or p.write_text('SECRET_KEY='+secrets.token_hex(48)+'\n', encoding='utf-8'); print('.env ready')"
```

This creates a local `.env` file containing a randomly generated secret key.

Keep this file private and never commit it to Git.

### 3. Build and Start the Container

```bash
docker compose up --build -d
```

Docker will build the backend image and start the application in detached mode.

### 4. Check Container Status

```bash
docker compose ps
```

### 5. Test the API

Run:

```bash
curl http://127.0.0.1:5000/api/health
```

Expected response:

```json
{"ok":true}
```

### Important

The Docker configuration runs the backend API only.

The frontend can still be accessed separately using the VS Code Live Server extension on port `5500`.

### Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose up -d` | Start the backend container. |
| `docker compose up --build -d` | Rebuild and start the backend. |
| `docker compose down` | Stop and remove the container. |
| `docker compose restart backend` | Restart the backend service. |
| `docker compose logs -f backend` | View live backend logs. |
| `docker compose ps` | Check running containers. |
| `docker compose build` | Rebuild the Docker image. |

### Database Persistence

The Docker backend stores its SQLite database in:

```text
docker-data/budget.db
```

Inside the container, the database is mounted at:

```text
/data/budget.db
```

This configuration ensures that database records remain available when the container is restarted or recreated.

Running:

```bash
docker compose down
```

removes the container but preserves the `docker-data/` directory.

**Important:** Do not delete `docker-data/` if you want to preserve your Docker database.

The Docker database is separate from the original local database.

The `docker-data/` directory is excluded from Git.

---

## API Documentation

SmartTrack exposes a REST API through the Flask backend.

All protected API routes require an authenticated session. Requests without a valid session receive an HTTP `401 Unauthorized` response.

Every transaction and budget operation is restricted to the authenticated user.

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account and sign in. |
| POST | `/api/auth/login` | Authenticate an existing user. |
| POST | `/api/auth/logout` | Sign out the current user. |
| GET | `/api/auth/me` | Retrieve the authenticated user's email. |

### Transaction Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | Retrieve the user's transactions. |
| POST | `/api/transactions` | Create a new transaction. |
| PUT | `/api/transactions/<id>` | Update an existing transaction. |
| DELETE | `/api/transactions/<id>` | Delete a transaction. |
| POST | `/api/transactions/parse` | Parse an M-Pesa message into a draft transaction. |

### Budget Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/budget?month=YYYY-MM` | Retrieve the monthly budget limit. |
| PUT | `/api/budget` | Set or update the monthly budget limit. |

---

## Testing

SmartTrack uses Pytest for automated backend testing.

The test suite helps verify application functionality, API behaviour, authentication and data isolation.

### 1. Navigate to the Backend

```bash
cd backend
```

### 2. Install Development Dependencies

```bash
pip install -r requirements-dev.txt
```

### 3. Run the Test Suite

```bash
python -m pytest tests -v
```

The command runs the backend tests and displays detailed results for each test.

Automated tests are also integrated into GitHub Actions through the repository's testing workflow.

---

## Project Roadmap

The following features have been implemented:

- [x] Optional notes for transactions.
- [x] Spending breakdown by category.
- [x] Monthly budget management.
- [x] Transaction editing.
- [x] Category suggestions.
- [x] Flask backend and database integration.
- [x] M-Pesa message parser.
- [x] User authentication and account management.
- [x] Per-user financial data isolation.
- [x] Docker and Docker Compose configuration.

---

## Project Links

| Resource | Link |
|---|---|
| Live Application | [SmartTrack](https://henry784-hart.github.io/student_budget_tracker/) |
| GitHub Repository | [View Source Code](https://github.com/henry784-hart/student_budget_tracker) |
| Automated Tests | [GitHub Actions](https://github.com/henry784-hart/student_budget_tracker/actions) |

---

## License

This project is maintained as a software development project focused on personal finance management, backend engineering, database integration and secure web application development.

---

**SmartTrack — Take control of your money. Track your progress. Make smarter financial decisions.**