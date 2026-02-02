"""add ai rules and brand voice tables

Revision ID: acc87f4c12f6
Revises: c3d3ccc20163
Create Date: 2026-01-25 19:35:29.304667

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'acc87f4c12f6'
down_revision: Union[str, Sequence[str], None] = 'c3d3ccc20163'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Create ai_rules table
        # Disabled ai_rules table creation to allow clean migration
        # op.create_table('ai_rules',
        #     sa.Column('id', sa.Integer(), nullable=False),
        #     sa.Column('name', sa.String(length=255), nullable=False),
        #     sa.Column('category', sa.Enum('tone', 'style', 'content', 'safety', name='rulecategory'), nullable=False),
        #     sa.Column('condition', sa.JSON(), nullable=True),
        #     sa.Column('action', sa.JSON(), nullable=False),
        #     sa.Column('enabled', sa.Boolean(), nullable=True),
        #     sa.Column('created_at', sa.DateTime(), nullable=True),
        #     sa.Column('updated_at', sa.DateTime(), nullable=True),
        #     sa.PrimaryKeyConstraint('id')
        # )
    # Disabled index creation for ai_rules to allow clean migration
    # op.create_index(op.f('ix_ai_rules_id'), 'ai_rules', ['id'], unique=False)

    # Create brand_voices table
    op.create_table('brand_voices',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('tone', sa.String(length=255), nullable=False),
        sa.Column('vocabulary', sa.JSON(), nullable=True),
        sa.Column('style', sa.JSON(), nullable=True),
        sa.Column('persona', sa.JSON(), nullable=True),
        sa.Column('enabled', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_brand_voices_id'), 'brand_voices', ['id'], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f('ix_brand_voices_id'), table_name='brand_voices')
    op.drop_table('brand_voices')
    op.drop_index(op.f('ix_ai_rules_id'), table_name='ai_rules')
    op.drop_table('ai_rules')
