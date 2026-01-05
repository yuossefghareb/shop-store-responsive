
const API_BASE = 'https://dummyjson.com/products';
const productsGrid = document.getElementById('product-grid');
const categoryFilters = document.getElementById('category-filters');
const loadMoreBtn = document.getElementById('load-more');

let currentCategory = 'all';
const limit = 50;
const categories = [
    'smartphones',
    'laptops',
    'fragrances',
    'skincare',
    'groceries',
    'home-decoration',
    'furniture',
    'tops'
];

// Tailwind classes for dynamic elements
const CLASS_BTN_BASE = 'filter-btn px-5 py-2 rounded-full border font-medium transition-colors duration-300';
const CLASS_BTN_ACTIVE = 'border-primary bg-primary text-white';
const CLASS_BTN_INACTIVE = 'border-gray-200 bg-white text-gray-700 hover:border-primary hover:text-primary';

// Initialize
function init() {
    renderCategoryButtons();
    fetchProducts();
}


function renderCategoryButtons() {

    categories.forEach(function (cat) {
        const btn = document.createElement('button');
        // Initial state is inactive
        btn.className = `${CLASS_BTN_BASE} ${CLASS_BTN_INACTIVE}`;
        btn.dataset.category = cat;
        btn.textContent = formatCategoryName(cat);

        btn.addEventListener('click', function () {
            handleFilterClick(cat, btn);
        });

        categoryFilters.appendChild(btn);
    });


    const allBtn = document.querySelector('button[data-category="all"]');
    if (allBtn) {
        // Ensure the "All" button in HTML matches the logic, or we replace it here. 
        // In the HTML I hardcoded classes, but let's sync them on click.
        allBtn.classList.add('filter-btn'); // Marker for selection
        allBtn.addEventListener('click', function () {
            handleFilterClick('all', allBtn);
        });
    }
}


function fetchProducts() {
    productsGrid.innerHTML = '';
    // Add loading skeleton or text
    productsGrid.innerHTML = '<div class="col-span-full py-12 text-center text-gray-400 animate-pulse">Loading products...</div>';

    let url = API_BASE + '?limit=' + limit;


    if (currentCategory !== 'all') {
        url = API_BASE + '/category/' + currentCategory + '?limit=' + limit;
    }

    fetch(url)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            const products = data.products;
            productsGrid.innerHTML = ''; // Clear loading

            if (products.length === 0) {
                productsGrid.innerHTML = '<div class="col-span-full text-center text-gray-500 py-10">No products found.</div>';
                return;
            }

            renderProducts(products);
        })
        .catch(function (error) {
            console.error('Error fetching products:', error);
            productsGrid.innerHTML = '<div class="col-span-full text-center text-red-500 py-10">Failed to load products.</div>';
        });
}


function renderProducts(products) {
    products.forEach(function (product) {
        const card = document.createElement('div');
        // Tailwind classes for card
        card.className = 'bg-white rounded-xl p-4 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col animate-slideUp';


        let discountBadge = '';
        if (product.discountPercentage) {
            discountBadge = `<span class="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">-${Math.round(product.discountPercentage)}%</span>`;
        }

        // HTML Template using Tailwind classes
        card.innerHTML = `
            <div class="relative bg-gray-100 rounded-lg h-56 flex items-center justify-center mb-4 overflow-hidden group">
                <span class="absolute top-3 right-3 bg-white w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 cursor-pointer shadow-sm transition-colors z-10">♥</span>
                <img src="${product.thumbnail}" alt="${product.title}" loading="lazy" class="max-w-[80%] max-h-[80%] object-contain group-hover:scale-110 transition-transform duration-300">
                ${discountBadge}
            </div>
            <div class="flex-1 flex flex-col">
                <div class="flex justify-between items-center mb-2 text-xs">
                    <span class="uppercase font-semibold text-gray-400 tracking-wider">${product.category}</span>
                    <span class="text-yellow-400 font-bold">★ ${product.rating}</span>
                </div>
                <h3 class="text-gray-900 font-semibold mb-1 line-clamp-1">${product.title}</h3>
                <p class="text-gray-500 text-xs mb-4 line-clamp-2 min-h-[2.5em]">${product.description}</p>
                <div class="mt-auto flex justify-between items-center">
                    <span class="text-primary font-bold text-lg">$${product.price}</span>
                    <button class="btn-add bg-blue-50 text-blue-600 hover:bg-primary hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">Add to Cart</button>
                </div>
            </div>`;


        const addBtn = card.querySelector('.btn-add');
        addBtn.addEventListener('click', function () {
            addToCart(product);
        });

        productsGrid.appendChild(card);
    });


    const loading = productsGrid.querySelector('.loading');
    if (loading) {
        loading.remove();
    }
}


function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];


    const existingProductIndex = cart.findIndex(item => item.id === product.id);

    if (existingProductIndex > -1) {

        cart[existingProductIndex].quantity += 1;
    } else {

        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));

    // Optional: Better notification than alert
    // alert(product.title + ' added to cart!'); 
    // We can show a toast later, but keeping alert for now as per original simpler functionality, 
    // or maybe just log it. I'll stick to alert but simple is fine.
    alert(`${product.title} added to cart!`);
}

function handleFilterClick(category, btnElement) {
    // Select all buttons using the marker class
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(function (btn) {
        // Reset to inactive state
        // We painstakingly remove active classes and add inactive classes 
        // to ensure clean switching.
        btn.classList.remove(...CLASS_BTN_ACTIVE.split(' '));
        btn.classList.add(...CLASS_BTN_INACTIVE.split(' '));
    });


    // Set active state for clicked button
    btnElement.classList.remove(...CLASS_BTN_INACTIVE.split(' '));
    btnElement.classList.add(...CLASS_BTN_ACTIVE.split(' '));


    currentCategory = category;
    fetchProducts();
}


function formatCategoryName(str) {
    return str.replace('-', ' ').replace(/\b\w/g, function (c) {
        return c.toUpperCase();
    });
}

// Start
init();
