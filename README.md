# AI Resume Analyzer (Full Stack)

AI Resume Analyzer is a full-stack app that lets users upload a **PDF resume**, paste a **job description**, and receive:

- ATS-style **match percentage**
- **Matched / missing / extra** skills
- **AI suggestions** to improve the resume for better alignment

## Tech stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS (JWT auth context, protected routes)
- **Backend**: FastAPI (Python)
- **Auth**: JWT (python-jose), bcrypt password hashing (passlib)
- **Database**: MongoDB (Motor async driver) — users, resumes (per `user_id`), job history
- **NLP**: spaCy (skill extraction + synonym-aware ATS) + OpenAI API (suggestions)

## Monorepo layout

```
backend/   # FastAPI app, MongoDB persistence, NLP + OpenAI
frontend/  # React + Tailwind UI
```

## Features

- **Sign up / Log in** → JWT stored client-side; all analysis endpoints require `Authorization: Bearer`
- **Resume upload (PDF)** → text extraction + skill extraction (stored with `user_id`)
- **Job description analysis** → required skill extraction
- **ATS scoring** → synonym-aware match %, matched/missing/extra skills
- **Dashboard** → circular + linear ATS visualization, strength badge (weak/good/excellent), smart insights, critical gaps, downloadable `.txt` report
- **AI improvements** → practical suggestions (OpenAI; fallback if no key)

## API overview (backend)

Auth (no JWT required):

- `POST /api/auth/signup` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }` → `{ access_token, token_type, user }`

Protected (header: `Authorization: Bearer <token>`):

Base URL for app routes: `/api`

- `GET /api/health`
- `POST /api/resumes/upload` (multipart: `resume_pdf`)
- `GET /api/resumes/{resume_id}` — only if resume belongs to the user
- `POST /api/jobs/skills` (json: `{ job_description }`)
- `POST /api/jobs/submit` (json: `{ resume_id, job_description }`) → `ats` (score, skills, optional `counts`) + `suggestions`

## Local development

### Prerequisites

- Node.js 18+ (recommended)
- Python 3.11+ (3.12 works)
- MongoDB running locally **or** MongoDB Atlas URI

### 1) Backend setup

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

Create `backend/.env` from the example:

```bash
copy .env.example .env
```

Start FastAPI:

```bash
uvicorn app.main:app --reload --port 8000
```

### 2) Frontend setup

```bash
cd frontend
npm install
```

Create `frontend/.env` from the example and point it to your backend:

```bash
copy .env.example .env
```

Run:

```bash
npm run dev
```

Open: `http://localhost:5173`

## Environment variables

### Backend (`backend/.env`)

- **`JWT_SECRET`**: signing key for access tokens (set a long random value in production)
- **`CORS_ORIGINS`**: comma-separated list (e.g. `http://localhost:5173,https://your-app.vercel.app`)
- **`MONGODB_URI`**: Mongo connection string (use MongoDB Atlas for production)
- **`MONGODB_DB`**: database name
- **`OPENAI_API_KEY`**: optional; enables AI suggestions
- **`OPENAI_MODEL`**: model name (default in `.env.example`)
- **`SPACY_MODEL`**: default `en_core_web_sm`

### Frontend (`frontend/.env`)

- **`VITE_API_BASE_URL`**: e.g. `http://localhost:8000/api` or `https://your-render-service.onrender.com/api`

## Deployment

### Backend deployment on Render

Recommended: **Render Web Service using Docker**.

1) Create a **MongoDB Atlas** cluster and copy the connection string.
2) In Render, create **New → Web Service** and connect your GitHub repo.
3) **Environment**: select **Docker**.
4) **Root directory**: `backend`
5) Render will detect `backend/Dockerfile` and build it.
6) Add Render environment variables:
   - `MONGODB_URI` = your Atlas URI
   - `MONGODB_DB` = `ai_resume_analyzer` (or your choice)
   - `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app`
   - `OPENAI_API_KEY` = (optional)
   - `OPENAI_MODEL` = (optional)
7) Deploy. Your API will be available at:
   - `https://<your-render-service>.onrender.com`

Notes:
- Render injects `PORT` automatically; the Dockerfile uses it.
- If you update your frontend domain, update `CORS_ORIGINS`.

### Frontend deployment on Vercel

1) In Vercel, import the GitHub repo.
2) **Project root**: `frontend`
3) Framework preset: **Vite**
4) Set Environment Variables:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`
5) Deploy.

SPA routing:
- `frontend/vercel.json` includes a rewrite so routes like `/results` work on refresh.

## Production checklist

- Set `CORS_ORIGINS` to your Vercel domain(s)
- Use MongoDB Atlas (or a managed MongoDB)
- Set `OPENAI_API_KEY` (optional) for AI suggestions
- Keep `.env` files out of git (already in `.gitignore`)

