# UrjaSutra — integrated Phase 0–11 demo release

Date: 2026-10-03

## What was built

The Phase 0 foundation was extended into one integrated demo release covering the workflows described by Phases 0–11:

- Phase 1: landing, demo authentication/onboarding, active English/Hindi routes, 22-locale registry, locale-aware formatting, glossary boundary, and regional settings surface.
- Phase 2: secure file-type/size boundary, upload route, eight-stage demo progress, canonical extracted fields, confidence flags, and masked synthetic identifiers.
- Phase 3: dashboard breakdown, bill history, deterministic explanation surface, and Why/assumption boundaries.
- Phase 4: sample-only tariff registry, provenance schema, status badge, and Alembic tariff entity.
- Phase 5: 24-month deterministic history, trends, and conservative “Potential anomaly detected” alerts.
- Phase 6: ranked opportunities, capability/missing-data boundaries, confidence, ranges, and verification requirements.
- Phase 7: Decimal-based scenario estimate with solar, battery, EV, load-shift, and reduction inputs plus transparent assumptions.
- Phase 8: rule-based grounded assistant contract with tool-call metadata and numeric-grounding status; no external LLM provider is connected.
- Phase 9: solar/battery estimate surface and EV mock scheduling boundary.
- Phase 10: audit/report previews with locale-safe message keys; production Chromium PDF rendering remains a provider/runtime gate.
- Phase 11: typed adapter contracts and mock implementations for meter, MQTT, Modbus, inverter, EV charger, BMS, building management, and utility API boundaries.

Additional release hardening completed after the initial integrated build:

- API demo router import and POST CORS wiring repaired.
- JPEG/PNG upload magic-byte validation corrected to inspect actual signatures.
- Active locale layout and language switcher imports/routing repaired.
- Legacy Phase 0-only subsystem documentation and catalog labels reconciled with the integrated demo boundary.
- CI expanded to include web build, Storybook build, Playwright/axe, and API compilation.

## How to run

Use the root README. With Docker Desktop, Node/Corepack, pnpm 9, Python 3.12, and uv available:

```text
copy .env.example .env
corepack enable
pnpm install
uv sync --project apps/api --group dev
docker compose up --build
```

The main demo routes are `/en`, `/en/dashboard`, `/en/upload`, `/en/simulator`, and `/en/chat`; `/hi` provides the active Hindi shell.

## What is tested

Passed in the current environment:

- i18n key completeness across all 23 catalogs;
- JSON validation for application, schema, and manifest files;
- Python compilation across `apps/api`;
- deterministic demo-engine checks for dashboard, 24 bill rows, opportunities, simulation bounds/repeatability, and grounded chat metadata;
- Compose structure check: exactly postgres, redis, minio, api, and web, with health checks and dependency conditions;
- whitespace/diff validation;
- source-level verification of active route, navigation, locale, and API wiring.

Configured but not executable in the current environment:

- pnpm install, TypeScript, ESLint, Vitest, Next.js build, Storybook, Playwright/axe;
- FastAPI/SQLAlchemy/pytest runtime tests;
- Docker Compose startup and live `/health` checks;
- online deployment and public URL verification.

## Known gaps

- The release is demo-only: no real auth, OCR, LLM, email, official tariff, utility, meter, charger, or live hardware provider is connected.
- Docker Desktop/WSL is not installed in the current environment.
- Project npm and Python wheel downloads are not available in the current sandbox network/cache, so runtime gates remain pending rather than being represented as passed.
- No online hosting has been performed because the provider/project/domain destination was not supplied.
- Production deployment still requires secret-manager configuration, TLS, migrations, object-storage hardening, queue/worker deployment, monitoring, backups, retention, and a privacy/security review.

## Hosting gate

“India” was recorded as market/region only. Before publishing, specify the hosting provider, project or server, region, domain, authorized cloud account, and production secret boundary. Until then, the repository is a local/demo release and must not be treated as a public production service.

## First three tasks for the hosting handoff

1. Supply the exact provider/project/server, region, domain, and authorized account.
2. Run dependency installation, Docker startup, API/web/Storybook/browser/accessibility gates in that destination or an equivalent clean environment.
3. Configure only demo-safe secrets, deploy, verify `/health` and locale routes, and return the public URL with the demo boundary clearly visible.
