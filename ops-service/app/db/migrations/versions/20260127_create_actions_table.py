"""
Create actions table for executive briefing and automation flags
"""
revision = '20260127_create_actions_table'
down_revision = 'da05f491cda0'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.create_table(
        'actions',
        sa.Column('id', sa.Integer, primary_key=True, index=True),
        sa.Column('type', sa.String(100), nullable=False),
        sa.Column('payload', sa.JSON, nullable=False),
        sa.Column('status', sa.String(50), default='pending'),
        sa.Column('created_at', sa.DateTime, nullable=False),
        sa.Column('processed_at', sa.DateTime, nullable=True),
    )

def downgrade():
    op.drop_table('actions')
