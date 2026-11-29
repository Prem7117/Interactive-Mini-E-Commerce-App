// Product information
const products = [

    {
        id: 1,
        name: "Notebook",
        price: 120,
        category: "Stationery",
        symbol: "📓"
    },

    {
        id: 2,
        name: "Pen Pack",
        price: 80,
        category: "Stationery",
        symbol: "🖊️"
    },

    {
        id: 3,
        name: "Desk Lamp",
        price: 650,
        category: "Accessories",
        symbol: "💡"
    },

    {
        id: 4,
        name: "Water Bottle",
        price: 250,
        category: "Lifestyle",
        symbol: "🧴"
    },

    {
        id: 5,
        name: "Headphones",
        price: 899,
        category: "Electronics",
        symbol: "🎧"
    },

    {
        id: 6,
        name: "Mouse Pad",
        price: 199,
        category: "Accessories",
        symbol: "🖱️"
    },

    {
        id: 7,
        name: "Sticky Notes",
        price: 60,
        category: "Stationery",
        symbol: "🗒️"
    },

    {
        id: 8,
        name: "USB Drive",
        price: 499,
        category: "Electronics",
        symbol: "💾"
    }

];

// HTML elements
const productsElement =
    document.querySelector("#products");

const cartElement =
    document.querySelector("#cart-items");

const cartCountElement =
    document.querySelector("#cart-count");

const subtotalElement =
    document.querySelector("#subtotal");

const deliveryElement =
    document.querySelector("#delivery");

const totalElement =
    document.querySelector("#total");

const dialog =
    document.querySelector("#checkout-dialog");

const checkoutSummary =
    document.querySelector("#checkout-summary");

// Shopping cart
let cart = {};

// Load saved cart safely
try {

    const savedCart = JSON.parse(
        localStorage.getItem("miniShopCart") || "{}"
    );

    if (
        savedCart &&
        typeof savedCart === "object" &&
        !Array.isArray(savedCart)
    ) {

        cart = Object.fromEntries(

            Object.entries(savedCart).filter(
                ([id, quantity]) =>

                    products.some(
                        product => product.id === Number(id)
                    ) &&

                    Number.isInteger(quantity) &&
                    quantity > 0
            )

        );

    }

} catch {

    cart = {};

}

// Format price in Indian Rupees
const money = (amount) => {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });

};

// Display products dynamically
function renderProducts() {

    productsElement.replaceChildren();

    products.forEach(product => {

        const card = document.createElement("article");

        card.className = "product";

        const symbol = document.createElement("div");

        symbol.className = "symbol";

        symbol.textContent = product.symbol;

        const name = document.createElement("h3");

        name.textContent = product.name;

        const category = document.createElement("p");

        category.className = "category";

        category.textContent = product.category;

        const price = document.createElement("p");

        price.className = "price";

        price.textContent = money(product.price);

        const button = document.createElement("button");

        button.type = "button";

        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {

            addToCart(product.id);

        });

        card.append(
            symbol,
            name,
            category,
            price,
            button
        );

        productsElement.append(card);

    });

}

// Add product to cart
function addToCart(id) {

    cart[id] = (cart[id] || 0) + 1;

    saveAndRender();

}

// Change product quantity
function changeQuantity(id, delta) {

    cart[id] = (cart[id] || 0) + delta;

    if (cart[id] <= 0) {

        delete cart[id];

    }

    saveAndRender();

}

// Remove product from cart
function removeItem(id) {

    delete cart[id];

    saveAndRender();

}

// Calculate subtotal, delivery and total
function calculateTotals() {

    const subtotal = Object.entries(cart).reduce(
        (sum, [id, quantity]) => {

            const product = products.find(
                item => item.id === Number(id)
            );

            return product
                ? sum + product.price * quantity
                : sum;

        },
        0
    );

    // Delivery charges
    const delivery =
        subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {

        subtotal: subtotal,

        delivery: delivery,

        total: subtotal + delivery

    };

}

// Display shopping cart
function renderCart() {

    cartElement.replaceChildren();

    const entries = Object.entries(cart).filter(
        ([id, quantity]) =>

            products.some(
                product => product.id === Number(id)
            ) &&

            Number.isInteger(quantity) &&
            quantity > 0
    );

    // Empty cart message
    if (entries.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty";

        empty.textContent =
            "Your cart is empty. Add a product to get started.";

        cartElement.append(empty);

    }

    // Display each cart item
    entries.forEach(([id, quantity]) => {

        const product = products.find(
            item => item.id === Number(id)
        );

        const row = document.createElement("div");

        row.className = "cart-row";

        const name = document.createElement("strong");

        name.textContent = product.name;

        // Quantity controls
        const controls = document.createElement("div");

        controls.className = "quantity";

        const minus = document.createElement("button");

        minus.type = "button";

        minus.textContent = "−";

        minus.setAttribute(
            "aria-label",
            `Decrease ${product.name} quantity`
        );

        minus.addEventListener("click", () => {

            changeQuantity(product.id, -1);

        });

        const qty = document.createElement("span");

        qty.textContent = quantity;

        const plus = document.createElement("button");

        plus.type = "button";

        plus.textContent = "+";

        plus.setAttribute(
            "aria-label",
            `Increase ${product.name} quantity`
        );

        plus.addEventListener("click", () => {

            changeQuantity(product.id, 1);

        });

        controls.append(minus, qty, plus);

        // Individual product total
        const lineTotal = document.createElement("strong");

        lineTotal.className = "line-total";

        lineTotal.textContent =
            money(product.price * quantity);

        // Remove button
        const remove = document.createElement("button");

        remove.type = "button";

        remove.className = "remove";

        remove.textContent = "Remove";

        remove.addEventListener("click", () => {

            removeItem(product.id);

        });

        row.append(
            name,
            controls,
            lineTotal,
            remove
        );

        cartElement.append(row);

    });

    // Calculate total quantity
    const itemCount = entries.reduce(
        (sum, [, quantity]) => sum + quantity,
        0
    );

    const totals = calculateTotals();

    cartCountElement.textContent = itemCount;

    subtotalElement.textContent =
        money(totals.subtotal);

    deliveryElement.textContent =
        money(totals.delivery);

    totalElement.textContent =
        money(totals.total);

}

// Save shopping cart
function saveAndRender() {

    localStorage.setItem(
        "miniShopCart",
        JSON.stringify(cart)
    );

    renderCart();

}

// Checkout preview
document
    .querySelector("#checkout-button")
    .addEventListener("click", () => {

        const totals = calculateTotals();

        if (totals.subtotal === 0) {

            checkoutSummary.textContent =
                "Your cart is empty. Add an item before checkout.";

        } else {

            const itemCount = Object.values(cart).reduce(
                (sum, quantity) => sum + quantity,
                0
            );

            checkoutSummary.textContent =

                `You have ${itemCount} item(s). ` +

                `Subtotal: ${money(totals.subtotal)}. ` +

                `Delivery: ${money(totals.delivery)}. ` +

                `Grand total: ${money(totals.total)}.`;

        }

        dialog.showModal();

    });

// Initial page rendering
renderProducts();

renderCart();