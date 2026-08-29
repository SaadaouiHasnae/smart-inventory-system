const API_URL = "http://127.0.0.1:8000";

const tableBody = document.querySelector("#products-table-body");
const searchInput = document.querySelector("#search-input");
const exportCsvButton = document.querySelector(
    "#export-csv-button"
);
const stockChart = document.querySelector("#stock-chart");

const totalProductsElement = document.querySelector("#total-products");
const totalUnitsElement = document.querySelector("#total-units");
const lowStockElement = document.querySelector("#low-stock-count");
const inventoryValueElement = document.querySelector("#inventory-value");

const modal = document.querySelector("#product-form-panel");
const openFormButton = document.querySelector("#open-product-form");
const closeFormButton = document.querySelector("#close-product-form");
const cancelFormButton = document.querySelector("#cancel-product-form");

const productForm = document.querySelector("#product-form");
const formMessage = document.querySelector("#form-message");

const productFormTitle = document.querySelector(
    "#product-form-title"
);

const saveProductButton = document.querySelector(
    "#save-product-button"
);

const movementProductFilter = document.querySelector(
    "#movement-product-filter"
);

const movementTypeFilter = document.querySelector(
    "#movement-type-filter"
);

const resetMovementFiltersButton = document.querySelector(
    "#reset-movement-filters"
);
const movementsSection = document.querySelector(
    "#movements-section"
);

const movementsTableBody = document.querySelector(
    "#movements-table-body"
);

const movementModal = document.querySelector(
    "#movement-form-panel"
);

const movementForm = document.querySelector("#movement-form");

const movementMessage = document.querySelector(
    "#movement-message"
);

const movementProduct = document.querySelector(
    "#movement-product"
);

const movementType = document.querySelector("#movement-type");

const movementQuantity = document.querySelector(
    "#movement-quantity"
);

const movementNote = document.querySelector("#movement-note");

const openMovementButton = document.querySelector(
    "#open-movement-form"
);

const closeMovementButton = document.querySelector(
    "#close-movement-form"
);

const cancelMovementButton = document.querySelector(
    "#cancel-movement-form"
);
const totalStockInElement = document.querySelector(
    "#total-stock-in"
);

const totalStockOutElement = document.querySelector(
    "#total-stock-out"
);

const totalMovementsElement = document.querySelector(
    "#total-movements"
);
const dashboardNav = document.querySelector("#dashboard-nav");
const productsNav = document.querySelector("#products-nav");
const movementsNav = document.querySelector("#movements-nav");

let products = [];
let stockMovements = [];
let editingProductId = null;


function formatMoney(value) {
    return new Intl.NumberFormat("en-MA", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value) + " MAD";
}


function formatMovementDate(dateValue) {
    return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(dateValue));
}


function calculateStatistics() {
    const totalProducts = products.length;

    const totalUnits = products.reduce(
        (total, product) => total + product.quantity,
        0
    );

    const lowStockCount = products.filter(
        product => product.quantity <= product.threshold
    ).length;

    const inventoryValue = products.reduce(
        (total, product) => {
            return (
                total +
                product.buying_price * product.quantity
            );
        },
        0
    );

    totalProductsElement.textContent = totalProducts;
    totalUnitsElement.textContent = totalUnits;
    lowStockElement.textContent = lowStockCount;
    inventoryValueElement.textContent =
        formatMoney(inventoryValue);
}
function renderStockChart() {
    if (products.length === 0) {
        stockChart.innerHTML = `
            <p class="empty-message">
                No product data available.
            </p>
        `;

        return;
    }

    const highestQuantity = Math.max(
        ...products.map(product => product.quantity),
        1
    );

    stockChart.innerHTML = products.map(product => {
        const percentage =
            (product.quantity / highestQuantity) * 100;

        const isLowStock =
            product.quantity <= product.threshold;

        const barClass = isLowStock
            ? "chart-bar low"
            : "chart-bar";

        return `
            <div class="chart-row">
                <span
                    class="chart-product"
                    title="${product.name}"
                >
                    ${product.name}
                </span>

                <div class="chart-track">
                    <div
                        class="${barClass}"
                        style="width: ${percentage}%"
                    ></div>
                </div>

                <span class="chart-quantity">
                    ${product.quantity}
                </span>
            </div>
        `;
    }).join("");
}

