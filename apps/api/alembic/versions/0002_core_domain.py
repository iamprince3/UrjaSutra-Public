"""Create core domain tables for the integrated release.

Revision ID: 0002_core_domain
Revises: 0001_initial_empty
"""

from typing import Sequence, Union

import sqlalchemy as sa

from alembic import op

revision: str = "0002_core_domain"
down_revision: Union[str, None] = "0001_initial_empty"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _id() -> sa.Column:
    return sa.Column("id", sa.Uuid(), primary_key=True)


def _timestamps() -> list[sa.Column]:
    return [
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
    ]


def upgrade() -> None:
    op.create_table(
        "organizations",
        _id(),
        *_timestamps(),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("status", sa.String(40), nullable=False, server_default="active"),
    )
    op.create_table(
        "users",
        _id(),
        *_timestamps(),
        sa.Column("organization_id", sa.Uuid(), sa.ForeignKey("organizations.id"), nullable=True),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("role", sa.String(40), nullable=False, server_default="consumer"),
        sa.Column("locale", sa.String(12), nullable=False, server_default="en"),
        sa.Column("consent_status", sa.String(40), nullable=False, server_default="pending"),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_users_organization_id", "users", ["organization_id"])
    op.create_table(
        "properties",
        _id(),
        *_timestamps(),
        sa.Column("organization_id", sa.Uuid(), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("user_type", sa.String(40), nullable=False),
        sa.Column("region", sa.String(120), nullable=False),
    )
    op.create_index("ix_properties_organization_id", "properties", ["organization_id"])
    op.create_table(
        "meters",
        _id(),
        *_timestamps(),
        sa.Column("property_id", sa.Uuid(), sa.ForeignKey("properties.id"), nullable=False),
        sa.Column("masked_identifier", sa.String(80), nullable=False),
        sa.Column("adapter_type", sa.String(60), nullable=False, server_default="manual_upload"),
        sa.Column("status", sa.String(40), nullable=False, server_default="unconnected"),
    )
    op.create_index("ix_meters_property_id", "meters", ["property_id"])
    op.create_table(
        "bills",
        _id(),
        *_timestamps(),
        sa.Column("meter_id", sa.Uuid(), sa.ForeignKey("meters.id"), nullable=False),
        sa.Column("period_start", sa.DateTime(timezone=True), nullable=False),
        sa.Column("period_end", sa.DateTime(timezone=True), nullable=False),
        sa.Column("file_object_key", sa.String(500), nullable=True),
        sa.Column("status", sa.String(40), nullable=False, server_default="uploaded"),
        sa.Column("source", sa.String(80), nullable=False, server_default="user_upload"),
    )
    op.create_index("ix_bills_meter_id", "bills", ["meter_id"])
    op.create_table(
        "bill_fields",
        _id(),
        *_timestamps(),
        sa.Column("bill_id", sa.Uuid(), sa.ForeignKey("bills.id"), nullable=False),
        sa.Column("canonical_id", sa.String(100), nullable=False),
        sa.Column("value_json", sa.JSON(), nullable=False),
        sa.Column("unit", sa.String(40), nullable=True),
        sa.Column("confidence", sa.Numeric(5, 4), nullable=False),
        sa.Column("needs_verification", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("source_bbox", sa.JSON(), nullable=True),
        sa.Column("verified_by_user", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_bill_fields_bill_id", "bill_fields", ["bill_id"])
    op.create_table(
        "tariff_versions",
        _id(),
        *_timestamps(),
        sa.Column("utility", sa.String(160), nullable=False),
        sa.Column("state", sa.String(120), nullable=False),
        sa.Column("version", sa.String(80), nullable=False),
        sa.Column("status", sa.String(40), nullable=False, server_default="SAMPLE_NOT_OFFICIAL"),
        sa.Column("effective_from", sa.DateTime(timezone=True), nullable=True),
        sa.Column("effective_to", sa.DateTime(timezone=True), nullable=True),
        sa.Column("rules", sa.JSON(), nullable=False),
        sa.Column("source_reference", sa.JSON(), nullable=False),
        sa.Column("verified_by", sa.String(200), nullable=True),
    )
    op.create_index("ix_tariff_versions_utility", "tariff_versions", ["utility"])
    op.create_table(
        "consumption_records",
        _id(),
        *_timestamps(),
        sa.Column("meter_id", sa.Uuid(), sa.ForeignKey("meters.id"), nullable=False),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column("energy_kwh", sa.Numeric(14, 4), nullable=False),
        sa.Column("demand_kw", sa.Numeric(14, 4), nullable=True),
        sa.Column("power_factor", sa.Numeric(6, 4), nullable=True),
        sa.Column("source", sa.String(80), nullable=False, server_default="mock"),
    )
    op.create_index("ix_consumption_records_meter_id", "consumption_records", ["meter_id"])
    op.create_index("ix_consumption_records_timestamp", "consumption_records", ["timestamp"])
    op.create_table(
        "simulations",
        _id(),
        *_timestamps(),
        sa.Column("property_id", sa.Uuid(), sa.ForeignKey("properties.id"), nullable=False),
        sa.Column("inputs", sa.JSON(), nullable=False),
        sa.Column("outputs", sa.JSON(), nullable=False),
        sa.Column("assumptions", sa.JSON(), nullable=False),
        sa.Column("status", sa.String(40), nullable=False, server_default="estimate"),
    )
    op.create_index("ix_simulations_property_id", "simulations", ["property_id"])
    op.create_table(
        "ai_conversations",
        _id(),
        *_timestamps(),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("locale", sa.String(12), nullable=False, server_default="en"),
        sa.Column("consented", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("messages", sa.JSON(), nullable=False),
    )
    op.create_index("ix_ai_conversations_user_id", "ai_conversations", ["user_id"])
    op.create_table(
        "audit_logs",
        _id(),
        *_timestamps(),
        sa.Column("organization_id", sa.Uuid(), sa.ForeignKey("organizations.id"), nullable=True),
        sa.Column("actor_id", sa.Uuid(), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("action", sa.String(120), nullable=False),
        sa.Column("entity_type", sa.String(80), nullable=False),
        sa.Column("entity_id", sa.String(80), nullable=True),
        sa.Column("detail", sa.JSON(), nullable=False),
        sa.Column("correlation_id", sa.String(80), nullable=True),
        sa.Column("pii_redacted", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.create_index("ix_audit_logs_organization_id", "audit_logs", ["organization_id"])


def downgrade() -> None:
    op.drop_table("audit_logs")
    op.drop_table("ai_conversations")
    op.drop_table("simulations")
    op.drop_table("consumption_records")
    op.drop_table("tariff_versions")
    op.drop_table("bill_fields")
    op.drop_table("bills")
    op.drop_table("meters")
    op.drop_table("properties")
    op.drop_table("users")
    op.drop_table("organizations")
