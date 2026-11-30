/* ---------- Cart helpers (saved in the browser) ---------- */
const CART_KEY = "bloomora_cart";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const badge = document.getElementById("cart-count");
    if (!badge) return;
    const total = getCart().reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = total;
}

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
}

function formatPrice(value) {
    return "$" + value.toFixed(2);
}

/* ---------- Add to cart buttons ---------- */
document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const card = btn.closest(".card");
        const id = card.dataset.id;
        const cart = getCart();
        const existing = cart.find((item) => item.id === id);

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({
                id: id,
                name: card.dataset.name,
                price: parseFloat(card.dataset.price),
                image: card.dataset.image,
                qty: 1,
            });
        }

        saveCart(cart);
        showToast(card.dataset.name + " added to cart");
    });
});

/* ---------- Search toggle ---------- */
const searchToggle = document.getElementById("search-toggle");
const searchBox = document.getElementById("search-box");

if (searchToggle && searchBox) {
    searchToggle.addEventListener("click", () => {
        searchBox.classList.toggle("open");
        if (searchBox.classList.contains("open")) {
            searchBox.querySelector("input").focus();
        }
    });
}

/* ---------- Shop page: category filter + search ---------- */
const productGrid = document.getElementById("product-grid");

if (productGrid) {
    const cards = productGrid.querySelectorAll(".card");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const noResults = document.getElementById("no-results");
    const params = new URLSearchParams(window.location.search);
    const query = (params.get("q") || "").toLowerCase().trim();
    let currentFilter = "All";

    function applyFilters() {
        let visible = 0;
        cards.forEach((card) => {
            const matchCategory =
                currentFilter === "All" || card.dataset.category === currentFilter;
            const matchSearch =
                !query ||
                card.dataset.name.toLowerCase().includes(query) ||
                card.dataset.category.toLowerCase().includes(query);

            if (matchCategory && matchSearch) {
                card.classList.remove("hidden");
                visible++;
            } else {
                card.classList.add("hidden");
            }
        });
        noResults.style.display = visible === 0 ? "block" : "none";
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilter = btn.dataset.filter;
            applyFilters();
        });
    });

    if (query && searchBox) {
        searchBox.querySelector("input").value = params.get("q");
    }

    applyFilters();
}

/* ---------- Cart page ---------- */
const cartItemsBox = document.getElementById("cart-items");

if (cartItemsBox) {
    const summary = document.getElementById("cart-summary");
    const emptyBox = document.getElementById("cart-empty");
    const totalEl = document.getElementById("cart-total");

    function renderCart() {
        const cart = getCart();
        cartItemsBox.innerHTML = "";

        if (cart.length === 0) {
            summary.style.display = "none";
            emptyBox.style.display = "block";
            return;
        }

        emptyBox.style.display = "none";
        summary.style.display = "block";

        let total = 0;

        cart.forEach((item) => {
            total += item.price * item.qty;

            const row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML = `
                <img src="/static/images/${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p class="price">${formatPrice(item.price)}</p>
                </div>
                <div class="qty">
                    <button data-action="minus" data-id="${item.id}">−</button>
                    <span>${item.qty}</span>
                    <button data-action="plus" data-id="${item.id}">+</button>
                </div>
                <button class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Remove">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;
            cartItemsBox.appendChild(row);
        });

        totalEl.textContent = formatPrice(total);
    }

    cartItemsBox.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;

        let cart = getCart();
        const item = cart.find((i) => i.id === btn.dataset.id);
        if (!item) return;

        if (btn.dataset.action === "plus") {
            item.qty += 1;
        } else if (btn.dataset.action === "minus") {
            item.qty -= 1;
            if (item.qty <= 0) {
                cart = cart.filter((i) => i.id !== item.id);
            }
        } else if (btn.dataset.action === "remove") {
            cart = cart.filter((i) => i.id !== item.id);
        }

        saveCart(cart);
        renderCart();
    });

    document.getElementById("clear-cart").addEventListener("click", () => {
        saveCart([]);
        renderCart();
    });

    document.getElementById("checkout-btn").addEventListener("click", () => {
        alert("Thank you for your order! 🌸 We will contact you soon.");
        saveCart([]);
        renderCart();
    });

    renderCart();
}

updateCartCount();