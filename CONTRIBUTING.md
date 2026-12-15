# Contributing to SmartTrack

Thank you for your interest in contributing to SmartTrack!

We welcome contributions from developers of all experience levels. Whether you are fixing a bug, improving documentation, suggesting a feature, or enhancing application security, your contributions are appreciated.

Please read these guidelines before submitting a contribution.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Prerequisites](#development-prerequisites)
- [Setting Up the Project](#setting-up-the-project)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [Contribution Guidelines](#contribution-guidelines)
- [Branching and Commit Conventions](#branching-and-commit-conventions)
- [Submitting Pull Requests](#submitting-pull-requests)
- [Security Considerations](#security-considerations)
- [Code of Conduct](#code-of-conduct)

## Getting Started

Before contributing:

1. Read the project README.
2. Check existing issues and pull requests to avoid duplicating work.
3. Open an issue before starting substantial changes.
4. Fork the repository if you are an external contributor.

Repository:

https://github.com/henry784-hart/student_budget_tracker

## Development Prerequisites

The following tools are required or recommended:

- Python 3.13.
- Git.
- Visual Studio Code (recommended).
- VS Code Live Server extension (for frontend development).

Docker Desktop is optional for contributors who prefer containerized backend development.

## Setting Up the Project

### 1. Fork and Clone

Fork the repository through GitHub, then clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/student_budget_tracker.git
```

Navigate into the project:

```bash
cd student_budget_tracker
```

### 2. Create a Virtual Environment

Navigate to the backend:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

### 3. Install Dependencies

Install the development dependencies:

```bash
python -m pip install -r requirements-dev.txt
```

This installs the application's runtime dependencies together with the development testing dependencies.

### 4. Configure Environment Variables

Review:

```text
backend/.env.example
```

Generate a local secret key:

```bash
python -c "import secrets; print(secrets.token_hex(48))"
```

Configure the environment variables required by your local development setup.

Never commit actual environment secrets or production credentials.

## Running the Application

### Backend

From the `backend` directory, activate your virtual environment and run:

```bash
python app.py
```

The backend API should be available at:

```text
http://127.0.0.1:5000
```

### Frontend

Open the project's `login.html` file using the VS Code Live Server extension.

The frontend will normally be available at:

```text
http://127.0.0.1:5500
```

Keep the backend running while testing the frontend.

## Running Tests

SmartTrack uses Pytest for automated backend testing.

From the backend directory, run:

```bash
python -m pytest tests -v
```

Ensure that all relevant tests pass before submitting a pull request.

Contributions that modify application behaviour should include appropriate tests.

GitHub Actions also runs automated tests on pushes and pull requests.

The CI workflow uses Python 3.13.

## Contribution Guidelines

When contributing:

- Write clear, readable and maintainable code.
- Follow existing project conventions.
- Keep changes focused on the intended improvement.
- Avoid unnecessary modifications to unrelated files.
- Validate user input appropriately.
- Preserve authentication and per-user data isolation.
- Handle errors safely and consistently.
- Update documentation when functionality or setup procedures change.
- Add or update tests when application behaviour changes.

Avoid introducing unnecessary dependencies.

## Branching and Commit Conventions

Create a separate branch for each feature, bug fix or documentation improvement.

Suggested branch naming:

```text
feature/short-description
fix/short-description
docs/short-description
security/short-description
```

Use descriptive commit messages.

Suggested prefixes:

```text
feat: add new functionality
fix: resolve an application bug
docs: update project documentation
test: add or improve automated tests
security: improve application security
refactor: improve internal code structure
```

Example:

```bash
git commit -m "docs: add contributor guidelines"
```

Do not submit unrelated changes in the same pull request.

## Submitting Pull Requests

Before opening a pull request:

1. Ensure your changes are complete.
2. Run relevant automated tests.
3. Review your changes for unintended modifications.
4. Check that no secrets or sensitive data are included.
5. Update relevant documentation.
6. Push your branch to your fork.

Submit your pull request against the repository's default branch.

Every pull request should:

- Clearly describe the proposed changes.
- Explain the reason for the changes.
- Reference related issues where applicable.
- Describe the tests performed.
- Include screenshots for relevant frontend changes.
- Identify any security implications.

Maintainers may request modifications before approving a pull request.

## Security Considerations

Security is an important part of SmartTrack because the application handles user accounts and personal financial information.

Contributors must:

- Never expose passwords, session secrets or database credentials.
- Never commit `.env` files or production configuration.
- Preserve authentication and authorization checks.
- Maintain per-user financial data isolation.
- Avoid introducing SQL injection or cross-site scripting vulnerabilities.
- Validate and safely handle untrusted input.
- Include appropriate security tests when modifying security-sensitive functionality.

Do not publicly disclose suspected security vulnerabilities through regular issues or pull requests.

Refer to `SECURITY.md` for the project's vulnerability reporting procedure.

## Code of Conduct

All contributors are expected to follow the project's Code of Conduct.

Please read:

[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)

Participation in the SmartTrack community requires respectful and constructive communication.

Thank you for helping improve SmartTrack!

---

**SmartTrack — Take control of your money. Track your progress. Make smarter financial decisions.**