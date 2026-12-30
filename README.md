# TalentIQ AI

**Smarter Recruitment. Better Opportunities.**

AI-Powered Intelligent Recruitment and Resume Screening System Using Java Full Stack.

This is a final-year academic project built with a clean, student-friendly three-service architecture:

- **Frontend:** React + TypeScript + Vite + Tailwind CSS (`http://localhost:5173`)
- **Backend:** Java + Spring Boot + Spring Security + Spring Data MongoDB (`http://localhost:8080`)
- **AI Service:** Python + FastAPI + Scikit-learn + spaCy + Sentence Transformers (`http://localhost:8000`)
- **Database:** MongoDB (`talentiq_ai`, `mongodb://localhost:27017`)

## Project Structure

```text
TalentIQ-AI/
├── frontend/          # React + TypeScript + Vite + Tailwind CSS
├── backend/           # Java Spring Boot REST API + MongoDB
├── ai-service/        # Python FastAPI NLP / ML service
├── docs/              # Architecture, design guidelines, and phase reports
├── scripts/           # Helper scripts (added as needed)
├── PROJECT_PROGRESS.md
├── docker-compose.yml
└── README.md
```

## Quick Start (Local Development)

Make sure **MongoDB** is running on `localhost:27017` before starting the backend.

### 1. Python FastAPI AI Service (Terminal 1)

```powershell
cd ai-service
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Swagger Docs: http://localhost:8000/docs

### 2. Java Spring Boot Backend (Terminal 2)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

*(Or use `mvn spring-boot:run` if Maven is installed globally.)*

Swagger Docs: http://localhost:8080/swagger-ui.html

### 3. React Frontend (Terminal 3)

```powershell
cd frontend
npm install
npm run dev
```

App URL: http://localhost:5173

## Key Health Endpoints

- **Backend Health:** `GET http://localhost:8080/api/v1/health`
- **AI Service Health:** `GET http://localhost:8000/api/v1/health`
- **AI Model Info (Pending Phase 05):** `GET http://localhost:8000/api/v1/model/info`

## Development Demo Accounts (Phase 02 Seeder)

Created automatically when `SEEDER_ENABLED=true` (development only; override via environment variables):

- **Admin:** `admin@talentiq.test` / `Admin@12345`
- **Recruiter:** `recruiter@talentiq.test` / `Recruiter@123`
- **Candidate:** `candidate@talentiq.test` / `Candidate@123`

## Development Status

See [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) for the updated **5-phase roadmap** and complete **30-module checklist** (all original requirements preserved).
Phase reports are stored under `docs/phases/`.
