# RAGProbe

RAGProbe is a research-focused platform for evaluating retrieval-augmented generation systems across retrieval quality, answer grounding, and experiment traceability.

This repository contains Step 1 of the project:

- A modular FastAPI backend with async MongoDB connectivity using Motor
- A Next.js dashboard frontend with TailwindCSS and shadcn/ui-style components
- Placeholder routes and layouts for future RAG experiment workflows

## Project Structure

```text
ragprobe/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   └── endpoints/
│   │   │   └── router.py
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.py
│   ├── results/
│   ├── uploads/
│   ├── vector_store/
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   ├── components.json
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Backend Setup

1. Create and activate a virtual environment:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
```

2. Install dependencies:

```powershell
pip install -r requirements.txt
```

3. Create the environment file:

```powershell
Copy-Item .env.example .env
```

4. Start the API server:

```powershell
uvicorn app.main:app --reload
```

Backend runs at `http://127.0.0.1:8000`.

### Backend Endpoints

- `GET /api/v1/health`
- `GET /api/v1/health/db`

## Frontend Setup

1. Install dependencies:

```powershell
cd frontend
npm install
```

2. Create the environment file:

```powershell
Copy-Item .env.example .env.local
```

3. Start the frontend:

```powershell
npm run dev
```

Frontend runs at `http://localhost:3000`.

## Environment Variables

### Backend

See `backend/.env.example`.

### Frontend

See `frontend/.env.example`.

## Step 1 Scope

Included:

- FastAPI app bootstrap
- Lifespan-based MongoDB connection management
- Centralized settings and environment validation
- Versioned API router structure
- Health and MongoDB connectivity test endpoints
- Responsive dashboard shell and placeholder research pages
- API client placeholders for backend integration

Not included yet:

- RAG pipelines
- File uploads
- FAISS or vector indexing
- Groq integration
- Authentication
- Docker or deployment configuration
