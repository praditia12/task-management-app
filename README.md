# Simple Task Management

## Project Overview

A simple task management application for signing in, viewing a dashboard, and organizing team tasks.
Users can create, edit, delete, search, filter, and assign tasks.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** PostgreSQL
- **Authentication:** JWT

## Prerequisites

- Node.js and npm
- Python 3.10+
- PostgreSQL (local) and pgAdmin
- Git

## Installation & Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/praditia12/task-management-app.git
   cd task-management-app
   ```

2. Install frontend dependencies and configure its API URL:

   ```bash
   cd frontend
   npm install
   cp .env.local.example .env.local
   cd ..
   ```

   On Windows PowerShell, use `Copy-Item .env.local.example .env.local` instead of `cp`.
   The example URL uses the local backend at `http://localhost:8000/api/v1`.

3. Create the local PostgreSQL database in pgAdmin:

   - Connect to your local PostgreSQL server.
   - Right-click **Databases** and select **Create > Database**.
   - Name it `task_management`.

4. Create and activate a Python virtual environment, then install backend dependencies:

   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   python -m pip install -r requirements.txt
   cp .env.example .env
   ```

   On Windows PowerShell, activate with `.\.venv\Scripts\Activate.ps1` and copy the
   environment file with `Copy-Item .env.example .env`.

5. Edit `backend/.env`:

   - Set `DATABASE_URL` to your local PostgreSQL connection. URL-encode special
     characters in the password.
   - Set `JWT_SECRET_KEY` to a random secret of at least 32 characters.
   - Set non-empty `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` values.
   - Keep `FRONTEND_ORIGIN=http://localhost:3000` for local development.

   ```text
   DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/task_management
   ```

6. Apply migrations and create the initial seed users:

   ```bash
   alembic upgrade head
   python -m app.seed
   ```

   Run these commands from the `backend` directory with its virtual environment active.

## Running the Application

Open two terminals from the repository root.

**Backend terminal:**

```bash
cd backend
# Activate the backend virtual environment if it is not already active.
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Frontend terminal:**

```bash
cd frontend
npm run dev
```

- Frontend: <http://localhost:3000>
- API Swagger: <http://127.0.0.1:8000/docs>

## API Documentation & ERD

- [Postman Collection](docs/postman/Simple-Task-Management.postman_collection.json)
- Database ERD:

  ![Task Management database ERD](docs/ERD.png)
