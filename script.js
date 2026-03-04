// Cart functionality with localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
// Currency conversion (USD -> NGN). Update rate as needed.
const EXCHANGE_RATE = 1200; // 1 USD = 1200 NGN (adjust to current rate)

// Utility: Escape HTML special characters to prevent XSS
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function formatNGN(value) {
    // value is number
    return '₦' + value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Update product cards to show NGN price next to USD
function updateProductCardPrices() {
    const priceEls = document.querySelectorAll('.price');
    priceEls.forEach(el => {
        const raw = el.dataset.price ? el.dataset.price : (el.textContent || '').replace(/[^0-9.]/g, '');
        const usd = parseFloat(raw) || 0;
        const ngnText = formatNGN(usd * EXCHANGE_RATE);
        let ngnSpan = el.querySelector('.ngn');
        if (ngnSpan) {
            ngnSpan.textContent = ngnText;
        } else {
            ngnSpan = document.createElement('span');
            ngnSpan.className = 'ngn';
            ngnSpan.textContent = ngnText;
            el.appendChild(ngnSpan);
        }
    });
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(productName, price) {
    const existingItem = cart.find(item => item.name === productName);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name: productName, price: price, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    alert(`${productName} added to cart!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartCount();
    displayCart();
}

function displayCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        const usdLine = `$${item.price.toFixed(2)} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`;
        const ngnLine = formatNGN(item.price * item.quantity * EXCHANGE_RATE);
        itemDiv.innerHTML = `
            <p>${item.name} - ${usdLine} &nbsp;|&nbsp; ${ngnLine}
            <button onclick="removeFromCart(${index})">Remove</button></p>
        `;
        cartItems.appendChild(itemDiv);
        total += item.price * item.quantity;
    });
    const totalElem = document.getElementById('cart-total');
    if (totalElem) totalElem.textContent = total.toFixed(2) + ` ( ${formatNGN(total * EXCHANGE_RATE)} )`;
}

// Wishlist functionality
function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function addToWishlist(productName, price) {
    const existingItem = wishlist.find(item => item.name === productName);
    if (!existingItem) {
        wishlist.push({ name: productName, price: price });
        saveWishlist();
        alert(`${productName} added to wishlist!`);
    } else {
        alert(`${productName} is already in your wishlist!`);
    }
}

function removeFromWishlist(index) {
    wishlist.splice(index, 1);
    saveWishlist();
    displayWishlist();
}

function displayWishlist() {
    const wishlistItems = document.getElementById('wishlist-items');
    wishlistItems.innerHTML = '';
    if (wishlist.length === 0) {
        wishlistItems.innerHTML = '<p>Your wishlist is empty.</p>';
        return;
    }
    wishlist.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.innerHTML = `
            <p>${item.name} - $${item.price}
            <button onclick="addToCart('${item.name}', ${item.price})">Add to Cart</button>
            <button onclick="removeFromWishlist(${index})">Remove</button></p>
        `;
        wishlistItems.appendChild(itemDiv);
    });
}

// Attach event listeners to buttons
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateProductCardPrices();
    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle');
    const mainNav = document.getElementById('main-nav');
    if (navToggle && mainNav) {
        navToggle.addEventListener('click', function() {
            const isOpen = mainNav.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    // Help tabs: open tab inside Help center
    function openHelpTab(tabId) {
        const helpSection = document.getElementById('help');
        if (!helpSection) return;
        // When opening from header links we want a slide-in panel.
        // Create panel/backdrop on demand and move the helpSection into it.
        let helpPanel = document.getElementById('help-panel');
        let backdrop = document.getElementById('help-backdrop');
        if (!helpPanel) {
            helpPanel = document.createElement('div'); helpPanel.id = 'help-panel'; helpPanel.className = 'help-panel';
            const header = document.createElement('div'); header.className = 'panel-header';
            header.innerHTML = `<div class="panel-title">Help & Support</div><button class="close-btn" aria-label="Close help">✕</button>`;
            const body = document.createElement('div'); body.className = 'panel-body';
            helpPanel.appendChild(header);
            helpPanel.appendChild(body);
            document.body.appendChild(helpPanel);
            backdrop = document.createElement('div'); backdrop.id = 'help-backdrop'; backdrop.className = 'help-backdrop';
            document.body.appendChild(backdrop);
            // wire close
            header.querySelector('.close-btn').addEventListener('click', closeHelpPanel);
            backdrop.addEventListener('click', closeHelpPanel);
            window.addEventListener('keydown', function(e){ if (e.key==='Escape') closeHelpPanel(); });
        }

        function closeHelpPanel(){
            const hp = document.getElementById('help-panel');
            const bd = document.getElementById('help-backdrop');
            if (!hp) return;
            hp.classList.remove('open');
            if (bd) bd.classList.remove('open');
            // move helpSection back to original place if placeholder exists
            const placeholder = document.getElementById('help-placeholder');
            if (placeholder) {
                placeholder.parentNode.insertBefore(helpSection, placeholder);
                placeholder.parentNode.removeChild(placeholder);
            }
        }

        // If template exists, clone it into the panel body (so it doesn't render inline)
        const template = document.getElementById('help-template');
        const panelBody = helpPanel.querySelector('.panel-body');
        // clear previous content (avoid duplicates)
        panelBody.innerHTML = '';
        if (template) {
            const clone = template.content.cloneNode(true);
            panelBody.appendChild(clone);
        } else if (helpSection && helpSection.parentNode && helpSection.parentNode.id !== 'help-panel') {
            // fallback: move existing element
            const placeholder = document.createElement('div'); placeholder.id = 'help-placeholder';
            helpSection.parentNode.insertBefore(placeholder, helpSection);
            panelBody.appendChild(helpSection);
        }

        // show the panel
        helpPanel.classList.add('open');
        backdrop.classList.add('open');

        // Accessibility: focus management and keyboard trap
        const firstFocusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
        const panel = helpPanel;
        let prevFocus = document.activeElement;

        function trapFocus(e) {
            if (e.key !== 'Tab') return;
            const focusable = Array.from(panel.querySelectorAll(firstFocusableSelector)).filter(el=>!el.hasAttribute('disabled'));
            if (focusable.length === 0) { e.preventDefault(); return; }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey) {
                if (document.activeElement === first) { e.preventDefault(); last.focus(); }
            } else {
                if (document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        }

        // focus first tab button inside panel body
        setTimeout(()=>{
            const firstBtn = helpPanel.querySelector('.tab-button');
            if (firstBtn) firstBtn.focus();
        }, 50);

        panel.addEventListener('keydown', trapFocus);

        function closeHelpPanel(){
            const hp = document.getElementById('help-panel');
            const bd = document.getElementById('help-backdrop');
            if (!hp) return;
            hp.classList.remove('open');
            if (bd) bd.classList.remove('open');
            // remove trap
            try { panel.removeEventListener('keydown', trapFocus); } catch(e) {}
            // return focus to previous element
            try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch(e) {}
            // move template content back? we clone so nothing to move
        }

        // wire close (ensure idempotency)
        const closeBtn = helpPanel.querySelector('.close-btn');
        if (closeBtn) closeBtn.onclick = closeHelpPanel;
        backdrop.onclick = closeHelpPanel;

        // select the requested tab and update buttons
        const panels = helpPanel.querySelectorAll('.tab-panel');
        panels.forEach(p => { p.hidden = p.id !== tabId; });
        const buttons = helpPanel.querySelectorAll('.tab-button');
        buttons.forEach(b => { b.setAttribute('aria-selected', b.dataset.tab === tabId ? 'true' : 'false');
            // wire inside-panel tab buttons to switch panels
            if (!b._wired) {
                b.addEventListener('click', function(){
                    const t = b.dataset.tab; const ps = helpPanel.querySelectorAll('.tab-panel'); ps.forEach(p=>p.hidden = p.id !== t);
                    const allBtns = helpPanel.querySelectorAll('.tab-button'); allBtns.forEach(x=>x.setAttribute('aria-selected', x.dataset.tab===t?'true':'false'));
                }); b._wired = true;
            }
        });
        // also update any page-level tab buttons (if present)
        const pageButtons = document.querySelectorAll('.tab-button');
        pageButtons.forEach(b => { b.setAttribute('aria-selected', b.dataset.tab === tabId ? 'true' : 'false'); });
        try { history.replaceState(null, '', '#help'); } catch (e) {}
    }

    // wire tab buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const t = btn.dataset.tab;
            openHelpTab(t);
        });
    });

    // wire header dropdown links that target help (data-tab)
    const helpLinks = document.querySelectorAll('a[data-tab]');
    helpLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tab = link.dataset.tab || 'help-center';
            // open the help section and select tab
            openHelpTab(tab);
        });
    });

    // default: ensure help-center visible if present
    if (document.getElementById('help')) openHelpTab('help-center');

    // --- Search suggestions ---
    const searchInput = document.getElementById('site-search');
    const suggestions = document.getElementById('search-suggestions');
    const products = Array.from(document.querySelectorAll('.product'));
    const productIndex = products.map(p => ({
        name: (p.querySelector('h3') && p.querySelector('h3').textContent.trim()) || '',
        el: p
    }));

    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const q = this.value.trim().toLowerCase();
            suggestions.innerHTML = '';
            if (!q) { suggestions.style.display = 'none'; return; }
            const matches = productIndex.filter(p => p.name.toLowerCase().includes(q)).slice(0,8);
            if (matches.length === 0) { suggestions.style.display = 'none'; return; }
            matches.forEach(m => {
                const d = document.createElement('div');
                d.textContent = m.name;
                d.addEventListener('click', function() {
                    searchInput.value = m.name;
                    suggestions.style.display = 'none';
                    // scroll to product
                    m.el.scrollIntoView({behavior:'smooth', block:'center'});
                    // highlight briefly
                    m.el.style.transition = 'box-shadow 0.3s';
                    m.el.style.boxShadow = '0 0 0 3px rgba(255,107,0,0.25)';
                    setTimeout(()=>{ m.el.style.boxShadow = ''; }, 1200);
                });
                suggestions.appendChild(d);
            });
            suggestions.style.display = 'block';
        });

        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !suggestions.contains(e.target)) {
                suggestions.style.display = 'none';
            }
        });
    }

    // --- Filters & sorting ---
    const categoryFilter = document.getElementById('category-filter');
    const sortSelect = document.getElementById('sort-select');
    const maxPriceInput = document.getElementById('max-price');
    const applyBtn = document.getElementById('apply-filters');
    const clearBtn = document.getElementById('clear-filters');

    function applyFilters() {
        const cat = categoryFilter ? categoryFilter.value : 'all';
        const sort = sortSelect ? sortSelect.value : 'default';
        const maxPrice = maxPriceInput && maxPriceInput.value ? parseFloat(maxPriceInput.value) : null;
        let list = Array.from(document.querySelectorAll('.product'));
        list.forEach(p => {
            const pCat = p.dataset.category || 'all';
            const priceEl = p.querySelector('.price');
            const price = priceEl ? parseFloat(priceEl.dataset.price || priceEl.textContent.replace(/[^0-9.]/g,'')) : 0;
            let visible = true;
            if (cat !== 'all' && pCat !== cat) visible = false;
            if (maxPrice !== null && price > maxPrice) visible = false;
            p.style.display = visible ? '' : 'none';
        });
        // sort visible items if needed
        if (sort === 'price-asc' || sort === 'price-desc') {
            const grid = document.querySelector('.product-grid');
            const visible = Array.from(grid.querySelectorAll('.product')).filter(p=>p.style.display !== 'none');
            visible.sort((a,b)=>{
                const pa = parseFloat((a.querySelector('.price') && a.querySelector('.price').dataset.price) || 0);
                const pb = parseFloat((b.querySelector('.price') && b.querySelector('.price').dataset.price) || 0);
                return sort==='price-asc'? pa-pb : pb-pa;
            });
            visible.forEach(v=> grid.appendChild(v));
        }
    }

    if (applyBtn) applyBtn.addEventListener('click', applyFilters);
    if (clearBtn) clearBtn.addEventListener('click', function(){
        if (categoryFilter) categoryFilter.value='all';
        if (sortSelect) sortSelect.value='default';
        if (maxPriceInput) maxPriceInput.value='';
        applyFilters();
    });

    // --- Product detail modal ---
    const productModal = document.getElementById('product-modal');
    const pdName = document.getElementById('pd-name');
    const pdMedia = document.getElementById('pd-media');
    const pdPrice = document.getElementById('pd-price');
    const pdDesc = document.getElementById('pd-desc');
    const pdAddBtn = document.getElementById('pd-add-to-cart');

    function openProductModal(productEl) {
        const name = productEl.querySelector('h3').textContent.trim();
        const price = parseFloat((productEl.querySelector('.price') && productEl.querySelector('.price').dataset.price) || 0);
        pdName.textContent = name;
        pdPrice.textContent = '$' + price.toFixed(2) + '  ' + (productEl.querySelector('.price') ? productEl.querySelector('.price').querySelector('.ngn')?.textContent || '' : '');
        pdDesc.textContent = productEl.querySelector('p.description') ? productEl.querySelector('p.description').textContent : '';
        pdMedia.innerHTML = '';
        // prefer video if present
        const vid = productEl.dataset.video;
        if (vid) {
            const v = document.createElement('video');
            v.src = vid; v.controls = false; v.autoplay = true; v.playsInline = true; v.loop = true; v.muted = false;
            pdMedia.appendChild(v);
        } else {
            const img = productEl.querySelector('img');
            if (img) {
                const i = document.createElement('img'); i.src = img.src; i.alt = img.alt || '';
                pdMedia.appendChild(i);
            }
        }
        productModal.style.display = 'block';
        // load reviews and related products for this product
        try { loadReviewsFor(name); } catch (e) {}
        try { populateRelated(productEl); } catch (e) {}

        pdAddBtn.onclick = function(){
            addToCart(name, price);
            productModal.style.display = 'none';
        };
    }

    // open modal for non-video image clicks (images currently open lightbox; we prefer modal on product title click)
    document.querySelectorAll('.product h3, .product').forEach(el=>{
        el.addEventListener('click', function(e){
            // if clicking the product card but not add-to-cart or wishlist
            if (e.target.closest('button')) return;
            const productEl = e.currentTarget.closest('.product');
            if (productEl) openProductModal(productEl);
        });
    });

    // close modal when clicking close buttons inside modals (existing close class handlers mostly in earlier code)
    // ensure product modal has close behavior
    const productClose = productModal && productModal.querySelector('.close');
    if (productClose) productClose.addEventListener('click', ()=>{ productModal.style.display='none'; });

    // --- Service worker registration for PWA basics ---
    if ('serviceWorker' in navigator) {
        try { navigator.serviceWorker.register('sw.js'); } catch (e) { console.warn('SW registration failed', e); }
    }

    const cartButtons = document.querySelectorAll('.add-to-cart');
    cartButtons.forEach((button) => {
        button.addEventListener('click', function() {
            const product = button.parentElement;
            const name = product.querySelector('h3').textContent;
            const priceEl = product.querySelector('.price');
            const price = parseFloat(priceEl && priceEl.dataset.price ? priceEl.dataset.price : priceEl.textContent.replace(/[^0-9.]/g, ''));
            addToCart(name, price);
        });
    });

    const wishlistButtons = document.querySelectorAll('.add-to-wishlist');
    wishlistButtons.forEach((button) => {
        button.addEventListener('click', function() {
            const product = button.parentElement;
            const name = product.querySelector('h3').textContent;
            const priceEl = product.querySelector('.price');
            const price = parseFloat(priceEl && priceEl.dataset.price ? priceEl.dataset.price : priceEl.textContent.replace(/[^0-9.]/g, ''));
            addToWishlist(name, price);
        });
    });

    // Modal functionality
    const authModal = document.getElementById('auth-modal');
    const cartModal = document.getElementById('cart-modal');
    const wishlistModal = document.getElementById('wishlist-modal');
    const loginLink = document.getElementById('my-account-link');
    const cartLink = document.getElementById('cart-link');
    const wishlistLink = document.getElementById('wishlist-link');
    const closeBtns = document.getElementsByClassName('close');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    // Dropdown toggle
    const accountDropbtn = document.getElementById('account-dropbtn');
    const accountDropdownContent = accountDropbtn.nextElementSibling;
    const helpDropbtn = document.getElementById('help-dropbtn');
    const helpDropdownContent = helpDropbtn.nextElementSibling;
    const categoriesDropbtn = document.getElementById('categories-dropbtn');
    const categoriesDropdownContent = categoriesDropbtn.nextElementSibling;

    accountDropbtn.onclick = function(e) {
        e.preventDefault();
        accountDropdownContent.style.display = accountDropdownContent.style.display === 'block' ? 'none' : 'block';
    }

    helpDropbtn.onclick = function(e) {
        e.preventDefault();
        helpDropdownContent.style.display = helpDropdownContent.style.display === 'block' ? 'none' : 'block';
    }

    categoriesDropbtn.onclick = function(e) {
        e.preventDefault();
        categoriesDropdownContent.style.display = categoriesDropdownContent.style.display === 'block' ? 'none' : 'block';
    }

    // Modal openers
    loginLink.onclick = function(e) {
        e.preventDefault();
        authModal.style.display = 'block';
    }

    // Orders modal opener (Order history)
    const ordersLink = document.getElementById('orders-link');
    const ordersModal = document.getElementById('orders-modal');
    const ordersList = document.getElementById('orders-list');
    if (ordersLink && ordersModal) {
        ordersLink.addEventListener('click', function(e){
            e.preventDefault();
            displayOrders();
            ordersModal.style.display = 'block';
        });
    }

    function displayOrders() {
        if (!ordersList) return;
        ordersList.innerHTML = '';
        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            if (!orders || orders.length === 0) {
                ordersList.innerHTML = '<p>No orders yet.</p>';
                return;
            }
            orders.slice().reverse().forEach(o => {
                const div = document.createElement('div');
                div.className = 'order-item';
                const itemsHtml = o.items.map(it => `<li>${escapeHtml(it.name)} x ${it.quantity} — $${(it.price*it.quantity).toFixed(2)}</li>`).join('');
                const status = o.status || 'placed';
                div.innerHTML = `
                    <h4>Reference: ${escapeHtml(o.id)} <small style="font-weight:600">[${escapeHtml(status)}]</small></h4>
                    <p><small>${new Date(o.timestamp).toLocaleString()}</small></p>
                    <ul>${itemsHtml}</ul>
                    <p>Total: $${parseFloat(o.totalUSD).toFixed(2)} (${formatNGN(parseFloat(o.totalNGN)||0)})</p>
                    <div class="order-actions">
                        <button class="view-order">View</button>
                        ${status === 'cancelled' ? '<button class="refund-order">Refund</button>' : `<button class="cancel-order">Cancel</button>`}
                    </div>
                `;
                // wire actions
                ordersList.appendChild(div);
                const viewBtn = div.querySelector('.view-order');
                const cancelBtn = div.querySelector('.cancel-order');
                const refundBtn = div.querySelector('.refund-order');
                if (viewBtn) viewBtn.addEventListener('click', ()=>{ alert('Order details:\n' + JSON.stringify(o, null, 2)); });
                if (cancelBtn) cancelBtn.addEventListener('click', ()=>{ cancelOrder(o.id); displayOrders(); });
                if (refundBtn) refundBtn.addEventListener('click', ()=>{ refundOrder(o.id); displayOrders(); });
            });
        } catch (err) {
            ordersList.innerHTML = '<p>Unable to load orders.</p>';
            console.warn('Orders load failed', err);
        }
    }

    function cancelOrder(orderId) {
        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const idx = orders.findIndex(o => o.id === orderId);
            if (idx === -1) return alert('Order not found');
            if (orders[idx].status === 'cancelled') return alert('Order already cancelled');
            orders[idx].status = 'cancelled';
            orders[idx].cancelledAt = new Date().toISOString();
            localStorage.setItem('orders', JSON.stringify(orders));
            // log activity
            const activities = JSON.parse(localStorage.getItem('activityLog') || '[]');
            activities.push({ type: 'cancel', orderId: orderId, timestamp: new Date().toISOString() });
            localStorage.setItem('activityLog', JSON.stringify(activities));
            alert('Order cancelled (demo).');
        } catch (e) { console.warn('Cancel failed', e); alert('Unable to cancel order.'); }
    }

    function refundOrder(orderId) {
        try {
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const idx = orders.findIndex(o => o.id === orderId);
            if (idx === -1) return alert('Order not found');
            orders[idx].status = 'refunded';
            orders[idx].refundedAt = new Date().toISOString();
            localStorage.setItem('orders', JSON.stringify(orders));
            const activities = JSON.parse(localStorage.getItem('activityLog') || '[]');
            activities.push({ type: 'refund', orderId: orderId, timestamp: new Date().toISOString() });
            localStorage.setItem('activityLog', JSON.stringify(activities));
            alert('Order marked refunded (demo).');
        } catch (e) { console.warn('Refund failed', e); alert('Unable to refund order.'); }
    }

    cartLink.onclick = function(e) {
        e.preventDefault();
        displayCart();
        cartModal.style.display = 'block';
    }

    wishlistLink.onclick = function(e) {
        e.preventDefault();
        displayWishlist();
        wishlistModal.style.display = 'block';
    }

    // Close dropdown when clicking outside
    window.onclick = function(event) {
        if (!event.target.matches('.dropbtn')) {
            accountDropdownContent.style.display = 'none';
            helpDropdownContent.style.display = 'none';
            categoriesDropdownContent.style.display = 'none';
        }
        if (event.target == authModal) {
            authModal.style.display = 'none';
        }
        if (event.target == cartModal) {
            cartModal.style.display = 'none';
        }
        if (event.target == wishlistModal) {
            wishlistModal.style.display = 'none';
        }
    }

    switchToRegister.onclick = function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }

    switchToLogin.onclick = function(e) {
        e.preventDefault();
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
    }

    // Mock form submissions
    document.getElementById('login').onsubmit = function(e) {
        e.preventDefault();
        alert('Login successful! (This is a demo)');
        authModal.style.display = 'none';
    }

    document.getElementById('register').onsubmit = function(e) {
        e.preventDefault();
        alert('Registration successful! (This is a demo)');
        authModal.style.display = 'none';
    }

    document.getElementById('checkout-btn').onclick = function() {
        if (cart.length === 0) {
            alert('Your cart is empty!');
        } else {
            // Show payment method options
            const opayBtn = document.getElementById('opay-btn');
            const bankBtn = document.getElementById('bank-btn');
            const paymentOptions = document.getElementById('payment-options');
            paymentOptions.style.display = 'block';
            opayBtn.style.display = 'inline-block';
            bankBtn.style.display = 'inline-block';
            document.getElementById('payment-message').textContent = 'Choose a payment method for Total: $' + document.getElementById('cart-total').textContent;
            // show send-email button so the user can email order details to the store
            const sendOrderBtn = document.getElementById('send-order-email');
            if (sendOrderBtn) sendOrderBtn.style.display = 'inline-block';
        }
    }

    // OPay button handler (opens a placeholder/sandbox link)
    document.getElementById('opay-btn').onclick = function() {
        // NOTE: Replace the URL below with your OPay checkout endpoint or integration
        const total = document.getElementById('cart-total').textContent;
        const sandboxUrl = 'https://sandbox.opaycheckout.com/pay?amount=' + encodeURIComponent(total) + '&merchant=example';
        window.open(sandboxUrl, '_blank');
    }

    // Bank transfer handler: show bank details and allow copying account number
    document.getElementById('bank-btn').onclick = function() {
        document.getElementById('bank-details').style.display = 'block';
        document.getElementById('payment-message').textContent = 'Use the bank details below to complete transfer.';
    }

    // ADMIN / Order email handling
    const ADMIN_EMAIL = 'orders@jayplugwears.com';
    const sendOrderBtn = document.getElementById('send-order-email');
    if (sendOrderBtn) {
        sendOrderBtn.onclick = function() {
            if (cart.length === 0) { alert('Cart is empty'); return; }
            const total = document.getElementById('cart-total').textContent;
            let body = 'Order details from Jay Plug Wears:\n\n';
            cart.forEach(item => {
                body += `${item.name} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}\n`;
            });
            body += `\nTotal: $${total}\n`;
            body += `\nTimestamp: ${new Date().toISOString()}\n`;

            // log activity locally
            try {
                const activities = JSON.parse(localStorage.getItem('activityLog') || '[]');
                activities.push({ type: 'order_email', items: cart, total: total, timestamp: new Date().toISOString() });
                localStorage.setItem('activityLog', JSON.stringify(activities));
            } catch (e) {
                console.warn('Could not save activity log', e);
            }

            const subject = 'New Order - Jay Plug Wears - ' + new Date().toLocaleString();
            const mailto = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            // open mail client
            window.location.href = mailto;
        }
    }

    document.getElementById('copy-account').onclick = function() {
        const acc = '1234567890';
        navigator.clipboard.writeText(acc).then(function() {
            alert('Account number copied to clipboard: ' + acc);
        }, function(err) {
            alert('Unable to copy account number. Please copy manually: ' + acc);
        });
    }

    // Advertising removed: no ad-related runtime behavior
});

// --- Additional UI enhancements: lightbox (images + video) and newsletter handling ---
document.addEventListener('DOMContentLoaded', function() {
    // Create lightbox container with placeholders for img and video
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.id = 'lightbox';
    lightbox.innerHTML = '<div class="lightbox-inner"><img alt="" /><video autoplay loop playsinline></video></div>';
    document.body.appendChild(lightbox);

    const lbInner = lightbox.querySelector('.lightbox-inner');
    const lbImg = lightbox.querySelector('img');
    const lbVideo = lightbox.querySelector('video');

    function hideLightbox() {
        lightbox.style.display = 'none';
        lbImg.src = '';
        try {
            lbVideo.pause();
        } catch (e) {}
        lbVideo.src = '';
    }

    lightbox.addEventListener('click', function(e) {
        // only close when clicking on backdrop (not controls)
        if (e.target === lightbox || e.target === lbInner) hideLightbox();
    });

    // Open lightbox when clicking product images (image view)
    const productImages = document.querySelectorAll('.product img');
    productImages.forEach(img => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', function() {
            const videoSrc = img.parentElement.dataset.video || img.dataset.video;
            if (videoSrc) {
                // play video when thumbnail belongs to a video product (autoplay, muted, loop)
                lbVideo.src = videoSrc;
                lbVideo.currentTime = 0;
                lbVideo.muted = false;
                lbVideo.loop = true;
                lbVideo.playsInline = true;
                lbVideo.play().catch(() => {});
                lbVideo.style.display = 'block';
                lbImg.style.display = 'none';
            } else {
                lbImg.src = img.src;
                lbImg.alt = img.alt || '';
                lbImg.style.display = 'block';
                lbVideo.style.display = 'none';
            }
            lightbox.style.display = 'flex';
        });
    });

    // No play/pause UI: play-overlay buttons removed; clicking thumbnail opens and autoplays video

    // Close lightbox with Escape key
    window.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            hideLightbox();
        }
    });

    // Newsletter form handling (simple localStorage + feedback)
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = document.getElementById('newsletter-email');
            const feedback = document.getElementById('newsletter-feedback');
            const email = input.value.trim();
            if (!email) return;
            try {
                const list = JSON.parse(localStorage.getItem('newsletter') || '[]');
                if (!list.includes(email)) {
                    list.push(email);
                    localStorage.setItem('newsletter', JSON.stringify(list));
                    feedback.textContent = 'Thanks — you are subscribed!';
                } else {
                    feedback.textContent = 'You are already subscribed.';
                }
                input.value = '';
            } catch (err) {
                console.warn('Newsletter save failed', err);
                feedback.textContent = 'Unable to subscribe right now.';
            }
        });
    }
});

// Reviews, related products, and in-modal checkout
document.addEventListener('DOMContentLoaded', function() {
    const reviewForm = document.getElementById('review-form');
    const reviewsList = document.getElementById('reviews-list');
    const relatedList = document.getElementById('related-list');
    const pdCheckoutBtn = document.getElementById('pd-checkout');
    const productModal = document.getElementById('product-modal');

    function loadReviewsFor(productName) {
        if (!reviewsList) return;
        const all = JSON.parse(localStorage.getItem('reviews') || '{}');
        const list = all[productName] || [];
        reviewsList.innerHTML = '';
        if (list.length === 0) { reviewsList.innerHTML = '<p>No reviews yet.</p>'; return; }
        list.slice().reverse().forEach(r => {
            const d = document.createElement('div');
            d.innerHTML = `<strong>${escapeHtml(r.name)}</strong> — ${r.rating}/5<br><small>${escapeHtml(r.comment)}</small>`;
            reviewsList.appendChild(d);
        });
    }

    function saveReview(productName, review) {
        const all = JSON.parse(localStorage.getItem('reviews') || '{}');
        if (!all[productName]) all[productName] = [];
        all[productName].push(review);
        localStorage.setItem('reviews', JSON.stringify(all));
    }

    function populateRelated(productEl) {
        if (!relatedList) return;
        relatedList.innerHTML = '';
        const all = Array.from(document.querySelectorAll('.product'));
        const others = all.filter(p => p !== productEl).slice(0,6);
        others.forEach(o => {
            const card = document.createElement('div');
            card.className = 'product';
            const img = o.querySelector('img');
            const title = o.querySelector('h3') ? o.querySelector('h3').textContent : '';
            const price = o.querySelector('.price') ? o.querySelector('.price').dataset.price : '';
            card.innerHTML = `<img src="${img ? img.src : ''}" alt="" loading="lazy"><h4>${escapeHtml(title)}</h4><p class="price" data-price="${price}">$${price}</p>`;
            card.addEventListener('click', function(e){
                const trigger = o.querySelector('h3') || o;
                trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
            });
            relatedList.appendChild(card);
        });
    }

    function openCheckoutInModal(productName, price) {
        const pdMedia = document.getElementById('pd-media');
        const pdDesc = document.getElementById('pd-desc');
        const pdNameEl = document.getElementById('pd-name');
        pdMedia.style.display = 'none';
        pdDesc.innerHTML = `
            <h3>Checkout</h3>
            <p>Buying: <strong>${escapeHtml(productName)}</strong></p>
            <p>Amount: $${parseFloat(price).toFixed(2)} (${formatNGN(price * EXCHANGE_RATE)})</p>
            <form id="mini-checkout">
                <input id="checkout-name" required placeholder="Full name">
                <input id="checkout-email" type="email" required placeholder="Email">
                <input id="checkout-phone" required placeholder="Phone">
                <textarea id="checkout-address" required placeholder="Shipping address"></textarea>
                <button type="submit">Place Order</button>
            </form>
            <div id="checkout-feedback"></div>
        `;

        const mini = document.getElementById('mini-checkout');
        if (mini) {
            mini.addEventListener('submit', function(e){
                e.preventDefault();
                const customer = {
                    name: document.getElementById('checkout-name').value.trim(),
                    email: document.getElementById('checkout-email').value.trim(),
                    phone: document.getElementById('checkout-phone').value.trim(),
                    address: document.getElementById('checkout-address').value.trim()
                };
                const order = {
                    id: 'ORD-' + Date.now(),
                    items: [{ name: productName, price: parseFloat(price), quantity: 1 }],
                    totalUSD: parseFloat(price),
                    totalNGN: parseFloat(price) * EXCHANGE_RATE,
                    customer: customer,
                    timestamp: new Date().toISOString()
                };
                try {
                    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
                    orders.push(order);
                    localStorage.setItem('orders', JSON.stringify(orders));
                    const activities = JSON.parse(localStorage.getItem('activityLog') || '[]');
                    activities.push({ type: 'order', orderId: order.id, items: order.items, total: order.totalUSD, timestamp: order.timestamp });
                    localStorage.setItem('activityLog', JSON.stringify(activities));
                } catch (err) { console.warn('Could not save order', err); }

                const fb = document.getElementById('checkout-feedback');
                if (fb) fb.innerHTML = `<p>Order placed! Reference: <strong>${order.id}</strong></p>`;
                // clear cart if product is in cart
                cart = cart.filter(i => i.name !== productName);
                saveCart(); updateCartCount();
            });
        }
    }

    // wire review submit
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e){
            e.preventDefault();
            const name = document.getElementById('review-name').value.trim();
            const rating = document.getElementById('review-rating').value;
            const comment = document.getElementById('review-comment').value.trim();
            const productName = document.getElementById('pd-name').textContent.trim();
            if (!productName) return;
            saveReview(productName, { name: name, rating: rating, comment: comment, timestamp: new Date().toISOString() });
            loadReviewsFor(productName);
            reviewForm.reset();
        });
    }

    // wire Buy Now
    if (pdCheckoutBtn) {
        pdCheckoutBtn.addEventListener('click', function(){
            const productName = document.getElementById('pd-name').textContent.trim();
            const priceText = document.getElementById('pd-price').textContent || '';
            const priceMatch = priceText.match(/\$([0-9,.]+)/);
            const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g,'')) : 0;
            openCheckoutInModal(productName, price);
        });
    }

    // expose openProductModal to global scope if needed
    window.openProductModal = window.openProductModal || function(p){ try{ /* noop */ }catch(e){} };
});