function renderProducts(productList) {
    if (productList.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No products found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = productList.map(product => {
        const isLowStock =
            product.quantity <= product.threshold;

        const statusClass = isLowStock
            ? "status-low-stock"
            : "status-in-stock";

        const statusText = isLowStock
            ? "Low stock"
            : "In stock";

        return `
            <tr>
                <td>
                    <strong>${product.name}</strong>
                </td>

                <td>${product.sku}</td>

                <td>
                    ${formatMoney(product.buying_price)}
                </td>

                <td>
                    ${formatMoney(product.selling_price)}
                </td>

                <td>${product.quantity}</td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${statusText}
                    </span>
                </td>

                <td>
    <div class="product-actions">
        <button
            type="button"
            class="edit-button"
            data-product-id="${product.id}"
        >
            Edit
        </button>

        <button
            type="button"
            class="delete-button"
            data-product-id="${product.id}"
        >
            Delete
        </button>
    </div>
</td>
            </tr>
        `;
    }).join("");
}


async function loadProducts() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="empty-message">
                Loading products...
            </td>
        </tr>
    `;

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        products = await response.json();

        renderProducts(products);
        calculateStatistics();
        renderStockChart();
    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Could not connect to the API.
                    Make sure FastAPI is running.
                </td>
            </tr>
        `;

        console.error(error);
    }
}


function openProductForm() {
    editingProductId = null;

    productForm.reset();
    formMessage.textContent = "";

    productFormTitle.textContent = "Add a product";
    saveProductButton.textContent = "Save product";

    document.querySelector(
        "#product-threshold"
    ).value = 5;

    modal.classList.remove("hidden");

    document.querySelector("#product-name").focus();
}


function closeProductForm() {
    editingProductId = null;

    modal.classList.add("hidden");
    productForm.reset();

    formMessage.textContent = "";
    productFormTitle.textContent = "Add a product";
    saveProductButton.textContent = "Save product";
}


function openEditProductForm(productId) {
    const product = products.find(
        item => item.id === productId
    );

    if (!product) {
        return;
    }

    editingProductId = product.id;

    document.querySelector("#product-name").value =
        product.name;

    document.querySelector("#product-sku").value =
        product.sku;

    document.querySelector("#buying-price").value =
        product.buying_price;

    document.querySelector("#selling-price").value =
        product.selling_price;

    document.querySelector("#product-quantity").value =
        product.quantity;

    document.querySelector("#product-threshold").value =
        product.threshold;

    formMessage.textContent = "";
    productFormTitle.textContent = "Edit product";
    saveProductButton.textContent = "Update product";

    modal.classList.remove("hidden");
}


openFormButton.addEventListener(
    "click",
    openProductForm
);

closeFormButton.addEventListener(
    "click",
    closeProductForm
);

cancelFormButton.addEventListener(
    "click",
    closeProductForm
);


modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeProductForm();
    }
});


