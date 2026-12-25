# Tariff authoring

Phase 0 provides the directory and documentation boundary only. No tariff rates are present.

A later tariff implementation must require, at minimum:

- utility, state, consumer category, and voltage level;
- tariff order number and issuing commission;
- effective-from and effective-to dates;
- version and source URL/document reference;
- verification status, `verified_by`, and `verified_at`;
- deterministic rules for energy, demand, fixed, TOD, PF, taxes, and other charges.

Files marked `SAMPLE_NOT_OFFICIAL`, `unverified`, or `expired` must be visually labelled and must not be presented as current billing truth.
