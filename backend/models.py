from datetime import datetime, timezone
from typing import Literal

from sqlmodel import Field, SQLModel


class ProductBase(SQLModel):
    name: str = Field(min_length=2, max_length=100)
    sku: str = Field(min_length=2, max_length=50, index=True)
    buying_price: float = Field(ge=0)
    selling_price: float = Field(ge=0)
    quantity: int = Field(default=0, ge=0)
    threshold: int = Field(default=5, ge=0)


class Product(ProductBase, table=True):
    id: int | None = Field(default=None, primary_key=True)


class ProductCreate(ProductBase):
    pass


class ProductPublic(ProductBase):
    id: int


class StockMovementCreate(SQLModel):
    product_id: int
    movement_type: Literal["IN", "OUT"]
    quantity: int = Field(gt=0)
    note: str | None = Field(default=None, max_length=200)


class StockMovement(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    product_id: int = Field(foreign_key="product.id", index=True)
    movement_type: str
    quantity: int
    note: str | None = None
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class StockMovementPublic(SQLModel):
    id: int
    product_id: int
    movement_type: str
    quantity: int
    note: str | None
    created_at: datetime