tableBody.addEventListener("click", async event => {
    const editButton = event.target.closest(".edit-button");
    const deleteButton = event.target.closest(".delete-button");

    if (editButton) {
        const productId = Number(
            editButton.dataset.productId
        );

        openEditProductForm(productId);
        return;
    }

    if (deleteButton) {
        const productId = Number(
            deleteButton.dataset.productId
        );

        const product = products.find(
            item => item.id === productId
        );

        if (!product) {
            return;
        }

        const confirmed = window.confirm(
            `Delete "${product.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/products/${productId}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                const responseData = await response.json();

                throw new Error(
                    responseData.detail ||
                    "Could not delete the product."
                );
            }

            await loadProducts();
            populateProductOptions();
            await loadMovements();
        } catch (error) {
            window.alert(error.message);
            console.error(error);
        }
    }
});


searchInput.addEventListener("input", event => {
    const searchTerm = event.target.value
        .trim()
        .toLowerCase();

    const filteredProducts = products.filter(product => {
        return (
            product.name
                .toLowerCase()
                .includes(searchTerm) ||
            product.sku
                .toLowerCase()
                .includes(searchTerm)
        );
    });

    renderProducts(filteredProducts);
});


productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const isEditing = editingProductId !== null;

    formMessage.textContent = isEditing
        ? "Updating product..."
        : "Saving product...";

    const productData = {
        name: document
            .querySelector("#product-name")
            .value
            .trim(),

        sku: document
            .querySelector("#product-sku")
            .value
            .trim(),

        buying_price: Number(
            document.querySelector("#buying-price").value
        ),

        selling_price: Number(
            document.querySelector("#selling-price").value
        ),

        quantity: Number(
            document.querySelector("#product-quantity").value
        ),

        threshold: Number(
            document.querySelector("#product-threshold").value
        )
    };

    const requestUrl = isEditing
        ? `${API_URL}/products/${editingProductId}`
        : `${API_URL}/products`;

    const requestMethod = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(requestUrl, {
            method: requestMethod,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(productData)
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(
                responseData.detail ||
                "Could not save the product."
            );
        }

        closeProductForm();

        await loadProducts();
        populateProductOptions();
    } catch (error) {
        formMessage.textContent = error.message;
        console.error(error);
    }
});


function populateProductOptions() {
    movementProduct.innerHTML = `
        <option value="">Select a product</option>
    `;

    products.forEach(product => {
        const option = document.createElement("option");

        option.value = product.id;

        option.textContent =
            `${product.name} — ${product.quantity} units`;

        movementProduct.appendChild(option);
    });
}


function getProductName(productId) {
    const product = products.find(
        item => item.id === productId
    );

    return product
        ? product.name
        : `Product #${productId}`;
}


function renderMovements(movements) {
    if (movements.length === 0) {
        movementsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No stock movements recorded yet.
                </td>
            </tr>
        `;

        return;
    }

    movementsTableBody.innerHTML = movements.map(
        movement => {
            const isIncoming =
                movement.movement_type === "IN";

            const badgeClass = isIncoming
                ? "movement-in"
                : "movement-out";

            const quantitySign = isIncoming ? "+" : "−";

            return `
                <tr>
                    <td>
                        ${formatMovementDate(
                            movement.created_at
                        )}
                    </td>

                    <td>
                        <strong>
                            ${getProductName(
                                movement.product_id
                            )}
                        </strong>
                    </td>

                    <td>
                        <span
                            class="
                                movement-badge
                                ${badgeClass}
                            "
                        >
                            ${movement.movement_type}
                        </span>
                    </td>

                    <td>
                        <strong>
                            ${quantitySign}${movement.quantity}
                        </strong>
                    </td>

                    <td>${movement.note || "—"}</td>
                </tr>
            `;
        }
    ).join("");
}

function renderMovementStatistics(movements) {
    const totalStockIn = movements
        .filter(movement => movement.movement_type === "IN")
        .reduce(
            (total, movement) => total + movement.quantity,
            0
        );

    const totalStockOut = movements
        .filter(movement => movement.movement_type === "OUT")
        .reduce(
            (total, movement) => total + movement.quantity,
            0
        );

    totalStockInElement.textContent = totalStockIn;
    totalStockOutElement.textContent = totalStockOut;
    totalMovementsElement.textContent = movements.length;
}

function populateMovementFilterOptions() {
    const selectedValue = movementProductFilter.value;

    movementProductFilter.innerHTML = `
        <option value="ALL">All products</option>
    `;

    const productIds = [
        ...new Set(
            stockMovements.map(
                movement => movement.product_id
            )
        )
    ];

    productIds.forEach(productId => {
        const option = document.createElement("option");

        option.value = productId;
        option.textContent = getProductName(productId);

        movementProductFilter.appendChild(option);
    });

    const optionStillExists = [
        ...movementProductFilter.options
    ].some(option => option.value === selectedValue);

    movementProductFilter.value = optionStillExists
        ? selectedValue
        : "ALL";
}


function applyMovementFilters() {
    const selectedProduct = movementProductFilter.value;
    const selectedType = movementTypeFilter.value;

    const filteredMovements = stockMovements.filter(
        movement => {
            const matchesProduct =
                selectedProduct === "ALL" ||
                movement.product_id ===
                    Number(selectedProduct);

            const matchesType =
                selectedType === "ALL" ||
                movement.movement_type === selectedType;

            return matchesProduct && matchesType;
        }
    );

    renderMovements(filteredMovements);
}
async function loadMovements() {
    movementsTableBody.innerHTML = `
        <tr>
            <td colspan="5" class="empty-message">
                Loading stock movements...
            </td>
        </tr>
    `;

    try {
        const response = await fetch(
            `${API_URL}/stock-movements`
        );

        if (!response.ok) {
            throw new Error(
                "Could not load stock movements."
            );
        }

        stockMovements = await response.json();

        populateMovementFilterOptions();
        renderMovements(stockMovements);
        renderMovementStatistics(stockMovements);
    } catch (error) {
        movementsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Could not load stock movements.
                </td>
            </tr>
        `;

        console.error(error);
    }
}


function openMovementForm() {
    movementForm.reset();
    movementMessage.textContent = "";

    populateProductOptions();
    movementModal.classList.remove("hidden");
}


function closeMovementForm() {
    movementModal.classList.add("hidden");
    movementForm.reset();
    movementMessage.textContent = "";
}


openMovementButton.addEventListener(
    "click",
    openMovementForm
);

closeMovementButton.addEventListener(
    "click",
    closeMovementForm
);

cancelMovementButton.addEventListener(
    "click",
    closeMovementForm
);


movementModal.addEventListener("click", event => {
    if (event.target === movementModal) {
        closeMovementForm();
    }
});


movementForm.addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        movementMessage.textContent =
            "Saving movement...";

        const movementData = {
            product_id: Number(movementProduct.value),
            movement_type: movementType.value,
            quantity: Number(movementQuantity.value),
            note: movementNote.value.trim() || null
        };

        try {
            const response = await fetch(
                `${API_URL}/stock-movements`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(movementData)
                }
            );

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(
                    responseData.detail ||
                    "Could not save the movement."
                );
            }

            closeMovementForm();

            await loadProducts();
            populateProductOptions();
            await loadMovements();

            movementsSection.scrollIntoView({
                behavior: "smooth"
            });
        } catch (error) {
            movementMessage.textContent = error.message;
            console.error(error);
        }
    }
);


