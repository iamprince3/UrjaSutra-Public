# UrjaSutra architecture — integrated Phase 0–11 demo

```mermaid
flowchart LR
  Browser[Next.js locale-aware workflow UI] -->|HTTP| API[FastAPI deterministic demo/API boundary]
  API --> DB[(PostgreSQL 16 domain schema)]
  API --> Cache[(Redis)]
  API --> Objects[(MinIO / S3-compatible storage boundary)]
  API --> Engines[Decimal calculation and demo engines]
  API --> Adapters[Typed mock/live adapter contracts]
  Engines --> Data[(Schemas, glossary, demo data)]
```

## Boundaries

- `apps/web`: locale-aware App Router workflows, design system, component library, Storybook, and message loading.
- `apps/api`: FastAPI application factory, safe errors, domain models, demo workflow endpoints, deterministic engines, and adapter contracts.
- `data/`: extracted-bill, tariff, opportunity schemas, glossary, bill labels, and clearly labelled demo records. No official tariff rates are included.
- `ai/`: prompt, agent, and validator boundaries. The current release uses a rule-based grounded demo assistant; no external LLM provider is connected.
- `tools/`: i18n key validation and future translation/tariff tooling boundaries.

## Persistence and privacy boundary

PostgreSQL migrations define organizations, users, properties, meters, bills, bill fields, tariffs, interval records, simulations, conversations, and audit logs. Production tenancy, encryption, retention, consent, hard-delete, object scanning, signed URLs, and secrets management must be enabled and verified before real data is connected.

The integrated local release is demo-only. Synthetic identifiers are masked, sample tariffs remain `SAMPLE_NOT_OFFICIAL`, and mock adapters never issue hardware or utility commands.
