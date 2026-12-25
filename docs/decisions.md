# UrjaSutra decisions

## 2026-10-02 — Phase 0 foundation

1. **Phase-by-phase delivery:** Only Phase 0 is implemented. Upload, OCR, billing, tariffs, AI, savings, and simulation remain outside the current scope.
2. **Package manager:** pnpm 9 is the workspace standard. A lockfile will be generated when dependencies are installed in an environment with package-network access.
3. **Web/API boundary:** Next.js owns locale-aware rendering and the reusable UI foundation. FastAPI owns the backend boundary and exposes health/readiness scaffolding only in Phase 0.
4. **Tariff honesty:** No tariff rates or utility rules are seeded. The tariff directory is a schema/data boundary for later phases.
5. **Language honesty:** The registry includes all 22 supported Indian locales, but Phase 0 message files contain only foundation strings. Full translation coverage and machine-draft status belong to Phase 1.
6. **Docker verification:** Docker was not available in the build environment. Compose files are statically authored and must be run on a host with Docker before claiming container startup is verified.
7. **Active locales:** The registry defines English plus all 22 supported Indian locales, but Phase 0 routes and exposes only `en` and `hi`; the remaining catalogs are key-shape placeholders until Phase 1 translation work.
8. **Business-feature boundary:** App routes use honest empty states. No bills, OCR output, tariff rates, savings figures, live utility data, or AI responses are claimed in Phase 0.

## 2026-10-03 — Integrated Phase 0–11 demo release

1. **Single integrated release:** The user requested all phases in one implementation. The repository now connects the specified workflow surfaces through deterministic demo engines and regression boundaries rather than pretending that all external providers are live.
2. **Demo-first integration boundary:** The first release uses labelled demo data, rule-based chat, sample-only tariffs, and mock adapters. Real OCR/LLM/auth/email/utility/hardware credentials are intentionally deferred.
3. **Tariff safety:** No official rates are invented. Every seeded utility structure remains `SAMPLE_NOT_OFFICIAL` until the user provides traceable source documents and an approval workflow is completed.
4. **Hosting gate:** The target market is India, but no deployment provider, project/server, domain, region, or cloud account was specified. No online publish is claimed until that destination is explicit.
5. **Runtime honesty:** Docker, package installation, browser execution, and production security checks must be run on an environment with the required dependencies. Static repository work does not count as a hosted production verification.
