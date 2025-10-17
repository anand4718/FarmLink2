// --- Main Execution on Page Load ---
// This runs as soon as any page's content is ready.
document.addEventListener('DOMContentLoaded', () => {
    // Functions that should run on EVERY page
    updateNavbar();
    handleMobileMenu();
    updateCartIcon();
    handlePageTransitions();
    handleScrollToTop();

    // Functions that only run on specific pages (to avoid errors)
    if (document.getElementById('login-form')) handleLoginForm();
    if (document.getElementById('category-product-grid')) displayCategoryProducts();
    if (document.querySelector('.cart-container')) displayCartItems();
    if (document.getElementById('checkout-form')) handleCheckoutForm();
    if (document.getElementById('orders-container')) displayOrders();
    if (document.getElementById('searchInput')) handleSearch();
    if (document.getElementById('map')) initializeMap();
    
    // This listens for clicks on buttons that are added dynamically
    addGlobalEventListeners();
});

// --- Core Data Management (using localStorage) ---
const AppData = {
    getUser: () => JSON.parse(localStorage.getItem('farmLinkUser')),
    setUser: (user) => localStorage.setItem('farmLinkUser', JSON.stringify(user)),
    logout: () => localStorage.removeItem('farmLinkUser'),
    getCart: () => JSON.parse(localStorage.getItem('farmLinkCart')) || [],
    saveCart: (cart) => localStorage.setItem('farmLinkCart', JSON.stringify(cart)),
    getOrders: () => JSON.parse(localStorage.getItem('farmLinkOrders')) || [],
    saveOrders: (orders) => localStorage.setItem('farmLinkOrders', JSON.stringify(orders)),
    getSales: () => JSON.parse(localStorage.getItem('farmLinkSales')) || [],
    saveSales: (sales) => localStorage.setItem('farmLinkSales', JSON.stringify(sales)),
};

