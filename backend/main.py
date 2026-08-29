from contextlib import asynccontextmanager
from typing import Annotated


from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

from backend.database import create_db_and_tables, get_session
from backend.models import (
    Product,
    ProductCreate,
    ProductPublic,
    StockMovement,
    StockMovementCreate,
    StockMovementPublic,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="Smart Inventory API",
    description="API for managing products and stock movements",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:8001",
        "http://localhost:8001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SessionDep = Annotated[Session, Depends(get_session)]


@app.get("/")
def root():
    return {"message": "Smart Inventory API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Create a product
@app.post(
    "/products",
    response_model=ProductPublic,
    status_code=status.HTTP_201_CREATED
)
def create_product(
    product_data: ProductCreate,
    session: SessionDep
):
    existing_product = session.exec(
        select(Product).where(Product.sku == product_data.sku)
    ).first()

    if existing_product:
        raise HTTPException(
            status_code=409,
            detail="A product with this SKU already exists"
        )

    product = Product.model_validate(product_data)

    session.add(product)
    session.commit()
    session.refresh(product)

    return product


# Get all products
@app.get("/products", response_model=list[ProductPublic])
def list_products(session: SessionDep):
    return session.exec(
        select(Product).order_by(Product.name)
    ).all()


# Get one product
@app.get("/products/{product_id}", response_model=ProductPublic)
def get_product(product_id: int, session: SessionDep):
    product = session.get(Product, product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


# Update a product
@app.put("/products/{product_id}", response_model=ProductPublic)
def update_product(
    product_id: int,
    product_data: ProductCreate,
    session: SessionDep
):
    product = session.get(Product, product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    duplicate_sku = session.exec(
        select(Product).where(
            Product.sku == product_data.sku,
            Product.id != product_id
        )
    ).first()

    if duplicate_sku:
        raise HTTPException(
            status_code=409,
            detail="Another product already uses this SKU"
        )

    product.name = product_data.name
    product.sku = product_data.sku
    product.buying_price = product_data.buying_price
    product.selling_price = product_data.selling_price
    product.quantity = product_data.quantity
    product.threshold = product_data.threshold

    session.add(product)
    session.commit()
    session.refresh(product)

    return product


# Delete a product safely
@app.delete(
    "/products/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_product(product_id: int, session: SessionDep):
    product = session.get(Product, product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    existing_movement = session.exec(
        select(StockMovement).where(
            StockMovement.product_id == product_id
        )
    ).first()

    if existing_movement:
        raise HTTPException(
            status_code=409,
            detail=(
                "This product cannot be deleted because "
                "it has stock movement history"
            )
        )

    session.delete(product)
    session.commit()

# Get products that are running low


@app.get("/inventory/low-stock", response_model=list[ProductPublic])
def get_low_stock_products(session: SessionDep):
    products = session.exec(select(Product)).all()

    return [
        product
        for product in products
        if product.quantity <= product.threshold
    ]

# Record stock entering or leaving the inventory


@app.post(
    "/stock-movements",
    response_model=StockMovementPublic,
    status_code=status.HTTP_201_CREATED
)
def create_stock_movement(
    movement_data: StockMovementCreate,
    session: SessionDep
):
    product = session.get(Product, movement_data.product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if movement_data.movement_type == "OUT":
        if movement_data.quantity > product.quantity:
            raise HTTPException(
                status_code=400,
                detail="Insufficient stock"
            )

        product.quantity -= movement_data.quantity

    else:
        product.quantity += movement_data.quantity

    movement = StockMovement(
        product_id=movement_data.product_id,
        movement_type=movement_data.movement_type,
        quantity=movement_data.quantity,
        note=movement_data.note
    )

    session.add(product)
    session.add(movement)
    session.commit()
    session.refresh(movement)

    return movement


# Get the complete stock movement history
@app.get(
    "/stock-movements",
    response_model=list[StockMovementPublic]
)
def list_stock_movements(session: SessionDep):
    statement = select(StockMovement).order_by(
        StockMovement.created_at.desc()
    )

    return session.exec(statement).all()


# Get stock movements for one product
@app.get(
    "/products/{product_id}/stock-movements",
    response_model=list[StockMovementPublic]
)
def get_product_stock_movements(
    product_id: int,
    session: SessionDep
):
    product = session.get(Product, product_id)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    statement = (
        select(StockMovement)
        .where(StockMovement.product_id == product_id)
        .order_by(StockMovement.created_at.desc())
    )

    return session.exec(statement).all()
