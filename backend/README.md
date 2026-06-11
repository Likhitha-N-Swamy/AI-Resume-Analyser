# Backend (FastAPI)

## Endpoints

- `GET /api/health`
- `POST /api/resumes/upload` (multipart: `resume_pdf`) → stores extracted text + skills
- `GET /api/resumes/{resume_id}` → fetch stored resume text + skills
- `POST /api/jobs/skills` (json: `job_description`) → extracts required skills
- `POST /api/jobs/submit` (json: `resume_id`, `job_description`) → returns resume text + resume skills + required skills

## Architecture

- `app/routers`: HTTP layer (FastAPI routes)
- `app/services`: use-cases / business logic
- `app/models`: Pydantic request/response schemas
- `app/utils`: infrastructure helpers (Mongo, PDF extraction, hashing)

## Local dev

1) Create venv and install deps

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

2) Configure env

- Copy `.env.example` to `.env`

3) Run

```bash
uvicorn app.main:app --reload --port 8000
```