function activateNavigation(activeButton) {
    document
        .querySelectorAll(".nav-button")
        .forEach(button => {
            button.classList.remove("active");
        });

    activeButton.classList.add("active");
}


dashboardNav.addEventListener("click", () => {
    activateNavigation(dashboardNav);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


productsNav.addEventListener("click", () => {
    activateNavigation(productsNav);

    document.querySelector(".panel").scrollIntoView({
        behavior: "smooth"
    });
});


movementsNav.addEventListener("click", () => {
    activateNavigation(movementsNav);

    movementsSection.scrollIntoView({
        behavior: "smooth"
    });
});


document.addEventListener("keydown", event => {
    if (event.key !== "Escape") {
        return;
    }

    if (!modal.classList.contains("hidden")) {
        closeProductForm();
    }

    if (!movementModal.classList.contains("hidden")) {
        closeMovementForm();
    }
});

function escapeCsvValue(value) {
    const text = String(value ?? "");

    if (
        text.includes(",") ||
        text.includes('"') ||
        text.includes("\n")
    ) {
        return `"${text.replaceAll('"', '""')}"`;
    }

    return text;
}


function exportProductsToCsv() {
    if (products.length === 0) {
        window.alert("There are no products to export.");
        return;
    }

    const headers = [
        "ID",
        "Name",
        "SKU",
        "Buying Price",
        "Selling Price",
        "Quantity",
        "Low-Stock Threshold",
        "Status"
    ];

    const rows = products.map(product => {
        const status =
            product.quantity <= product.threshold
                ? "Low stock"
                : "In stock";

        return [
            product.id,
            product.name,
            product.sku,
            product.buying_price,
            product.selling_price,
            product.quantity,
            product.threshold,
            status
        ];
    });

    const csvContent = [headers, ...rows]
        .map(row => {
            return row
                .map(escapeCsvValue)
                .join(",");
        })
        .join("\n");

    const csvFile = new Blob(
        [csvContent],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const downloadUrl = URL.createObjectURL(csvFile);
    const downloadLink = document.createElement("a");

    downloadLink.href = downloadUrl;
    downloadLink.download = "inventory-products.csv";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    URL.revokeObjectURL(downloadUrl);
}


exportCsvButton.addEventListener(
    "click",
    exportProductsToCsv
);
async function initializeApp() {
    await loadProducts();
    populateProductOptions();
    await loadMovements();
}

movementProductFilter.addEventListener(
    "change",
    applyMovementFilters
);

movementTypeFilter.addEventListener(
    "change",
    applyMovementFilters
);

resetMovementFiltersButton.addEventListener(
    "click",
    () => {
        movementProductFilter.value = "ALL";
        movementTypeFilter.value = "ALL";

        applyMovementFilters();
    }
);
initializeApp();