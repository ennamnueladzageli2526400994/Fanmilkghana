// =============================
// PRODUCT DATA FROM HTML
// =============================

const productCards = document.querySelectorAll(".product-card");

const products = Array.from(productCards).map(card => ({
    id: Number(card.dataset.id),
    name: card.dataset.name,
    size: card.dataset.size,
    price: Number(card.dataset.price)
}));

// =============================
// ELEMENTS
// =============================

const productGrid = document.getElementById("productGrid");
const categoryFilters = document.getElementById("categoryFilters");

const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");

const subtotalText = document.getElementById("subtotalText");
const deliveryText = document.getElementById("deliveryText");
const totalText = document.getElementById("totalText");

const deliveryZone = document.getElementById("deliveryZone");

const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");

const checkoutModal = document.getElementById("checkoutModal");

let cart = JSON.parse(localStorage.getItem("fanmilk_cart")) || [];

// =============================
// CATEGORY FILTER
// =============================

categoryFilters.addEventListener("click", function(event) {

    if (!event.target.classList.contains("filter-btn")) return;

    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.remove("active");
    });

    event.target.classList.add("active");

    const category = event.target.dataset.category;

    productCards.forEach(card => {

        if (category === "all" || card.dataset.category === category) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }

    });

});

// =============================
// ADD TO CART
// =============================

function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveAndUpdateCart();

    showToast(product.name + " added to cart");
}

// =============================
// UPDATE QUANTITY
// =============================

function updateQty(id, change) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    saveAndUpdateCart();
}

// =============================
// SAVE CART
// =============================

function saveAndUpdateCart() {

    localStorage.setItem("fanmilk_cart", JSON.stringify(cart));

    renderCart();
}

// =============================
// RENDER CART
// =============================

function renderCart() {

    cartItems.innerHTML = "";

    let subtotal = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {

        subtotal += item.price * item.quantity;
        totalQuantity += item.quantity;

        const div = document.createElement("div");

        div.className = "cart-item";

        div.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <p>${item.size}</p>
                <p>₵${item.price.toFixed(2)}</p>
            </div>

            <div class="qty-controls">
                <button onclick="updateQty(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQty(${item.id}, 1)">+</button>
            </div>
        `;

        cartItems.appendChild(div);

    });

    const delivery = cart.length > 0
        ? Number(deliveryZone.value)
        : 0;

    cartCount.textContent = totalQuantity;

    subtotalText.textContent = "₵" + subtotal.toFixed(2);
    deliveryText.textContent = "₵" + delivery.toFixed(2);
    totalText.textContent = "₵" + (subtotal + delivery).toFixed(2);
}

// =============================
// DELIVERY
// =============================

deliveryZone.addEventListener("change", renderCart);

// =============================
// OPEN CART
// =============================

document.getElementById("openCartBtn").addEventListener("click", () => {

    cartOverlay.classList.add("open");
    cartDrawer.classList.add("open");

});


// =============================
// CLOSE CART
// =============================

function closeCart() {

    cartOverlay.classList.remove("open");
    cartDrawer.classList.remove("open");

}

document.getElementById("closeCartBtn").addEventListener("click", closeCart);

cartOverlay.addEventListener("click", closeCart);

// =============================
// CHECKOUT
// =============================

document.getElementById("proceedCheckoutBtn").addEventListener("click", () => {

    if (cart.length === 0) {
        showToast("Your cart is empty");
        return;
    }

    closeCart();

    checkoutModal.classList.add("open");

});

// =============================
// CLOSE CHECKOUT
// =============================

document.getElementById("closeModalBtn").addEventListener("click", () => {

    checkoutModal.classList.remove("open");

});

// =============================
// PAYMENT FORM
// =============================

document.getElementById("paymentForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("custName").value;

    if (cart.length === 0) {
        showToast("Your cart is empty");
        return;
    }

    alert(
        "Thank you, " + name + "!\n\n" +
        "Your order has been placed successfully.\n" +
        "Total: " + totalText.textContent
    );

    cart = [];

    saveAndUpdateCart();

    checkoutModal.classList.remove("open");

    this.reset();

});

// =============================
// EVENT BOOKING
// =============================

document.getElementById("eventForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("eventName").value;

    showToast("Thank you " + name + "! Your booking request has been received.");

    this.reset();

});

// =============================
// TOAST MESSAGE
// =============================

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);

}

// =============================
// INITIALIZE
// =============================

renderCart();