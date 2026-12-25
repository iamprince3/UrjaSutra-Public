# UrjaSutra V4 Architecture Assessment & Design

## Architecture Assessment (v3 to v4)

**Existing (v3):**
- Simple Next.js + FastAPI + PostgreSQL + Redis + MinIO stack.
- Pipeline: Bill -> OCR (mock) -> Analysis (mock/deterministic) -> Dashboard.
- Hardcoded/deterministic mock engines for demo purposes.
- Isolated, basic agent structure in `ai/` directory (rule-based).

**Missing (v4 Requirements):**
- `UrjaTwin` (Energy Digital Twin) central object.
- `EvidenceGraph` for full data provenance.
- Formal `DataQualityEngine`.
- Centralized `ModelRegistry` and dynamic `ModelRouter`.
- Deep Model Families (A-H) for OCR, tariffs, reconciliation, consumption, forecasting, anomalies, load profiles, savings, recommendations.
- `DashboardReasoningEngine` (7 layers of reasoning).
- `CounterfactualEngine` and `OptimizationEngine`.
- `EnergyEventEngine` and `ContextEngine`.
- `ModelEvaluationService` for continuous ML evaluation.

**Conflicting (v3 vs v4):**
- **Mental Model:** v3 treats bills as the center. v4 treats the `UrjaTwin` (the physical/electrical reality of the site) as the center.
- **AI Use:** v3 mocks AI with deterministic rules. v4 requires a Tool-First, multi-agent AI architecture routed safely.
- **Dashboard:** v3 is a static view of numbers. v4 is a living, reasoning engine presenting *insights* dynamically.

**Upgrade Required:**
- Complete refactoring of the backend to center around the `UrjaTwin` and `Canonical Energy Model`.
- Implementation of the `DataQualityEngine` and `EvidenceGraph` at the lowest data ingestion level.
- Creation of the `Intelligence Orchestrator` and `Model Router` to manage the AI components safely.

---

## 1. Final Architecture Diagram

```mermaid
flowchart TD
    subgraph Users & Sites
        U[User / Site]
    end

    subgraph Data Ingestion Layer
        DI[Ingestion Router]
        B[Bills & Documents]
        M[Smart Meters]
        D[DER: Solar/Battery/EV]
        I[IoT/Manual Inputs]
        DI --> B & M & D & I
    end

    subgraph Canonical Energy Model
        CEM[Normalization Engine]
        CEM -->|Produces| O[Energy Observations]
    end

    subgraph Energy Digital Twin
        UT[UrjaTwin Core]
        UT --> ID[Identity]
        UT --> EL[Electrical]
        UT --> BL[Billing]
        UT --> OP[Operations]
        UT --> DE[Distributed Energy]
        UT --> IN[Intelligence State]
        UT --> DQ[Data Quality]
    end

    subgraph Intelligence Engines
        MR[Model Registry & Router]
        OBS[Observation/Diagnosis]
        PRE[Prediction/Forecasting]
        SIM[Simulation/Counterfactual]
    end
    
    subgraph Orchestration
        IO[Intelligence Orchestrator]
        DRE[Dashboard Reasoning Engine]
    end

    U --> DI
    B & M & D & I --> CEM
    O --> UT
    
    UT <--> MR
    MR --> OBS & PRE & SIM
    
    OBS & PRE & SIM --> IO
    IO --> DRE
    
    DRE --> UI[Prioritized Decisions / UI]
```

---

## 2. Repository Structure

```text
urjasutra/
├── apps/
│   ├── web/                    # Next.js App Router
│   ├── api/                    # FastAPI core
│   └── workers/                # Celery/ARQ for background ML/AI processing
├── core/
│   ├── twin/                   # UrjaTwin state management & schemas
│   ├── model/                  # Canonical Energy Model schemas
│   └── evidence/               # EvidenceGraph construction
├── intelligence/
│   ├── orchestrator/           # Intelligence Orchestrator
│   ├── reasoning/              # Dashboard Reasoning Engine
│   ├── router/                 # Model Router
│   ├── registry/               # Model Registry definition
│   └── evaluation/             # Model Evaluation Service
├── models/                     # Model Families (A-H)
│   ├── document/               # Family A: Document Intelligence
│   ├── tariff/                 # Family B: Tariff Intelligence
│   ├── reconciliation/         # Family C: Bill Reconciliation
│   ├── consumption/            # Family D: Consumption Intelligence
│   ├── forecasting/            # Family E: Forecasting
│   ├── anomaly/                # Family F: Anomaly Intelligence
│   ├── load_profile/           # Family G: Load Profile Estimator
│   └── opportunity/            # Family H: Savings Discovery
├── agents/                     # AI Agent Architecture (Tool-first)
│   ├── orchestrator.py
│   ├── document_agent.py
│   ├── tariff_agent.py
│   └── ...
├── data/
│   ├── ingestion/              # Data Ingestion Layer adapters
│   └── quality/                # DataQualityEngine
├── db/                         # Database Architecture
├── tests/
└── infrastructure/             # Deployment Architecture
```

