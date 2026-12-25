# UrjaSutra — Phase 0 report

Date: 2026-10-02
Scope: Phase 0 only

## 1) What was built

- pnpm workspace monorepo with the Section 4 web, API, AI, data, tools, and docs boundaries.
- uv-managed FastAPI project with an app factory, pydantic-settings, CORS, request-ID middleware, structured JSON logging, safe error responses, SQLAlchemy 2 metadata, and an empty Alembic initial migration.
- Docker Compose services for web, API, PostgreSQL 16, Redis, and MinIO. All five services have health checks; web waits for API health.
- Next.js App Router shell with active `/en` and `/hi` routes. The locale registry already defines English plus all 22 supported Indian locales, including script, direction, font stack, fallback, and translation status metadata.
- English source messages and Hindi machine-draft messages with the Section 5.4 namespaces; inactive catalogs are key-shape placeholders for Phase 1.
- CSS design tokens for light, dark, high contrast, logical RTL-ready layout, reduced motion, typography, spacing, radii, shadows, semantic colours, and the colour-blind-safe chart palette. Inter and Noto Devanagari `@font-face` ranges are defined with resilient local fallbacks.
- Reusable foundation components: Button, Input, NumberInput, Select, Card, StatCard, Table, Tabs, Drawer, Dialog, Toast, Badge, ConfidenceChip, TariffStatusBadge, DemoBadge, LanguageSwitcher, StepProgress, ExplainBlock, WhyNumberDrawer, ChartCard, EmptyState, ErrorState, and SkeletonLoader.
- Storybook gallery variants for light/dark/high-contrast and LTR/RTL.
- Responsive app shell with 264px desktop sidebar, tablet icon rail, top controls, and mobile Home/Bills/Upload/Chat/More navigation. Product routes render honest localized later-phase empty states without fake numbers.
- ESLint custom rule for hard-coded JSX text and user-facing labels, Vitest unit-test setup, Playwright plus axe browser-test setup, GitHub Actions, pre-commit hooks, and the i18n key checker.

## 2) How to run

Prerequisites: Node.js 20+, Corepack/pnpm 9, Python 3.12, uv, and Docker Compose.

```text
copy .env.example .env
corepack enable
pnpm install
uv sync --project apps/api --group dev
docker compose up --build
```

Open `http://localhost:3000/en`, `http://localhost:3000/hi`, `http://localhost:3000/en/components`, and `http://localhost:8000/health`.

Validation commands:

```text
pnpm i18n:check
pnpm typecheck
pnpm lint
pnpm test
pnpm api:test
pnpm test:e2e
```

## 3) What is tested

Static checks completed in the build environment:

- i18n key check: passed for 23 catalogs.
- JSON parsing: passed for all 23 catalogs plus package manifests.
- Python API compile check: passed.
- Compose YAML structure: passed; all five services and all five health checks are present.
- Repository boundary inventory: passed; required top-level folders and files are present.
- obvious direct JSX text scan: no direct logo/close/navigation-symbol literals remain in application components.

Runtime checks are set up but not executed here because Docker and pnpm were unavailable and JavaScript dependency installation was intentionally not performed. Python API packages were also not installed in this environment.

## 4) Known gaps

- Docker Compose startup, `/health`, Next.js rendering, Storybook rendering, Vitest, Playwright, axe, ESLint, and TypeScript must be run once on a machine with the declared dependencies installed.
- Phase 1 translation coverage, regional settings, complete font subsets, translation status UI, script variants, draft tooling, and all-locale visual tests are not started.
- No authentication, bill upload, OCR, tariff rates, calculation engines, AI calls, savings numbers, database domain tables, or live integrations are implemented.
- The MinIO service is wired for local use; bucket provisioning and signed-upload workflows belong to later phases.

## 5) First three tasks for Phase 1

1. Build the locale registry runtime around the active `en`/`hi` foundation, add the remaining locale activation workflow, regional settings, script variants, and per-locale font subsets.
2. Implement translation status/fallback tooling, `tools/translate_draft.py`, glossary-driven draft validation, and the admin Language Content foundation.
3. Add Playwright visual smoke coverage for landing, auth/onboarding, settings, all active locales, mobile/desktop widths, direction, font loading, and missing-glyph detection before expanding locale activation.