// --- SINGLE SOURCE OF TRUTH FOR ALL PRODUCTS ---
// This master list is used for search, categories, and featured items.
const masterProductList = [
    // Vegetables
    { name: 'Heirloom Tomatoes', price: '₹120 / kg', image: 'https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'vegetables' },
    { name: 'Organic Carrots', price: '₹50 / bunch', image: 'https://images.pexels.com/photos/1306559/pexels-photo-1306559.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'vegetables' },
    { name: 'Fresh Capsicum', price: '₹70 / kg', image: 'capsicum.webp', category: 'vegetables' },
    { name: 'Potatoes', price: '₹35 / kg', image: 'potato.webp', category: 'vegetables' },
    { name: 'Onions', price: '₹45 / kg', image: 'onion.webp', category: 'vegetables' },
    { name: 'Spinach (Palak)', price: '₹25 / bunch', image: 'https://images.pexels.com/photos/2325843/pexels-photo-2325843.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'vegetables' },
    { name: 'Cauliflower (Gobi)', price: '₹40 / piece', image: 'cauliflower.avif', category: 'vegetables' },
    { name: 'Lady\'s Finger (Bhindi)', price: '₹55 / kg', image: 'lf.jpg', category: 'vegetables' },
    // Fruits
    { name: 'Organic Strawberries', price: '₹250 / 250g', image: 'strawberry.jpg', category: 'fruits' },
    { name: 'Red Apples', price: '₹180 / kg', image: 'https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    { name: 'Bananas', price: '₹60 / dozen', image: 'https://images.pexels.com/photos/1093038/pexels-photo-1093038.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    { name: 'Mangoes (Seasonal)', price: '₹120 / kg', image: 'https://images.pexels.com/photos/2294471/pexels-photo-2294471.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    { name: 'Oranges', price: '₹90 / kg', image: 'https://images.pexels.com/photos/327098/pexels-photo-327098.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    { name: 'Grapes', price: '₹110 / kg', image: 'https://images.pexels.com/photos/708777/pexels-photo-708777.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    { name: 'Pomegranate (Anar)', price: '₹150 / kg', image: 'https://images.pexels.com/photos/1313658/pexels-photo-1313658.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'fruits' },
    // Meat
    { name: 'Free-Range Chicken', price: '₹350 / kg', image: 'chicken.png', category: 'meat' },
    { name: 'Fresh Mutton', price: '₹750 / kg', image: 'mutton.jpg', category: 'meat' },
    { name: 'Rohu Fish', price: '₹300 / kg', image: 'fish.avif', category: 'meat' },
    { name: 'Prawns', price: '₹450 / 500g', image: 'prawns.png', category: 'meat' },
    // Dairy
    { name: 'Pasture-Raised Eggs', price: '₹150 / dozen', image: 'egg.jpg', category: 'dairy' },
    { name: 'Fresh Milk', price: '₹32 / 500ml', image: 'https://images.pexels.com/photos/248412/pexels-photo-248412.jpeg?auto=compress&cs=tinysrgb&w=600', category: 'dairy' },
    { name: 'Curd (Dahi)', price: '₹45 / 500g', image: 'curd.avif', category: 'dairy' },
    { name: 'Paneer (Cottage Cheese)', price: '₹100 / 200g', image: 'paneer.jpg', category: 'dairy' },
    { name: 'Pure Ghee', price: '₹350 / 500ml', image: 'ghee.jpg', category: 'dairy' }
];

// --- Search Functionality ---
function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const productGrid = document.getElementById('product-grid');
    const sectionTitle = document.querySelector('.featured-products h2');

    const originalFeaturedHTML = productGrid.innerHTML;

    searchInput.addEventListener('keyup', function() {
        const searchTerm = this.value.toLowerCase();
        
        if (searchTerm.trim() === '') {
            sectionTitle.textContent = 'Featured Products';
            productGrid.innerHTML = originalFeaturedHTML;
            return;
        }

        const searchResults = masterProductList.filter(product => 
            product.name.toLowerCase().includes(searchTerm)
        );

        productGrid.innerHTML = '';

        if (searchResults.length > 0) {
            const limitedResults = searchResults.slice(0, 4);
            sectionTitle.textContent = `Showing Top ${limitedResults.length} Results`;

            limitedResults.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'card product-card';
                productCard.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <div class="card-body">
                        <h4>${product.name}</h4>
                        <p class="product-price">${product.price}</p>
                        <button class="btn btn-primary add-to-cart-btn">Add to Cart</button>
                    </div>
                `;
                productGrid.appendChild(productCard);
            });
        } else {
            sectionTitle.textContent = 'Search Results';
            productGrid.innerHTML = '<p>No products found matching your search.</p>';
        }
    });
}

// --- Map Interface ---
function initializeMap() {
    const farmerData = [
        { name: 'Ramappa', specialty: 'Organic Tomatoes & Corn', coords: [12.9716, 77.5946], deliveryRadius: 5000 },
        { name: 'Rangamma', specialty: 'Fresh Berries & Greens', coords: [13.0827, 80.2707], deliveryRadius: 7000 },
        { name: 'Shivappa', specialty: 'Pasture-Raised Eggs', coords: [17.3850, 78.4867], deliveryRadius: 4000 },
        { name: 'Ganesha', specialty: 'Grass-Fed Beef', coords: [18.5204, 73.8567], deliveryRadius: 6000 }
    ];
    const map = L.map('map').setView([15.50, 78.50], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    const sidebar = document.getElementById('farmer-list-sidebar');
    if (!sidebar) return;
    sidebar.innerHTML = '';
    farmerData.forEach(farmer => {
        const marker = L.marker(farmer.coords).addTo(map);
        L.circle(farmer.coords, { color: 'green', fillColor: '#3B8749', fillOpacity: 0.2, radius: farmer.deliveryRadius }).addTo(map);
        marker.bindPopup(`<h4>${farmer.name}</h4><p>${farmer.specialty}</p>`);
        const listItem = document.createElement('li');
        listItem.className = 'farmer-list-item';
        listItem.innerHTML = `<h4>${farmer.name}</h4><p>${farmer.specialty}</p>`;
        sidebar.appendChild(listItem);
        listItem.addEventListener('click', () => {
            map.flyTo(farmer.coords, 11);
            marker.openPopup();
        });
    });
}

// --- Creative Features ---
function handlePageTransitions() {
    const links = document.querySelectorAll('a:not([href="#"]):not([target="_blank"])');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                e.preventDefault();
                document.body.classList.add('fade-out');
                setTimeout(() => { window.location.href = href; }, 500);
            }
        });
    });
}

function handleScrollToTop() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('active');
            } else {
                scrollTopBtn.classList.remove('active');
            }
        });
    }
}

// --- Login Functionality ---
function handleLoginForm() {
    const form = document.getElementById('login-form');
    const modal = document.getElementById('loginSuccessModal');
    if (form && modal) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            if (email) {
                AppData.setUser({ email: email });
                modal.classList.add('active');
                setTimeout(() => {
                    document.body.classList.add('fade-out');
                    setTimeout(() => { window.location.href = 'index.html'; }, 500);
                }, 2000);
            }
        });
    }
}

// --- Dynamic Navigation Bar ---
function updateNavbar() {
    const user = AppData.getUser();
    const navbarContainer = document.getElementById('navbar');
    if (!navbarContainer) return;
    let navHTML = `
        <a href="index.html" class="nav-logo">FarmLink</a>
        <ul class="nav-menu">
            <li class="nav-item"><a href="farmers-list.html" class="nav-link">Farmers</a></li>
            <li class="nav-item"><a href="marketplace.html" class="nav-link">Marketplace</a></li>
            <li class="nav-item"><a href="about.html" class="nav-link">About Us</a></li>
    `;
    if (user) {
        navHTML += `<li class="nav-item"><a href="orders.html" class="nav-link">My Orders</a></li>`;
    }
    navHTML += `</ul><div class="nav-actions">`;
    navHTML += `<a href="map.html" class="nav-icon-link" title="View Farmer Map"><i class="fas fa-map-location-dot"></i></a>`;
    if (user) {
        navHTML += `
            <div class="user-greeting">
                <i class="fas fa-user-circle"></i>
                <span>${user.email.split('@')[0]}</span>
            </div>
            <a href="#" id="logout-btn" class="nav-link">Logout</a>`;
    } else {
        navHTML += `<a href="login.html" class="nav-link">Login</a>`;
    }
    navHTML += `
            <a href="cart.html" class="nav-cart">
                <i class="fas fa-shopping-cart"></i>
                <span class="cart-count" id="cart-count">0</span>
            </a>
        </div>
        <div class="hamburger">
            <span class="bar"></span><span class="bar"></span><span class="bar"></span>
        </div>
    `;
    navbarContainer.innerHTML = navHTML;
}

function handleMobileMenu() {
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });
    }
}

// --- Global Event Listeners ---
function addGlobalEventListeners() {
    document.body.addEventListener('click', (e) => {
        if (e.target.id === 'logout-btn') {
            e.preventDefault();
            AppData.logout();
            alert('You have been logged out.');
            document.body.classList.add('fade-out');
            setTimeout(() => { window.location.href = 'index.html'; }, 500);
        }
        if (e.target.matches('.add-to-cart-btn')) {
            const card = e.target.closest('.product-card');
            const product = { name: card.querySelector('h4').textContent, price: card.querySelector('.product-price').textContent, image: card.querySelector('img').src };
            addToCart(product);
        }
        if (e.target.matches('.cart-item-remove')) {
            const itemName = e.target.dataset.name;
            removeFromCart(itemName);
        }
        if (e.target.matches('.rating-star')) {
            const rating = e.target.dataset.rating;
            const orderId = e.target.parentElement.dataset.orderId;
            let orders = AppData.getOrders();
            const orderIndex = orders.findIndex(o => o.orderId == orderId);
            if (orderIndex !== -1) {
                orders[orderIndex].isReviewed = true;
                orders[orderIndex].rating = rating;
                AppData.saveOrders(orders);
                displayOrders();
            }
        }
    });
}

// --- Cart Functionality ---
function addToCart(product) {
    let cart = AppData.getCart();
    cart.push(product);
    AppData.saveCart(cart);
    updateCartIcon();
    alert(`${product.name} has been added to your cart!`);
}

function removeFromCart(productName) {
    let cart = AppData.getCart();
    cart = cart.filter(item => item.name !== productName);
    AppData.saveCart(cart);
    displayCartItems();
}

function updateCartIcon() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = AppData.getCart().length;
    }
}

function displayCartItems() {
    const container = document.getElementById('cart-items-container');
    const summaryContainer = document.getElementById('cart-summary');
    if (!container || !summaryContainer) return;
    const cart = AppData.getCart();
    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        summaryContainer.style.display = 'none';
        return;
    }
    summaryContainer.style.display = 'block';
    container.innerHTML = '';
    let subtotal = 0;
    cart.forEach(item => {
        const priceValue = parseFloat(item.price.replace(/[^0-9.-]+/g, ""));
        subtotal += isNaN(priceValue) ? 0 : priceValue;
        container.innerHTML += `<div class="cart-item"><img src="${item.image}" alt="${item.name}"><div class="cart-item-details"><h4>${item.name}</h4><p>${item.price}</p><button class="cart-item-remove" data-name="${item.name}">Remove</button></div></div>`;
    });
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    summaryContainer.innerHTML = `<h3>Order Summary</h3><p><span>Subtotal</span> <span>₹${subtotal.toFixed(2)}</span></p><p><span>Tax (5%)</span> <span>₹${tax.toFixed(2)}</span></p><p class="total"><span>Total</span> <span>₹${total.toFixed(2)}</span></p><a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout</a>`;
}

// --- Checkout and Order Placement ---
function handleCheckoutForm() {
    const form = document.getElementById('checkout-form');
    if (!form) return;
    const user = AppData.getUser();
    if (!user) {
        alert('You must be logged in to place an order.');
        window.location.href = 'login.html';
        return;
    }
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const cart = AppData.getCart();
        if (cart.length === 0) { alert('Your cart is empty.'); return; }

        let sales = AppData.getSales();
        cart.forEach(item => { sales.push({ name: item.name, price: item.price }); });
        AppData.saveSales(sales);

        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 5);
        const newOrder = {
            orderId: `FM${Date.now()}`,
            date: new Date().toLocaleDateString(),
            items: cart,
            status: 'Processing',
            deliveryEstimate: deliveryDate.toLocaleDateString(),
            isReviewed: false,
            rating: 0
        };
        let orders = AppData.getOrders();
        orders.unshift(newOrder);
        AppData.saveOrders(orders);
        AppData.saveCart([]);
        alert('Order placed successfully!');
        document.body.classList.add('fade-out');
        setTimeout(() => { window.location.href = 'orders.html'; }, 500);
    });
}

// --- Order History Display ---
function displayOrders() {
    const container = document.getElementById('orders-container');
    if (!container) return;
    const user = AppData.getUser();
    if (!user) {
        container.innerHTML = '<h3>My Orders</h3><p>Please <a href="login.html">login</a> to see your orders.</p>';
        return;
    }
    const orders = AppData.getOrders();
    if (orders.length === 0) {
        container.innerHTML = '<p>You have not placed any orders yet.</p>';
        return;
    }
    orders.forEach((order, index) => {
        if (order.status === 'Processing' && index > 0) {
            if (index === 1) order.status = 'Shipped';
            if (index >= 2) order.status = 'Delivered';
        }
    });
    container.innerHTML = '';
    orders.forEach(order => {
        let itemsHTML = '';
        let totalValue = 0;
        order.items.forEach(item => {
            const priceValue = parseFloat(item.price.replace(/[^0-9.-]+/g, ""));
            totalValue += isNaN(priceValue) ? 0 : priceValue;
            itemsHTML += `<p>${item.name} - ${item.price}</p>`;
        });
        const statusClass = order.status.toLowerCase();
        let reviewHTML = '';
        if (order.status === 'Delivered') {
            if (order.isReviewed) {
                reviewHTML = `<div class="order-review-section"><p class="reviewed-message">You rated this order ${order.rating} stars. Thank you!</p></div>`;
            } else {
                reviewHTML = `<div class="order-review-section"><h4>Rate Your Order</h4><div class="rating-stars" data-order-id="${order.orderId}"><i class="fas fa-star rating-star" data-rating="1"></i><i class="fas fa-star rating-star" data-rating="2"></i><i class="fas fa-star rating-star" data-rating="3"></i><i class="fas fa-star rating-star" data-rating="4"></i><i class="fas fa-star rating-star" data-rating="5"></i></div></div>`;
            }
        }
        container.innerHTML += `<div class="order-card ${statusClass}"><div class="order-header"><div class="order-detail"><i class="fas fa-receipt"></i><div><span>Order ID</span> <strong>#${order.orderId}</strong></div></div><div class="order-detail"><i class="fas fa-calendar-alt"></i><div><span>Date Placed</span> <strong>${order.date}</strong></div></div><div class="order-detail"><i class="fas fa-rupee-sign"></i><div><span>Total</span> <strong>${totalValue.toFixed(2)}</strong></div></div><div class="order-detail"><i class="fas fa-truck"></i><div><span>Est. Delivery</span> <strong>${order.deliveryEstimate}</strong></div></div><div class="order-status ${statusClass}">${order.status}</div></div><div class="order-item-list"><h4>Items</h4>${itemsHTML}</div>${reviewHTML}</div>`;
    });
}

// --- Category Products Display ---
function displayCategoryProducts() {
    const productGrid = document.getElementById('category-product-grid');
    if (!productGrid) { return; }
    
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    
    const productsToDisplay = masterProductList.filter(p => p.category === category);
    
    const categoryTitle = document.getElementById('category-title');
    const categorySubtitle = document.getElementById('category-subtitle');

    if (category && productsToDisplay.length > 0) {
        categoryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categorySubtitle.textContent = `Showing the freshest picks for ${category}.`;
        
        productGrid.innerHTML = '';
        productsToDisplay.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'card product-card';
            productCard.innerHTML = `<img src="${product.image}" alt="${product.name}"><div class="card-body"><h4>${product.name}</h4><p class="product-price">${product.price}</p><button class="btn btn-primary add-to-cart-btn">Add to Cart</button></div>`;
            productGrid.appendChild(productCard);
        });
    } else {
        categoryTitle.textContent = 'No Products Found';
        categorySubtitle.textContent = 'Please select a valid category from our homepage.';
    }
}

// --- Farmer Dashboard Display ---
function displaySalesDashboard() {
    const sales = AppData.getSales();
    const tableBody = document.querySelector('#sales-summary-table tbody');
    if (!tableBody) return;
    if (sales.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="2">No sales have been recorded yet.</td></tr>';
        return;
    }
    const salesSummary = sales.reduce((summary, item) => {
        summary[item.name] = (summary[item.name] || 0) + 1;
        return summary;
    }, {});
    const sortedSales = Object.entries(salesSummary).sort(([,a],[,b]) => b - a);
    tableBody.innerHTML = '';
    sortedSales.forEach(([name, unitsSold]) => {
        tableBody.innerHTML += `<tr><td>${name}</td><td>${unitsSold}</td></tr>`;
    });
}