---

## 3. Canonical Data Model

```typescript
// All incoming data must normalize to this before entering the UrjaTwin
interface EnergyObservation {
    id: string;
    timestamp: string; // ISO 8601
    siteId: string;
    meterId?: string;
    metric: MetricType; // energy_import_kwh, demand_kw, voltage, etc.
    value: number;
    unit: string;
    source: SourceType; // OCR, SmartMeter, UserInput, etc.
    quality: QualityStatus; // Verified, Extracted, Estimated, Missing
    confidence: number; // 0.0 to 1.0
    evidenceId: string; // Link to EvidenceGraph node
}

enum MetricType {
    energy_import_kwh = 'energy_import_kwh',
    energy_export_kwh = 'energy_export_kwh',
    demand_kw = 'demand_kw',
    demand_kva = 'demand_kva',
    power_factor = 'power_factor',
    // ...
}
```

---

## 4. UrjaTwin Schema

```typescript
interface UrjaTwin {
    identity: {
        userId: string;
        organizationId?: string;
        siteId: string;
        serviceConnectionDetails: ConnectionDetails;
    };
    electrical: {
        currentDemand: EnergyObservation;
        currentVoltage: EnergyObservation;
        currentPF: EnergyObservation;
        // ... historical series referenced
    };
    billing: {
        currentTariffId: string;
        latestBillId: string;
        historicalBills: string[]; // Bill IDs
    };
    operations: {
        operatingHours: Schedule[];
        knownEquipment: Equipment[];
        peakPeriods: TimeRange[];
    };
    distributedEnergy: {
        solarCapacityKW?: number;
        batteryCapacityKWh?: number;
        evChargers?: EVCharger[];
    };
    intelligence: {
        activeAnomalies: Anomaly[];
        activeOpportunities: Opportunity[];
        forecastState: Forecast;
    };
    dataQuality: {
        overallConfidenceScore: number;
        dimensions: Record<string, number>; // Bill fields, Tariff match, etc.
    };
}
```

---

## 5. Model Registry

```typescript
interface ModelDefinition {
    modelId: string;
    modelType: 'deterministic' | 'statistical' | 'ml' | 'llm';
    version: string;
    purpose: string;
    inputs: string[];
    outputs: string[];
    trainingDataRef?: string;
    evaluationMetrics: Record<string, number>;
    limitations: string[];
    confidenceMethod: 'ensemble' | 'probabilistic' | 'rule-based';
    deploymentStatus: 'active' | 'shadow' | 'deprecated';
}

// Managed by the ModelRouter to route tasks appropriately (e.g. Rule -> Small Model -> LLM)
```

---

## 6. Calculation Engine Architecture

A purely deterministic engine that guarantees reproducible math.

- **Inputs:** Canonical Energy Model data + UrjaTwin state.
- **Processing:** Directed Acyclic Graph (DAG) of calculation nodes.
- **Output:** Values + Evidence Links.
- **Rule:** Never allow an LLM to perform arithmetic directly. The LLM must call `calculate_*` tools which invoke this engine.

---

## 7. Evidence Graph

A graph database or relational hierarchy mapping every generated insight back to its raw source.

```text
[Recommendation Node: "Shift Load"] 
  --depends_on--> [Insight Node: "Demand Charge Increased"]
  --depends_on--> [Calculation Node: "Demand Charge = 280 kVA * ₹200"]
  --depends_on--> [Extracted Field Node: "280 kVA"]
  --depends_on--> [Document Bounding Box Node: {x,y,w,h} on Bill.pdf]
```
Users can traverse this graph via the "Why are you recommending this?" UI.

