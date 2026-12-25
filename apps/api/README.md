# UrjaSutra API

FastAPI service for the integrated Phase 0–11 demo release.

## System routes

- `GET /health` — process health, release mode, and phase
- `GET /ready` — configured dependency boundary
- `/docs` — OpenAPI documentation

## Demo workflow routes

- `GET /api/v1/demo/dashboard`
- `GET /api/v1/demo/bills`
- `POST /api/v1/demo/bills/upload`
- `GET /api/v1/demo/analysis`
- `GET /api/v1/demo/opportunities`
- `GET /api/v1/demo/tariffs`
- `POST /api/v1/demo/simulate`
- `POST /api/v1/demo/chat`
- `GET /api/v1/demo/solar-battery`
- `GET /api/v1/demo/ev`
- `GET /api/v1/demo/audit`
- `GET /api/v1/demo/reports`
- `GET /api/v1/demo/alerts`
- `GET /api/v1/demo/adapters`

All workflow responses expose source and assumption metadata. Demo routes do not claim official tariffs, live utility data, real OCR/LLM output, production authentication, or hardware control.

The application factory installs CORS, structured JSON logging, request IDs, safe exception responses, SQLAlchemy/Alembic domain boundaries, and typed adapter contracts.
