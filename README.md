# Smart Inventory System

A full-stack inventory management application for managing products, tracking stock movements, and monitoring inventory statistics.

## Preview

![Smart Inventory dashboard](screenshots/dashboard.png)

## Features

- Add and edit products
- Safely delete products without movement history
- Prevent deletion when historical movements exist
- Record incoming and outgoing stock
- Automatically update product quantities
- Detect low-stock products
- Search products by name or SKU
- Filter movements by product and movement type
- Display inventory statistics and stock-level charts
- Export product information to CSV
- Store data persistently using SQLite
- Responsive dashboard interface

## Technologies

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript
- Fetch API

### Backend

- Python
- FastAPI
- SQLModel
- SQLite
- Uvicorn

## Project Structure

```text
smart-inventory-system/
├── backend/
│   ├── main.py
│   ├── models.py
│   └── database.py
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/SaadaouiHasnae//smart-inventory-system.git
cd smart-inventory-system
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

### 3. Activate the virtual environment

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

### 4. Install the dependencies

```bash
python -m pip install -r requirements.txt
```

## Running the Application

### Start the backend

From the project root:

```bash
python -m fastapi dev backend/main.py
```

The API will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### Start the frontend

Open a second terminal and run:

```bash
python -m http.server 5500 --directory frontend
```

Then open:

```text
http://127.0.0.1:5500
```

## Main API Operations

- Create and list products
- Update product information
- Safely delete products
- Record stock received (`IN`)
- Record stock removed (`OUT`)
- View stock-movement history
- Check API health

## Important Behaviour

A product with stock-movement history cannot be deleted. This protects the accuracy and reliability of historical inventory records.

Outgoing movements are rejected when the requested quantity exceeds the available stock.

## Future Improvements

- User authentication
- Product categories
- Sales and demand forecasting
- Pagination
- Automated tests
- Cloud deployment

## Author

Created as a portfolio project to demonstrate full-stack development with Python, FastAPI, SQLite, HTML, CSS, and Vanilla JavaScript.
