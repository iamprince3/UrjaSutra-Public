# UrjaSutra

![UrjaSutra workflow schematic, not a UI screenshot](docs/portfolio-architecture.svg)

[Engineering case study](docs/PORTFOLIO-CASE-STUDY.md) · [Local instructions](#run-locally)

This is the documented Phase 0–11 demo, not a connected utility service. Data and tariff records are synthetic samples, chat is rule-based, and adapters are mocks. No rates, savings, hardware responses or production readiness were verified anew.


UrjaSutra is an AI electricity decision platform for India. It follows the journey **Read → Understand → Diagnose → Simulate → Optimize → Act**.

This repository now contains an integrated **Phase 0–11 demo release**. It connects the user-facing workflow surfaces to deterministic demo API engines, source-labelled sample data, SQLAlchemy/Alembic domain boundaries, and typed mock adapters.

## Release boundary

This release is intentionally safe to review before production credentials are available:

- Demo data is synthetic and marked `DEMO_DATASET_NOT_FOR_BILLING`.
- Tariff records are `SAMPLE_NOT_OFFICIAL`; no official rates are invented.
- Upload, OCR, AI, authentication, notification, hardware, and utility integrations are represented by deterministic or mock boundaries.
- Simulation outputs are labelled estimates and expose assumptions.
- AI chat is a rule-based demo with a numeric-grounding contract; no LLM provider is connected.
- No real account identifiers, live meter data, physical commands, or production savings claims are included.

## What is included

- Next.js App Router shell with English and Hindi active plus the full 22-locale registry and fallback catalogs.
- Landing, demo authentication/onboarding, dashboard, bills, upload pipeline, historical analysis, savings opportunities, sample tariff registry, simulator, grounded AI demo, solar/battery, EV, audit, alerts, reports, and settings surfaces.
- FastAPI endpoints under `/api/v1/demo/*` for the integrated workflow.
- Deterministic Decimal-based demo engines for bill history, trends, anomaly wording, opportunity ranking, simulation, and numeric-grounded chat responses.
- SQLAlchemy 2 domain models and Alembic migration for organizations, users, properties, meters, bills, bill fields, tariffs, interval records, simulations, conversations, and audit logs.
- JSON Schemas for extracted bills, tariffs, and savings opportunities.
- Typed adapter contracts and mock implementations for meter, MQTT, Modbus, inverter, EV charger, BMS, building-management, and utility APIs.
- Storybook, Vitest, Playwright/axe setup, i18n key checks, API tests, and CI/pre-commit configuration.

## Run locally

Prerequisites: Node.js 20+, Corepack/pnpm 9, Python 3.12, uv, and Docker Compose.

```text
copy .env.example .env
corepack enable
pnpm install
uv sync --project apps/api --group dev
docker compose up --build
```

Open:

```text
http://localhost:3000/en
http://localhost:3000/hi
http://localhost:3000/en/dashboard
http://localhost:3000/en/upload
http://localhost:3000/en/simulator
http://localhost:3000/en/chat
http://localhost:6006
http://localhost:8000/health
http://localhost:8000/api/v1/demo/dashboard
```

Run validation:

```text
pnpm i18n:check
pnpm typecheck
pnpm lint
pnpm test
pnpm api:test
pnpm test:e2e
```

Python-only static validation:

```text
python tools/check_i18n.py
python -m compileall -q apps/api
```

## Hosting status

The code is deployment-ready as a demo container stack, but it has not been published to an online provider because no provider, project, domain, or cloud account was specified. “India” was received as the target market/region, not as a hosting destination. The final deployment step requires an explicit provider and destination plus secrets supplied through that provider’s secret manager.

Recommended production shape once a destination is provided:

- Next.js web service
- FastAPI API service
- Managed PostgreSQL 16
- Managed Redis
- S3-compatible object storage
- Secret-managed OCR/LLM/auth/email providers
- HTTPS domain and region selected for Indian users

## Verification status

Static checks are expected to run without network or package installation. Full runtime checks require the declared dependencies and Docker engine. The release does not claim production hosting, real OCR/AI, official tariffs, live utility data, or hardware connectivity until those external boundaries are explicitly configured and verified.

## Public source edition and privacy

This is a clean public snapshot of the original application code. The privately retained repository is not made public. The saved SQLite database and its user/bill/conversation records, development backup files, generated build metadata and scratch scripts are deliberately excluded.

Public-only identity literals in the existing demo seed code and UI were normalized to explicit demo names and synthetic identifiers; no real address is included. The numerical fixtures are original illustrative demo inputs, not verified invoices or utility records. The repository keeps its original algorithm implementation and demo boundaries; no new runtime test was claimed. Use only local development defaults and never deploy the demo credential settings to production. The local data store is newly initialized by the application. The original CI definition is retained as documentation rather than enabled automatically.

[MIT License](LICENSE) · [Rights and dataset scope](LICENSE-SCOPE.md)

## Professional engineering documentation

- [Technical report (PDF)](docs/Professional_Report.pdf) — 7 pages, project architecture, process flow, demonstrated scope and validation boundaries.
- [Professional presentation (PowerPoint)](docs/Professional_Presentation.pptx) — 8 editable slides with standard fade transitions.

The original professional documents reflect synthetic demo and mock-adapter scope; they predate the limited public-source runtime captures documented below. No live tariff or utility connection is claimed.


## Local demo dashboard regression (27 December 2026)

A fresh, isolated synthetic SQLite run identified an HTTP 500 from an undefined `variance` variable in the dashboard response. The response now reuses the already-computed `what_changed_normalized.cost.percentage` value; no calculation, input data, authentication, integration or deployment logic was changed.

- The [new regression](apps/api/tests/test_dashboard_response.py) failed on the prior source with the same NameError and then passed after the one-line fix.
- All original API tests plus the regression: **27/27 passed** using the pinned Python dependency lock (one dependency deprecation warning).
- The actual local `GET /health` and `GET /api/v1/dashboard/default` returned HTTP 200 on a newly initialized synthetic database. For the illustrative seed costs ₹18,640 vs ₹17,180, both response fields agree on 8.5% (rounded to one decimal).

This is a limited local demo/API regression confirmation, not a production deployment, external tariff validation, verified savings, or physical grid connection. No real accounts or service credentials were used.


## Actual synthetic-data browser captures (27 December 2026)

![Actual public source landing, Chromium desktop](docs/showcase/screenshots/actual-landing-desktop.png)

| Local synthetic demo dashboard (desktop) | Local synthetic demo dashboard (mobile) |
| --- | --- |
| ![Actual dashboard desktop](docs/showcase/screenshots/actual-dashboard-desktop.png) | ![Actual dashboard mobile](docs/showcase/screenshots/actual-dashboard-mobile.png) |

![Actual weighted energy health score details](docs/showcase/screenshots/actual-dashboard-health-detail.png)

These screenshots show the real corrected public source, running locally with the pinned frontend and API dependencies and a fresh **synthetic-only SQLite database** seeded by the public code. Every amount, site field, observation, forecast and displayed saving is illustrative. Existing marketing copy, the application's internal “Verified Bill” / “Verified Measurement” labels and tariff language are not evidence of actual customers, bills, meters, verified tariffs, connected utilities, savings, external AI or production operation.

The actual dashboard browser revealed a second issue after the API fix: React could not render structured health-dimension objects as text. The UI now reads the documented `demand`, `power_factor` and `cost_efficiency` keys and formats each actual `score/max`, rather than displaying an object or using a hardcoded denominator. No other interface, seed, calculation or integration logic was changed. The synthetic sample renders 18/20, 4/20 and 7/15 exactly.

Verification: 27/27 API tests, 8/8 frontend unit tests (including two new formatter cases) and TypeScript no-emit check passed. Actual Chromium emulation at 1440×1000 and 390×844: landing/dashboard HTTP 200; all dashboard site, notification and data API requests HTTP 200; no browser page/console errors, failed requests, HTTP errors or external browser requests observed. Desktop health details were scrolled into view and captured. [Capture manifest and SHA-256](docs/showcase/screenshots/runtime-captures.json). No authenticated or external integrations, real data, physical devices, production hosting or full feature suite were tested.


## Reproduction reference index

Pinned Python+Node; external data/connectivity not verified; no actual utility service.

- Project-specific technical documentation: [Documentation/Industrial_SOP/UrjaSutra_README_SOP.md](https://github.com/iamprince3/UrjaSutra-Public/blob/8dc414ae939daa3706b1242e290648422646d76a/Documentation/Industrial_SOP/UrjaSutra_README_SOP.md)
- Dependency/installation manifest: [apps/api/pyproject.toml](https://github.com/iamprince3/UrjaSutra-Public/blob/8dc414ae939daa3706b1242e290648422646d76a/apps/api/pyproject.toml)
- Dependency/installation manifest: [apps/api/requirements.txt](https://github.com/iamprince3/UrjaSutra-Public/blob/8dc414ae939daa3706b1242e290648422646d76a/apps/api/requirements.txt)