---

## 8. Dashboard Reasoning Engine

A 7-layer pipeline executed upon any `EnergyEvent` (e.g., `BILL_RECEIVED`).

1. **Observe:** Detect changes in the UrjaTwin (e.g., Bill increased).
2. **Explain:** Calculate percentage contributions of the change deterministically.
3. **Diagnose:** Formulate hypotheses (e.g., Peak-period usage increased).
4. **Predict:** Generate forecasts with uncertainty bounds.
5. **Simulate:** Run counterfactuals (What if PF was 0.99?).
6. **Recommend:** Score and rank opportunities via the `OpportunityDiscoveryEngine`.
7. **Verify:** Identify missing data that could improve confidence.

---

## 9. AI Orchestration Architecture

**Tool-First AI:**
- `UrjaSutra Orchestrator` (Main Router)
  - `Document Agent`
  - `Tariff Agent`
  - `Opportunity Agent`
  - `Simulation Agent`
  - `Safety/Grounding Agent`

Agents are strictly restricted from mutating core financial truth. They must communicate via defined Tool Contracts (`get_verified_fields()`, `run_scenario()`, etc.).

---

## 10. Database Architecture

- **PostgreSQL:** Relational data (Identity, Billing, Organizations).
- **TimescaleDB / InfluxDB:** High-volume canonical `EnergyObservation` time-series data.
- **GraphDB / JSONB:** `EvidenceGraph` storage for rapid lineage traversal.
- **Redis:** Caching and `EnergyEventEngine` pub/sub routing.
- **MinIO/S3:** Raw document (PDF, images) and report storage.

---

## 11. API Architecture

REST / GraphQL for data fetching, WebSockets for real-time `EnergyEvent` streams.

- `GET /api/v4/energy-twin/{siteId}`
- `GET /api/v4/dashboard/{siteId}/brief`
- `GET /api/v4/dashboard/{siteId}/opportunities`
- `POST /api/v4/agents/chat` (Tool-enabled interactions)
- `WS /api/v4/events/{siteId}` (Live updates)

---

## 12. UI Information Architecture

**Adaptive Dashboard Modes:**
- **Consumer:** Natural language, high-level summaries ("Your bill increased. See why").
- **Engineering:** Technical metrics (kVA, PF, TOD formulas, trace logs).
- **Executive:** ROI, aggregate costs, benchmarking.

**Core Sections:**
1. Executive Energy State
2. What Changed & Why? (Attention Engine prioritized)
3. Top Opportunities
4. What If? (Simulations)
5. Unknowns (Data Gaps)
6. Next Best Action
7. Ask UrjaSutra

---

## 13. 22-Language Architecture

- Pre-compiled i18n catalogs for deterministic UI text.
- `Translation Agent` in the AI Orchestrator for dynamic LLM responses, instructed to reply in the user's selected locale while maintaining technical accuracy.
- Context Engine injects locale preference into every LLM prompt.

---

## 14. Security Architecture

- **Prompt Injection:** Sandboxing untrusted inputs (OCR text, user prompts).
- **Tool Authorization:** Hard RBAC (Role-Based Access Control) on agent tools. Agents cannot commit changes to billing truth.
- **Data Boundaries:** Multi-tenant row-level security (RLS) in PostgreSQL.
- **PII Masking:** Redaction of sensitive data before hitting any external/internal LLM.

---

## 15. Testing Architecture

- **ModelEvaluationService:** Automated regression testing for OCR, Tariff Matching, Forecasting (MAE/RMSE), and LLM Grounding Pass Rate.
- **Deterministic Checks:** Pytest suites ensuring mathematical engines produce exact outputs for known inputs.
- **E2E Testing:** Playwright tests for UI rendering and reasoning graph traversal.

---

## 16. Deployment Architecture

- **Web:** Vercel / Cloud Run (Next.js)
- **API:** Google Kubernetes Engine (GKE) / Cloud Run (FastAPI)
- **Workers:** Celery/Redis for heavy simulations and OCR.
- **AI Backend:** Managed LLM (Gemini/Vertex AI) with strict VPC boundaries.
- **Degraded Mode:** If LLM is down, FastAPI falls back to deterministic rule-based explanations.
