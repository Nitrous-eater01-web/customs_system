"""create api keys

Revision ID: 9e26dec3ba4c
Revises: cce9e81f793e
Create Date: 2026-01-19 11:24:55.655027

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9e26dec3ba4c'
down_revision: Union[str, Sequence[str], None] = 'cce9e81f793e'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
