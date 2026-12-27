# UrjaSutra — Electricity Decision Platform Demo

**Prince Kumar | Sandip University | v1.0 | 27 December 2026**

Source: https://github.com/iamprince3/UrjaSutra-Public — commit `f0e6d8b23fae10c5524cca49036de3e4d627fb66`

## 1. Project metadata
Target: Next.js, Node 20+, pnpm 9, Python 3.12, uv, Docker Compose

## 2. Executive summary
Organize electricity decision workflows with transparent data provenance, explicit synthetic tariffs and mock interfaces.

Integrated Phase 0–11 demonstration implements Read→Understand→Diagnose→Simulate→Optimize→Act using deterministic Decimal calculations, demo API and SQLAlchemy/Alembic types.

> **Recorded evidence:** Public source includes demo engines and test infrastructure; no rates, savings, hardware responses or production readiness were verified anew. No real provider or LLM is connected.

> **Scope:** Synthetic demo data not for billing; sample tariffs not official; rule-based chat and mock adapters only. No live meter data, notification or physical action.

## 3. Software & PC environment
| Dependency | Requirement |
| --- | --- |
| Node | 20+, Corepack/pnpm 9 |
| Python | 3.12 and uv |
| Service | Docker Compose |
| Configuration | .env.example; no real secrets |

## 4. System architecture and BOM

```mermaid
flowchart LR
  N0["Synthetic data"] --> N1
  N1["Demo API engines"] --> N2
  N2["Next.js workspaces"] --> N3
  N3["Mock adapters & reports"]
```

| Component | Specification | Qty |
| --- | --- | --- |
| Workstation | Next.js, Node 20+, pnpm 9, Python 3.12, uv, Docker Compose | 1 |
| Data / simulation | Synthetic sample data; SQLite/domain boundaries and mock adapters | software |
| Physical PLC/field equipment | Not connected/verified in public source | 0 |

UI localhost:3000/en or /hi; demo API localhost:8000/health and /api/v1/demo/dashboard; Storybook localhost:6006. Adapter interfaces mock only.

## 5. I/O and tags
| Address | Tag | Type | Meaning |
| --- | --- | --- | --- |
| Dataset | bill history / tariff | Decimal | Synthetic values |
| UI | simulation input | numeric | Demo estimates |
| Demo API | /api/v1/demo/* | JSON | Workflow responses |
| Adapters | MQTT / Modbus / meter | mock | No physical connection |
| Locales | en, hi and 22 registry | language code | Active vs fallback |

## 6. Sequence
1. Initialize local services only with sample configuration.
2. Choose English or Hindi and open dashboard.
3. Inspect sample bills, simulator, recommendations and rule-based chat.
4. Confirm labels DEMO_DATASET_NOT_FOR_BILLING and SAMPLE_NOT_OFFICIAL.
5. Review output estimates and avoid actual utility actions.

Local deterministic preview; no real authentication, OCR, AI provider, IoT or utility action.

## 7. Program structure
| Layer | Responsibility |
| --- | --- |
| apps/web/ | Next.js UI |
| apps/api/ | FastAPI demo endpoints |
| data/schemas/ | Structured contracts |
| ai/ | Rule-based agents and validators |
| apps/api/tests/ | Demo workflows/engine tests |

## 8. Key logic
### Decimal calculations
Deterministic demo bill, trends, anomaly wording and simulation; no real billing.

### Typed boundaries
MQTT, Modbus, BMS and utility adapter contracts deliberately mocked.

### Numeric grounding
Rule-based demo chat relies on known demo values, not live LLM.

## 9. Safety / alarms
| Condition | Cause | Action |
| --- | --- | --- |
| Missing provider | Mock boundaries only | Do not attempt real credentials |
| Demo tariff | Not official | Verify actual utility tariff independently |
| Unexpected input | Schema validation | Correct synthetic scenario |

## 10. Commissioning
1. Clone the public repository (UrjaSutra-Public) or download ZIP and extract into a clean folder.
2. Preserve the pinned source and archived evidence; use a separate writable review copy.
3. Copy .env.example .env; keep only demo values.
4. corepack enable
5. pnpm install
6. uv sync --project apps/api --group dev
7. docker compose up --build
8. Open localhost:3000/en and localhost:8000/health.

## 11. Troubleshooting
| Issue | Response |
| --- | --- |
| Production readiness | Explicitly unverified; do not expose publicly without review. |
| Tariff or savings confusion | Label synthetic and estimates. |
| No actual screenshot | Public repo provides schematic, not runtime capture; no reconstructed screenshot. |

## 12. HMI / evidence and conclusion
The integrated demo exposes deterministic electricity workflows and interface contracts. Production data, full runtime verification, live tariff sourcing and real integrations remain separate.

Sources:
- https://github.com/iamprince3/UrjaSutra-Public/blob/f0e6d8b23fae10c5524cca49036de3e4d627fb66/README.md
- https://github.com/iamprince3/UrjaSutra-Public/blob/f0e6d8b23fae10c5524cca49036de3e4d627fb66/docs/PORTFOLIO-CASE-STUDY.md
- https://github.com/iamprince3/UrjaSutra-Public/blob/f0e6d8b23fae10c5524cca49036de3e4d627fb66/apps/api/tests/test_demo_engine.py
- https://github.com/iamprince3/UrjaSutra-Public/blob/f0e6d8b23fae10c5524cca49036de3e4d627fb66/apps/api/tests/test_demo_workflows.py
- https://github.com/iamprince3/UrjaSutra-Public/blob/f0e6d8b23fae10c5524cca49036de3e4d627fb66/data/schemas/