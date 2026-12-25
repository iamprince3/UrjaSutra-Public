# UrjaSutra | Engineering case study

An integrated demo that explores how a household can move from reading a synthetic electricity bill to evaluating a scenario.

![Workflow schematic](portfolio-architecture.svg)

The diagram shows project structure, not a running UI or a new runtime test.

## Design decision

Keep decimal-based computations in the demo API and make dataset and estimate labels visible in the UI. Use explicit, typed adapter boundaries so mock input is never mistaken for a connected meter or official tariff feed.

## Workflow

| Stage | Scope in the project |
| --- | --- |
| Understand | Synthetic bill and trends |
| Diagnose | Deterministic demo engines |
| Evaluate | Assumptions and simulations |

## Evidence and boundary

This is the documented Phase 0–11 demo, not a connected utility service. Data and tariff records are synthetic samples, chat is rule-based, and adapters are mocks. No rates, savings, hardware responses or production readiness were verified anew.

## Continue reading

[Web and API workspaces](../apps/) · [Run locally](../README.md#run-locally)
