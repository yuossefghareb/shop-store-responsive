document.addEventListener('DOMContentLoaded', function () {
    loadCart();
});

function loadCart() {
    const cartItemsContainer = document.querySelector('.cart-items-section');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center h-64 text-center">
                <div class="text-gray-300 mb-4">
                    <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                </div>
                <p class="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</p>
                <p class="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
                <a href="products.html" class="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-full font-semibold transition-colors">Start Shopping</a>
            </div>`;
        updateSummary(0);
        return;
    }

    let html = `
        <div class="hidden md:flex pb-4 border-b border-gray-100 mb-6 text-xs font-bold text-gray-400 uppercase tracking-wider">
            <div class="flex-[3]">Product</div>
            <div class="flex-1 text-center">Quantity</div>
            <div class="flex-1 text-right">Price</div>
            <div class="flex-1 text-right">Total</div>
        </div>
    `;

    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        html += `
            <div class="flex flex-col md:flex-row items-center border-b border-gray-100 py-6 last:border-0 gap-4 md:gap-0 animate-slideUp" data-id="${item.id}">
                <!-- Product Info -->
                <div class="flex-[3] w-full flex gap-4 items-center">
                    <div class="w-20 h-20 bg-gray-50 rounded-lg p-2 flex items-center justify-center flex-shrink-0">
                        <img src="${item.thumbnail}" alt="${item.title}" class="max-w-full max-h-full object-contain mix-blend-multiply">
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-900">${item.title}</h3>
                        <button class="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 mt-1 transition-colors group" onclick="removeFromCart(${item.id})">
                            <span class="group-hover:scale-110 transition-transform">🗑</span> Remove
                        </button>
                    </div>
                </div>

                <!-- Quantity -->
                <div class="flex-1 w-full md:w-auto flex justify-between md:justify-center items-center">
                    <span class="md:hidden text-gray-500 text-sm">Qty:</span>
                    <div class="flex items-center gap-3 border border-gray-200 rounded-lg px-3 py-1 bg-white">
                        <button onclick="updateQuantity(${item.id}, -1)" class="text-gray-400 hover:text-primary transition-colors text-lg font-medium w-4 text-center">-</button>
                        <span class="font-semibold text-gray-900 text-sm w-4 text-center">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="text-gray-400 hover:text-primary transition-colors text-lg font-medium w-4 text-center">+</button>
                    </div>
                </div>

                <!-- Price (Hidden on mobile usually, or shown differently) - Using hidden md:block for pure table view, adding mobile view row -->
                <div class="flex-1 text-right hidden md:block font-medium text-gray-600">
                    $${item.price.toFixed(2)}
                </div>

                <!-- Total -->
                <div class="flex-1 w-full md:w-auto flex justify-between md:block items-center md:text-right mt-2 md:mt-0">
                    <span class="md:hidden text-gray-500 text-sm">Total:</span>
                    <span class="font-bold text-gray-900">$${itemTotal.toFixed(2)}</span>
                </div>
            </div>
        `;
    });

    html += `
        <div class="mt-8">
            <a href="products.html" class="inline-flex items-center gap-2 text-primary font-semibold hover:underline">
                <span>&larr;</span> Continue Shopping
            </a>
        </div>
    `;

    cartItemsContainer.innerHTML = html;

    updateSummary(subtotal);
}

function updateSummary(subtotal) {
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const summaryCard = document.querySelector('.summary-card');
    if (!summaryCard) return;

    const values = summaryCard.querySelectorAll('.summary-value');
    if (values.length >= 3) {
        values[0].textContent = '$' + subtotal.toFixed(2); // Subtotal
        values[2].textContent = '$' + tax.toFixed(2); // Tax
    }

    const totalEl = summaryCard.querySelector('.total-value');
    if (totalEl) {
        totalEl.textContent = '$' + total.toFixed(2);
    }
}

function updateQuantity(id, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.id === id);

    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;

        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
    }
}

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
}
