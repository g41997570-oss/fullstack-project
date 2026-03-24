/**
 * NEXGEN TECH HUB - E-COMMERCE LOGIC
 */

// ==========================================
// 1. Data Store (Mock Products)
// ==========================================
let products = [];

// ==========================================
// 2. State Management (Cart)
// ==========================================
// Initialize cart from server state
let cart = [];
let currentCategory = 'All';

// ==========================================
// 3. DOM Elements Setup
// ==========================================
document.addEventListener('DOMContentLoaded', () => {

    // Elements
    const productsGrid = document.getElementById('products-grid');
    const cartIcon = document.getElementById('cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartBadge = document.getElementById('cart-badge');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const startShoppingBtn = document.getElementById('start-shopping-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    // Payment specific elements
    const cartFooter = document.getElementById('cart-footer');
    const paymentSection = document.getElementById('payment-section');
    const payNowBtn = document.getElementById('pay-now-btn');
    const backToCartBtn = document.getElementById('back-to-cart-btn');
    const orderSuccessSection = document.getElementById('order-success-section');
    const continueShoppingBtn = document.getElementById('continue-shopping-btn');

    // ==========================================
    // 4. Initial Renders
    // ==========================================
    fetchUser();
    fetchProducts();
    fetchCart();

    async function fetchUser() {
        try {
            const res = await fetch('/api/auth/me');
            if (res.ok) {
                const user = await res.json();
                const loginLink = document.querySelector('.nav-link');
                if (loginLink) {
                    if (user.role === 'ADMIN') {
                        loginLink.innerHTML = '<i class="fa-solid fa-chart-line"></i> Dashboard';
                        loginLink.href = '/admin-dashboard.html';
                    } else {
                        loginLink.innerHTML = '<i class="fa-regular fa-user"></i> Account';
                        loginLink.href = '/user-dashboard.html';
                    }
                }
            }
        } catch (e) { /* ignore */ }
    }

    async function fetchProducts() {
        try {
            const res = await fetch('/api/products');
            products = await res.json();
            renderFilters();
            renderProducts();
        } catch (e) {
            console.error('Failed to fetch products', e);
        }
    }

    async function fetchCart() {
        try {
            const res = await fetch('/api/cart');
            const cartItems = await res.json();
            // Map backend CartItem ({product, quantity}) to frontend flat structure
            cart = cartItems.map(item => ({ ...item.product, quantity: item.quantity }));
            updateCartUI();
        } catch (e) {
            console.error('Failed to fetch cart', e);
        }
    }
    
    // Expose for external scripts
    window.refreshCart = fetchCart;

    // ==========================================
    // 5. Functions
    // ==========================================

    // Render category filters
    function renderFilters() {
        const filtersContainer = document.getElementById('category-filters');
        if (!filtersContainer) return;

        // Extract unique categories
        const categories = ['All', ...new Set(products.map(p => p.category))];
        
        filtersContainer.innerHTML = '';
        categories.forEach(category => {
            const btn = document.createElement('button');
            btn.className = `filter-chip ${category === currentCategory ? 'active' : ''}`;
            btn.textContent = category;
            btn.setAttribute('data-category', category);
            
            btn.addEventListener('click', () => {
                // Update active state
                document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                
                // Update products
                currentCategory = category;
                renderProducts();
            });
            
            filtersContainer.appendChild(btn);
        });
    }

    // Render products to grid
    function renderProducts() {
        if (!productsGrid) return;
        productsGrid.innerHTML = '';

        const productsToRender = currentCategory === 'All' 
            ? products 
            : products.filter(p => p.category === currentCategory);

        productsToRender.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';

            // Format price to 2 decimal places
            const formattedPrice = product.price.toFixed(2);

            // Only add badge if it exists
            const badgeHtml = product.badge ? `<div class="product-badge">${product.badge}</div>` : '';
            
            // Build star rating HTML
            let starsHtml = '';
            if (product.rating) {
                const fullStars = Math.floor(product.rating);
                const hasHalfStar = product.rating % 1 !== 0;
                
                for(let i=0; i<5; i++) {
                    if (i < fullStars) {
                        starsHtml += '<i class="fa-solid fa-star"></i>';
                    } else if (i === fullStars && hasHalfStar) {
                        starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
                    } else {
                        starsHtml += '<i class="fa-regular fa-star"></i>';
                    }
                }
            }

            productCard.innerHTML = `
                <div class="product-image">
                    ${badgeHtml}
                    <img src="${product.image}" alt="${product.title}" loading="lazy">
                    <button class="quick-view-btn" data-id="${product.id}">Quick View</button>
                </div>
                <div class="product-info">
                    <div>
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title">${product.title}</h3>
                        ${product.rating ? `
                        <div class="product-rating">
                            <div class="stars">${starsHtml}</div>
                            <span class="reviews-count">(${product.reviewsCount})</span>
                        </div>` : ''}
                        <div style="margin-top: 8px;">
                            ${product.freeShipping ? `<div style="font-size: 0.75rem; color: #00A8E1; font-weight: 700; display: flex; align-items: center; gap: 4px;"><i class="fa-solid fa-check"></i> PRIME Delivery</div>` : `<div style="font-size: 0.75rem; color: var(--text-secondary);">Standard Shipping</div>`}
                            <div style="font-size: 0.8rem; margin-top: 2px;">Get it by <span style="font-weight: 600; color: var(--text-primary);">${product.deliveryDate}</span></div>
                        </div>
                    </div>
                    <div class="product-bottom" style="margin-top: auto;">
                        <span class="product-price" style="font-size: 1.2rem; font-weight: 700;">$${formattedPrice}</span>
                        <button class="add-to-cart-btn" data-id="${product.id}" title="Add to Cart">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productsGrid.appendChild(productCard);
        });

        // Add event listeners to newly created "Add to Cart" buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                addToCart(id);
                showToast('Item added to cart!');
                bumpCartIcon();
            });
        });
        
        // Add listener for quick view
        document.querySelectorAll('.quick-view-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                showToast('Quick view feature coming soon!');
            });
        });
    }

    // Add item to cart via API
    async function addToCart(productId) {
        try {
            const res = await fetch(`/api/cart/add/${productId}`, { method: 'POST' });
            const cartItems = await res.json();
            cart = cartItems.map(item => ({ ...item.product, quantity: item.quantity }));
            updateCartUI();
        } catch (e) {
            console.error('Failed to add to cart', e);
        }
    }

    // Update cart UI (badge, items list, total price)
    function updateCartUI() {
        if (!cartBadge || !cartTotalPrice) return;
        // Update total items badge
        const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
        cartBadge.textContent = totalItems;

        // Render items in sidebar
        renderCartItems();

        // Update Total Price
        const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        cartTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;
    }

    // Render items inside the cart sidebar
    function renderCartItems() {
        // Clear current items (preserve empty message)
        const currentItems = cartItemsContainer.querySelectorAll('.cart-item');
        currentItems.forEach(item => item.remove());

        if (cart.length === 0) {
            emptyCartMessage.style.display = 'flex';
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = '0.5';
            checkoutBtn.style.cursor = 'not-allowed';
            return;
        }

        emptyCartMessage.style.display = 'none';
        checkoutBtn.disabled = false;
        checkoutBtn.style.opacity = '1';
        checkoutBtn.style.cursor = 'pointer';

        cart.forEach(item => {
            const cartItemDiv = document.createElement('div');
            cartItemDiv.className = 'cart-item';

            cartItemDiv.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn dec-qty" data-id="${item.id}">
                            <i class="fa-solid fa-minus"></i>
                        </button>
                        <span class="item-qty">${item.quantity}</span>
                        <button class="qty-btn inc-qty" data-id="${item.id}">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                </div>
                <button class="remove-item" data-id="${item.id}" title="Remove Item">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;

            cartItemsContainer.insertBefore(cartItemDiv, emptyCartMessage);
        });

        // Add event listeners for cart item controls
        setupCartItemListeners();
    }

    // Setup listeners for inside the cart sidebar
    function setupCartItemListeners() {
        // Decrease Quantity
        document.querySelectorAll('.dec-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                changeQuantity(id, -1);
            });
        });

        // Increase Quantity
        document.querySelectorAll('.inc-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                changeQuantity(id, 1);
            });
        });

        // Remove Item completely
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                removeItem(id);
                showToast('Item removed from cart!');
            });
        });
    }

    // Change quantity of a cart item via API
    async function changeQuantity(id, amount) {
        try {
            const res = await fetch(`/api/cart/update/${id}?change=${amount}`, { method: 'POST' });
            const cartItems = await res.json();
            cart = cartItems.map(item => ({ ...item.product, quantity: item.quantity }));
            updateCartUI();
        } catch (e) {
            console.error('Failed to update quantity', e);
        }
    }

    // Remove item from cart via API
    async function removeItem(id) {
        try {
            const res = await fetch(`/api/cart/remove/${id}`, { method: 'DELETE' });
            const cartItems = await res.json();
            cart = cartItems.map(item => ({ ...item.product, quantity: item.quantity }));
            updateCartUI();
        } catch (e) {
            console.error('Failed to remove item', e);
        }
    }

    // ==========================================
    // 6. UI Helpers & Event Listeners
    // ==========================================

    // Open/Close Cart Sidebar
    function toggleCart() {
        if (!cartSidebar || !cartOverlay) return;
        cartSidebar.classList.toggle('active');
        cartOverlay.classList.toggle('active');

        // Prevent body scroll when cart is open
        if (cartSidebar.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
            // Reset view to default cart items when closing
            setTimeout(() => {
                if(paymentSection) paymentSection.style.display = 'none';
                if(orderSuccessSection) orderSuccessSection.style.display = 'none';
                if(cartItemsContainer) cartItemsContainer.style.display = 'flex';
                if(cartFooter) cartFooter.style.display = 'block';
            }, 400); // Wait for transition
        }
    }

    if (cartIcon) cartIcon.addEventListener('click', toggleCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);

    if (startShoppingBtn) {
        startShoppingBtn.addEventListener('click', () => {
            toggleCart();
            const section = document.getElementById('products-section');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (checkoutBtn) {
        // Checkout button handler
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                if(cartItemsContainer) cartItemsContainer.style.display = 'none';
                if(cartFooter) cartFooter.style.display = 'none';
                if(paymentSection) paymentSection.style.display = 'flex';
            }
        });
    }

    if (backToCartBtn) {
        backToCartBtn.addEventListener('click', () => {
            if(paymentSection) paymentSection.style.display = 'none';
            if(cartItemsContainer) cartItemsContainer.style.display = 'flex';
            if(cartFooter) cartFooter.style.display = 'block';
        });
    }

    if (payNowBtn) {
        payNowBtn.addEventListener('click', async () => {
            const btnOriginalText = payNowBtn.innerHTML;
            payNowBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
            payNowBtn.disabled = true;

            try {
                // Simulate payment processing delay
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                await fetch('/api/cart/clear', { method: 'POST' });
                cart = [];
                updateCartUI();
                
                // Show success message
                if(paymentSection) paymentSection.style.display = 'none';
                if(orderSuccessSection) orderSuccessSection.style.display = 'flex';
                
            } catch (e) {
                console.error('Failed to process payment', e);
                showToast('Payment failed. Please try again.');
            } finally {
                payNowBtn.innerHTML = btnOriginalText;
                payNowBtn.disabled = false;
            }
        });
    }

    if (continueShoppingBtn) {
        continueShoppingBtn.addEventListener('click', () => {
            toggleCart();
        });
    }

    // Toast Notification logic
    let toastTimeout;
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Cart Icon Bump Animation
    function bumpCartIcon() {
        if (!cartBadge) return;
        cartBadge.classList.add('bump');
        setTimeout(() => {
            cartBadge.classList.remove('bump');
        }, 300);
    }
    window.bumpCartIcon = bumpCartIcon;

    // Navbar Scroll Effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
});
