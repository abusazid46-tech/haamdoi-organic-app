import './style.css';
import { PRODUCTS, CATEGORIES, LOCATIONS } from './products.js';

// Application State
const state = {
  currentTab: 'home',
  selectedCategory: 'all',
  searchQuery: '',
  selectedLocation: LOCATIONS[0], // Jorhat, Assam
  cart: {
    'ghani-mustard-oil': { quantity: 1, packSize: '500 ml' },
    'chokuwa-magic-rice': { quantity: 1, packSize: '1 kg' }
  },
  appliedCoupon: null, // 'HAAMDOI20'
  selectedProduct: null,
  activeDetailPackSize: null,
  activeDetailQty: 1,
  selectedPaymentMode: 'upi',
  deviceMode: 'iphone'
};

// DOM Selectors
const appContainer = document.getElementById('appContainer');
const statusClock = document.getElementById('statusClock');
const toastShelf = document.getElementById('toastShelf');

// Modals
const locationModal = document.getElementById('locationModal');
const productModal = document.getElementById('productModal');
const cartModal = document.getElementById('cartModal');
const upiModal = document.getElementById('upiModal');
const successModal = document.getElementById('successModal');
const locationList = document.getElementById('locationList');
const modalProductBody = document.getElementById('modalProductBody');
const modalCartBody = document.getElementById('modalCartBody');
const upiModalContent = document.getElementById('upiModalContent');

// Simulator Toolbar Controls
const btnIphone = document.getElementById('btnIphone');
const btnPixel = document.getElementById('btnPixel');
const btnFull = document.getElementById('btnFull');
const deviceFrame = document.getElementById('deviceFrame');
const deviceNotch = document.getElementById('deviceNotch');
const btnApplyCouponHeader = document.getElementById('btnApplyCouponHeader');
const btnCallSupport = document.getElementById('btnCallSupport');

// Real-time Clock
function updateClock() {
  const now = new Date();
  const hrs = now.getHours().toString().padStart(2, '0');
  const mins = now.getMinutes().toString().padStart(2, '0');
  if (statusClock) statusClock.textContent = `${hrs}:${mins}`;
}
setInterval(updateClock, 1000);
updateClock();

// Toast Notification Engine
function showToast(message, icon = '🌿') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  toastShelf.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 250);
  }, 2400);
}

// Cart Helper Calculations
function getCartItems() {
  return Object.keys(state.cart).map(id => {
    const product = PRODUCTS.find(p => p.id === id);
    return {
      product,
      quantity: state.cart[id].quantity,
      packSize: state.cart[id].packSize
    };
  }).filter(item => item.product && item.quantity > 0);
}

function getCartTotals() {
  const items = getCartItems();
  const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  
  let discountAmount = 0;
  if (state.appliedCoupon === 'HAAMDOI20') {
    discountAmount = subtotal * 0.20;
  }
  
  const deliveryFee = subtotal > 499 ? 0 : 49;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);
  
  return {
    subtotal: subtotal.toFixed(2),
    totalCount,
    discountAmount: discountAmount.toFixed(2),
    deliveryFee: deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`,
    grandTotal: grandTotal.toFixed(2)
  };
}

const HERO_BANNERS = [
  {
    tag: '🌾 100% PURE & UNREFINED',
    assameseTitle: 'ঘানীৰ মিঠাতেল (সৰিয়হৰ তেল)',
    englishTitle: 'Pure Ghani Mustard Oil',
    assameseSub: '১০০% প্ৰাকৃতিক আৰু কাঠৰ ঘানীত চেপা নিৰ্ভেজাল তেল',
    englishSub: 'Wood-pressed below 40°C. High natural pungency.',
    img: '/products/mustard_oil.jpg',
    bg: 'linear-gradient(135deg, #14351F 0%, #245934 60%, #B8731E 100%)',
    cta: 'Shop Mustard Oil →',
    cat: 'oils'
  },
  {
    tag: '🍚 GI-TAGGED ASSAM SPECIALTY',
    assameseTitle: 'চকোৱা কোমল চাউল (GI Tagged)',
    englishTitle: 'Chokuwa Magic Brown Rice',
    assameseSub: 'জুই নোহোৱাকৈ সাধাৰণ পানীত তিয়াই খাব পৰা অসমৰ ঐতিহ্য',
    englishSub: 'Zero fuel needed—soft & ready in 35 mins ambient soak.',
    img: '/products/magic_rice.jpg',
    bg: 'linear-gradient(135deg, #854D0E 0%, #A16207 60%, #D97706 100%)',
    cta: 'Explore Magic Rice →',
    cat: 'rice'
  },
  {
    tag: '🚜 TRIBAL GROWERS COLLECTIVE',
    assameseTitle: 'থলুৱা বজৰা আৰু খাঁটি হালধি',
    englishTitle: 'Native Millets & Spices',
    assameseSub: '২০% ৰেহাইৰ বাবে কুপন ব্যৱহাৰ কৰক: HAAMDOI20',
    englishSub: 'Direct from smallholder farms in Assam. Lab certified.',
    img: '/products/turmeric.jpg',
    bg: 'linear-gradient(135deg, #064E3B 0%, #047857 60%, #0D9488 100%)',
    cta: 'Explore All Harvest →',
    cat: 'all'
  }
];

let activeBannerIndex = 0;
let bannerInterval = null;

function renderHeroBanners() {
  const b = HERO_BANNERS[activeBannerIndex];
  return `
    <div class="hero-card hero-split-card" style="background: ${b.bg};" data-cat="${b.cat}">
      <div class="hero-text-side">
        <span class="hero-tag">${b.tag}</span>
        <div class="hero-assamese-title">${b.assameseTitle}</div>
        <h2 class="hero-heading">${b.englishTitle}</h2>
        <div class="hero-assamese-sub">${b.assameseSub}</div>
        <p class="hero-desc">${b.englishSub}</p>
        <button class="hero-cta-btn btn-banner-cta" data-cat="${b.cat}">
          <span>${b.cta}</span>
        </button>
      </div>

      <div class="hero-image-side">
        <div class="hero-img-wrap">
          <img src="${b.img}" alt="${b.englishTitle}" class="hero-product-img" />
          <span class="hero-pure-chip">100% PURE</span>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// RENDER VIEWS
// ==========================================================================

function renderApp() {
  let contentHtml = '';

  switch (state.currentTab) {
    case 'home':
      contentHtml = renderHomeView();
      break;
    case 'categories':
      contentHtml = renderCategoriesView();
      break;
    case 'origin':
      contentHtml = renderOriginView();
      break;
    case 'orders':
      contentHtml = renderOrdersView();
      break;
    case 'profile':
      contentHtml = renderProfileView();
      break;
  }

  // Floating Cart Bar (if items exist on home/categories tab)
  const cartTotals = getCartTotals();
  let floatingCartHtml = '';
  if (cartTotals.totalCount > 0 && (state.currentTab === 'home' || state.currentTab === 'categories')) {
    floatingCartHtml = `
      <div class="floating-cart-bar" id="btnFloatingCart">
        <div class="floating-cart-info">
          <span class="float-basket-icon">🧺</span>
          <div>
            <div class="float-count">${cartTotals.totalCount} items in basket</div>
            <div class="float-price">₹${cartTotals.grandTotal}</div>
          </div>
        </div>
        <div class="float-btn">
          <span>View Basket</span>
          <span>→</span>
        </div>
      </div>
    `;
  }

  // Main App Frame Injection
  appContainer.innerHTML = `
    ${renderAppHeader()}
    ${contentHtml}
    ${floatingCartHtml}
    ${renderBottomNav()}
  `;

  attachViewListeners();
}

// 1. App Header
function renderAppHeader() {
  return `
    <header class="app-header">
      <div class="brand-row">
        <div class="brand-emblem-wrap">
          <img src="/logo.png" alt="Haamdoi Organic Logo" class="app-brand-logo" />
          <div class="brand-naming">
            <span class="brand-script">হামদৈ</span>
            <span class="brand-english">Haamdoi Organic</span>
          </div>
        </div>

        <button class="location-chip" id="btnOpenLocation">
          <span class="loc-pin">📍</span>
          <span class="loc-text">${state.selectedLocation.name.split(',')[0]}</span>
          <span class="loc-arrow">▼</span>
        </button>
      </div>

      <div class="search-wrapper">
        <span class="search-icon-left">🔍</span>
        <input 
          type="text" 
          class="search-input" 
          id="searchInput" 
          placeholder="Search mustard oil, magic rice, millets..." 
          value="${state.searchQuery}"
        />
        ${state.searchQuery ? `<button class="clear-search-btn" id="btnClearSearch">&times;</button>` : ''}
      </div>
    </header>
  `;
}

// 2. Home View
function renderHomeView() {
  // Filter products by category and search
  const filteredProducts = PRODUCTS.filter(prod => {
    const matchCat = state.selectedCategory === 'all' || prod.category === state.selectedCategory;
    const matchSearch = !state.searchQuery || 
      prod.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      prod.shortName.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      prod.assameseName.includes(state.searchQuery);
    return matchCat && matchSearch;
  });

  return `
    <!-- Autoscrolling Hero Banner Carousel -->
    <section class="hero-banner-container">
      <div class="hero-carousel-wrap" id="heroCarouselWrap">
        ${renderHeroBanners()}
      </div>
      <div class="carousel-dots-row">
        <span class="carousel-dot ${activeBannerIndex === 0 ? 'active' : ''}" data-banner-idx="0"></span>
        <span class="carousel-dot ${activeBannerIndex === 1 ? 'active' : ''}" data-banner-idx="1"></span>
        <span class="carousel-dot ${activeBannerIndex === 2 ? 'active' : ''}" data-banner-idx="2"></span>
      </div>
    </section>

    <!-- Trust Badges Strip -->
    <div class="trust-strip">
      <div class="trust-pill"><span class="trust-pill-icon">🚜</span> Traditional Wooden Kolhu</div>
      <div class="trust-pill"><span class="trust-pill-icon">🌱</span> Zero Chemicals / Pesticides</div>
      <div class="trust-pill"><span class="trust-pill-icon">⚡</span> Free Delivery on ₹499+</div>
      <div class="trust-pill"><span class="trust-pill-icon">🧪</span> Lab Certified Purity</div>
    </div>

    <!-- Category Pills -->
    <div class="category-strip">
      ${CATEGORIES.map(cat => `
        <button class="cat-chip ${state.selectedCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
          <span>${cat.icon}</span>
          <span>${cat.name}</span>
        </button>
      `).join('')}
    </div>

    <!-- Catalog Section -->
    <div class="section-header">
      <h3 class="section-title">
        ${state.selectedCategory === 'all' ? 'All Farm Products' : CATEGORIES.find(c => c.id === state.selectedCategory)?.name}
      </h3>
      <span class="section-count">${filteredProducts.length} Available</span>
    </div>

    <div class="product-grid">
      ${filteredProducts.map(prod => `
        <div class="product-card" data-product-id="${prod.id}">
          <span class="card-top-tag" style="background: ${prod.badgeColor};">${prod.badge}</span>
          <div class="product-image-box">
            <img src="${prod.image}" alt="${prod.name}" class="product-img" loading="lazy" />
          </div>
          <span class="product-assamese">${prod.assameseName}</span>
          <h4 class="product-name">${prod.shortName}</h4>
          
          <div class="rating-row">
            <span class="star-icon">★</span>
            <span>${prod.rating}</span>
            <span>(${prod.reviewsCount})</span>
          </div>

          <div class="price-action-row">
            <div class="price-box">
              <span class="cur-price">₹${prod.price}</span>
              <span class="strike-price">₹${prod.originalPrice}</span>
            </div>
            <button class="add-btn btn-quick-add" data-id="${prod.id}" title="Quick Add">
              +
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// 3. Categories View
function renderCategoriesView() {
  return `
    <div style="padding: 16px;">
      <h2 style="font-family: var(--font-serif); font-size: 22px; color: var(--color-forest-900); margin-bottom: 6px;">Categories</h2>
      <p style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 20px;">Browse our chemical-free indigenous Assamese farm range</p>

      <div style="display: flex; flex-direction: column; gap: 12px;">
        ${CATEGORIES.filter(c => c.id !== 'all').map(cat => {
          const count = PRODUCTS.filter(p => p.category === cat.id).length;
          return `
            <div class="location-item cat-dir-card" data-cat="${cat.id}">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span style="font-size: 28px;">${cat.icon}</span>
                <div>
                  <div class="loc-item-title">${cat.name}</div>
                  <div class="loc-item-sub">${count} Organic Offerings Available</div>
                </div>
              </div>
              <span style="color: var(--color-forest-800); font-weight: 800;">View →</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// 4. Farm Origin & Traceability View
function renderOriginView() {
  return `
    <div style="padding: 16px;">
      <div style="background: #14351F; border-radius: var(--radius-lg); padding: 20px; color: #FFFFFF; margin-bottom: 20px;">
        <span style="font-size: 11px; font-weight: 800; color: #F59E0B; text-transform: uppercase;">Our Indigenous Story</span>
        <h2 style="font-family: var(--font-serif); font-size: 24px; margin: 6px 0 10px 0;">From Jorhat Fields Directly to Your Kitchen</h2>
        <p style="font-size: 13px; line-height: 1.5; opacity: 0.9;">
          Haamdoi Organic (হামদৈ) was founded in Jorhat, Assam with a singular mission: to protect indigenous Assamese farming wisdom, support local growers, and bring unadulterated cold-pressed oils, magic brown rice, and native millets directly to families.
        </p>
      </div>

      <h3 style="font-family: var(--font-serif); font-size: 18px; margin-bottom: 12px; color: var(--color-forest-900);">Why Traditional Ghani & Dhiki Matters</h3>
      
      <div class="farmer-card" style="margin-bottom: 12px;">
        <div class="farmer-tag">🪵 Traditional Wooden Kolhu (Ghani)</div>
        <p class="farmer-desc">
          Modern industrial refined oils are stripped of nutrients at 200°C with chemical solvents. Haamdoi Ghani Mustard Oil is pressed below 40°C in seasoned wooden churners, retaining 100% natural pungency and Vitamin E.
        </p>
      </div>

      <div class="farmer-card" style="margin-bottom: 12px;">
        <div class="farmer-tag">🌾 GI-Tagged Chokuwa Magic Rice</div>
        <p class="farmer-desc">
          Cultivated across the fertile alluvial banks of the Brahmaputra in Jorhat. This miraculous heritage rice turns soft when soaked in ambient water—no stove or fuel required.
        </p>
      </div>

      <div class="farmer-card">
        <div class="farmer-tag">📍 Jorhat Hub Location</div>
        <p class="farmer-desc">
          <strong>Haamdoi Organic Facility</strong><br>
          Boruah Cariali, Bye Lane 1, Jorhat, Assam - 785001<br>
          Direct Farm Line: +91 6913100301<br>
          Email: info@haamdoiorganic.com
        </p>
      </div>
    </div>
  `;
}

// 5. Orders Tracking View
function renderOrdersView() {
  return `
    <div style="padding: 16px;">
      <h2 style="font-family: var(--font-serif); font-size: 22px; color: var(--color-forest-900); margin-bottom: 4px;">My Farm Orders</h2>
      <p style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 16px;">Track your fresh indigenous farm deliveries</p>

      <div style="background: #FFFFFF; border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 16px; margin-bottom: 16px; box-shadow: var(--shadow-sm);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <div>
            <span style="font-size: 11px; font-weight: 800; color: #D97706;">ACTIVE DISPATCH</span>
            <h4 style="font-size: 15px; font-weight: 800; color: var(--color-forest-900);">Order #HMD-2026-9842</h4>
          </div>
          <span style="background: #ECFDF5; color: #065F46; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: var(--radius-pill);">In Transit</span>
        </div>

        <div style="font-size: 12.5px; color: var(--color-text-body); margin-bottom: 14px;">
          1x Ghani Mithatal Mustard Oil (500ml), 1x Chokuwa Magic Rice (1kg)
        </div>

        <!-- Order Stepper -->
        <div style="border-left: 2px solid var(--color-forest-800); padding-left: 14px; margin-left: 6px; display: flex; flex-direction: column; gap: 12px;">
          <div>
            <div style="font-weight: 800; font-size: 12.5px; color: var(--color-forest-900);">✓ Freshly Cold-Pressed & Packed</div>
            <div style="font-size: 11px; color: var(--color-text-muted);">Jorhat Farm Unit (Today, 8:30 AM)</div>
          </div>
          <div>
            <div style="font-weight: 800; font-size: 12.5px; color: var(--color-forest-800);">● Out for Delivery with Local Courier</div>
            <div style="font-size: 11px; color: var(--color-text-muted);">Assigned to Jorhat City Dispatch (ETA: 45 mins)</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 6. Profile View
function renderProfileView() {
  return `
    <div style="padding: 16px;">
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 24px;">
        <div style="width: 58px; height: 58px; border-radius: 50%; background: var(--color-forest-800); color: #FFF; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 800;">
          হ
        </div>
        <div>
          <h3 style="font-size: 17px; font-weight: 800; color: var(--color-forest-900);">Haamdoi Patron</h3>
          <p style="font-size: 13px; color: var(--color-text-muted);">patron@haamdoiorganic.com • +91 6913100301</p>
        </div>
      </div>

      <div style="background: #FFFFFF; border-radius: var(--radius-md); border: 1px solid var(--color-border); overflow: hidden; margin-bottom: 16px;">
        <div class="location-item" style="border: none; border-bottom: 1px solid var(--color-border); border-radius: 0;" id="btnSwitchLanguage">
          <div>
            <div class="loc-item-title">🌐 App Language / ভাষা</div>
            <div class="loc-item-sub">English • অসমীয়া • हिंदी</div>
          </div>
          <span style="font-weight: 700; color: var(--color-forest-800);">Change →</span>
        </div>

        <div class="location-item" style="border: none; border-bottom: 1px solid var(--color-border); border-radius: 0;" id="btnVendorReg">
          <div>
            <div class="loc-item-title">🤝 Partner Farmer / Vendor Registration</div>
            <div class="loc-item-sub">Join Haamdoi Organic Agricultural Collective</div>
          </div>
          <span style="font-weight: 700; color: var(--color-forest-800);">Apply →</span>
        </div>

        <div class="location-item" style="border: none; border-radius: 0;" id="btnWhatsAppDirect">
          <div>
            <div class="loc-item-title">💬 Direct WhatsApp Farm Support</div>
            <div class="loc-item-sub">+91 6913100301 (9 AM - 6 PM)</div>
          </div>
          <span style="font-weight: 700; color: #10B981;">Open →</span>
        </div>
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <p style="font-size: 12px; color: var(--color-text-muted);">
          Haamdoi Organic (হামদৈ) App v2.4.0<br>
          Jorhat, Boruah Cariali, Assam, India<br>
          Local • Natural • Organic
        </p>
      </div>
    </div>
  `;
}

// 7. Bottom Navigation Bar
function renderBottomNav() {
  const cartTotals = getCartTotals();
  return `
    <nav class="app-bottom-nav">
      <button class="nav-item ${state.currentTab === 'home' ? 'active' : ''}" data-tab="home">
        <span class="nav-icon">🌾</span>
        <span>Harvest</span>
      </button>

      <button class="nav-item ${state.currentTab === 'categories' ? 'active' : ''}" data-tab="categories">
        <span class="nav-icon">🗂️</span>
        <span>Categories</span>
      </button>

      <button class="nav-item ${state.currentTab === 'origin' ? 'active' : ''}" data-tab="origin">
        <span class="nav-icon">🌱</span>
        <span>Farm Story</span>
      </button>

      <button class="nav-item ${state.currentTab === 'orders' ? 'active' : ''}" data-tab="orders">
        <span class="nav-icon">📦</span>
        <span>Orders</span>
      </button>

      <button class="nav-item ${state.currentTab === 'profile' ? 'active' : ''}" data-tab="profile">
        <span class="nav-icon">👤</span>
        <span>Profile</span>
      </button>

      <button class="nav-item" id="btnNavCart">
        <span class="nav-icon">🧺</span>
        <span>Basket</span>
        ${cartTotals.totalCount > 0 ? `<span class="nav-badge">${cartTotals.totalCount}</span>` : ''}
      </button>
    </nav>
  `;
}

// ==========================================================================
// INTERACTIVE LISTENERS & MODAL HANDLERS
// ==========================================================================

function attachViewListeners() {
  // Navigation Tabs
  document.querySelectorAll('.nav-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.currentTab = e.currentTarget.dataset.tab;
      renderApp();
    });
  });

  // Basket trigger from bottom nav
  const btnNavCart = document.getElementById('btnNavCart');
  if (btnNavCart) {
    btnNavCart.addEventListener('click', () => openCartModal());
  }

  // Floating Cart Bar trigger
  const btnFloatingCart = document.getElementById('btnFloatingCart');
  if (btnFloatingCart) {
    btnFloatingCart.addEventListener('click', () => openCartModal());
  }

  // Location selector trigger
  const btnOpenLocation = document.getElementById('btnOpenLocation');
  if (btnOpenLocation) {
    btnOpenLocation.addEventListener('click', () => openLocationModal());
  }

  // Search Input
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderApp();
      // keep focus
      const newSearch = document.getElementById('searchInput');
      if (newSearch) {
        newSearch.focus();
        newSearch.setSelectionRange(state.searchQuery.length, state.searchQuery.length);
      }
    });
  }

  const btnClearSearch = document.getElementById('btnClearSearch');
  if (btnClearSearch) {
    btnClearSearch.addEventListener('click', () => {
      state.searchQuery = '';
      renderApp();
    });
  }

  // Category Filter Chips
  document.querySelectorAll('.cat-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      state.selectedCategory = e.currentTarget.dataset.cat;
      renderApp();
    });
  });

  // Category Directory Cards (on categories tab)
  document.querySelectorAll('.cat-dir-card').forEach(card => {
    card.addEventListener('click', (e) => {
      state.selectedCategory = e.currentTarget.dataset.cat;
      state.currentTab = 'home';
      renderApp();
    });
  });

  // Carousel Banner CTA buttons & Dots
  document.querySelectorAll('.btn-banner-cta').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.selectedCategory = e.currentTarget.dataset.cat;
      renderApp();
    });
  });

  document.querySelectorAll('.carousel-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      activeBannerIndex = parseInt(e.currentTarget.dataset.bannerIdx, 10);
      renderApp();
    });
  });

  // Ensure Auto-scrolling Carousel Timer
  if (!bannerInterval) {
    bannerInterval = setInterval(() => {
      if (state.currentTab === 'home') {
        activeBannerIndex = (activeBannerIndex + 1) % HERO_BANNERS.length;
        const wrap = document.getElementById('heroCarouselWrap');
        if (wrap) {
          wrap.innerHTML = renderHeroBanners();
          document.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
            dot.classList.toggle('active', idx === activeBannerIndex);
          });
          const newBtn = wrap.querySelector('.btn-banner-cta');
          if (newBtn) {
            newBtn.addEventListener('click', (ev) => {
              state.selectedCategory = ev.currentTarget.dataset.cat;
              renderApp();
            });
          }
        }
      }
    }, 3500);
  }

  // Hero CTA
  const btnHeroCta = document.getElementById('btnHeroCta');
  if (btnHeroCta) {
    btnHeroCta.addEventListener('click', () => {
      state.selectedCategory = 'all';
      renderApp();
      const grid = document.querySelector('.product-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Product Card Click (Open detail)
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-quick-add')) return; // Ignore add button click
      const prodId = card.dataset.productId;
      openProductDetail(prodId);
    });
  });

  // Quick Add Button
  document.querySelectorAll('.btn-quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prodId = btn.dataset.id;
      const product = PRODUCTS.find(p => p.id === prodId);
      if (product) {
        if (!state.cart[prodId]) {
          state.cart[prodId] = { quantity: 1, packSize: product.packSizes[0] };
        } else {
          state.cart[prodId].quantity += 1;
        }
        showToast(`Added ${product.shortName} to basket!`, '🧺');
        renderApp();
      }
    });
  });

  // Profile Action items
  const btnWhatsAppDirect = document.getElementById('btnWhatsAppDirect');
  if (btnWhatsAppDirect) {
    btnWhatsAppDirect.addEventListener('click', () => {
      showToast('Opening WhatsApp with Farm Support (+91 6913100301)...', '💬');
      window.open('https://wa.me/916913100301?text=Hello%20Haamdoi%20Organic,%20I%20want%20to%20inquire%20about%20your%20products', '_blank');
    });
  }

  const btnVendorReg = document.getElementById('btnVendorReg');
  if (btnVendorReg) {
    btnVendorReg.addEventListener('click', () => {
      showToast('Vendor registration for local Assam farmers opened!', '🌾');
    });
  }

  const btnSwitchLanguage = document.getElementById('btnSwitchLanguage');
  if (btnSwitchLanguage) {
    btnSwitchLanguage.addEventListener('click', () => {
      showToast('Language toggled to Assamese / ইংৰাজী & অসমীয়া সমৰ্থিত', '🌐');
    });
  }
}

// ==========================================================================
// PRODUCT DETAIL MODAL
// ==========================================================================

function openProductDetail(prodId) {
  const product = PRODUCTS.find(p => p.id === prodId);
  if (!product) return;

  state.selectedProduct = product;
  state.activeDetailPackSize = product.packSizes[0];
  state.activeDetailQty = 1;

  document.getElementById('modalProductBadge').textContent = product.badge;

  modalProductBody.innerHTML = `
    <div class="modal-product-img-box">
      <img src="${product.image}" alt="${product.name}" class="modal-product-img" />
    </div>

    <span class="product-assamese" style="font-size: 14px;">${product.assameseName}</span>
    <h2 class="modal-product-title">${product.name}</h2>
    
    <div class="rating-row" style="margin-bottom: 8px;">
      <span class="star-icon" style="font-size: 14px;">★</span>
      <span style="font-size: 13px; font-weight: 800;">${product.rating}</span>
      <span style="font-size: 12px;">(${product.reviewsCount} Verified Farm Reviews)</span>
    </div>

    <div class="modal-price-row">
      <span class="modal-cur-price">₹${product.price}</span>
      <span class="modal-strike-price">₹${product.originalPrice}</span>
      <span class="discount-pill">${product.discount}</span>
    </div>

    <!-- Farmer Traceability Story -->
    <div class="farmer-card">
      <div class="farmer-tag">🌾 Direct Farm Origin</div>
      <div style="font-weight: 800; font-size: 13px; color: var(--color-forest-900); margin-bottom: 2px;">
        ${product.origin}
      </div>
      <div style="font-size: 11.5px; color: var(--color-forest-800); margin-bottom: 6px;">
        Cultivated by: ${product.farmer}
      </div>
      <p class="farmer-desc">${product.description}</p>
    </div>

    <!-- Pack Size Selector -->
    <span class="size-selector-label">Select Pack Size</span>
    <div class="size-pill-row">
      ${product.packSizes.map(size => `
        <button class="size-pill ${state.activeDetailPackSize === size ? 'active' : ''}" data-size="${size}">
          ${size}
        </button>
      `).join('')}
    </div>

    <!-- Bottom Sticky CTA -->
    <div class="modal-cta-row">
      <div class="stepper-box">
        <button class="stepper-btn" id="btnDetailDec">-</button>
        <span class="stepper-value" id="detailQtyDisplay">${state.activeDetailQty}</span>
        <button class="stepper-btn" id="btnDetailInc">+</button>
      </div>

      <button class="btn-primary" id="btnDetailAddToCart">
        <span>🧺 Add to Basket • ₹${(product.price * state.activeDetailQty).toFixed(2)}</span>
      </button>
    </div>
  `;

  productModal.style.display = 'flex';

  // Modal Listeners
  document.querySelectorAll('.size-pill').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.size-pill').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      state.activeDetailPackSize = e.currentTarget.dataset.size;
    });
  });

  const btnDetailDec = document.getElementById('btnDetailDec');
  const btnDetailInc = document.getElementById('btnDetailInc');
  const detailQtyDisplay = document.getElementById('detailQtyDisplay');
  const btnDetailAddToCart = document.getElementById('btnDetailAddToCart');

  btnDetailDec.addEventListener('click', () => {
    if (state.activeDetailQty > 1) {
      state.activeDetailQty -= 1;
      detailQtyDisplay.textContent = state.activeDetailQty;
      btnDetailAddToCart.querySelector('span').textContent = 
        `🧺 Add to Basket • ₹${(product.price * state.activeDetailQty).toFixed(2)}`;
    }
  });

  btnDetailInc.addEventListener('click', () => {
    state.activeDetailQty += 1;
    detailQtyDisplay.textContent = state.activeDetailQty;
    btnDetailAddToCart.querySelector('span').textContent = 
      `🧺 Add to Basket • ₹${(product.price * state.activeDetailQty).toFixed(2)}`;
  });

  btnDetailAddToCart.addEventListener('click', () => {
    if (!state.cart[product.id]) {
      state.cart[product.id] = { quantity: state.activeDetailQty, packSize: state.activeDetailPackSize };
    } else {
      state.cart[product.id].quantity += state.activeDetailQty;
    }
    productModal.style.display = 'none';
    showToast(`Added ${state.activeDetailQty}x ${product.shortName} to basket!`, '🧺');
    renderApp();
  });
}

document.getElementById('btnCloseProduct').addEventListener('click', () => {
  productModal.style.display = 'none';
});

// ==========================================================================
// LOCATION MODAL
// ==========================================================================

function openLocationModal() {
  locationList.innerHTML = LOCATIONS.map(loc => `
    <div class="location-item ${state.selectedLocation.id === loc.id ? 'selected' : ''}" data-loc-id="${loc.id}">
      <div>
        <div class="loc-item-title">📍 ${loc.name}</div>
        <div class="loc-item-sub">${loc.address} (PIN: ${loc.pin})</div>
      </div>
      <span class="loc-item-eta">${loc.deliveryTime}</span>
    </div>
  `).join('');

  locationModal.style.display = 'flex';

  document.querySelectorAll('.location-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const locId = e.currentTarget.dataset.locId;
      const targetLoc = LOCATIONS.find(l => l.id === locId);
      if (targetLoc) {
        state.selectedLocation = targetLoc;
        locationModal.style.display = 'none';
        showToast(`Delivery location set to ${targetLoc.name}!`, '📍');
        renderApp();
      }
    });
  });
}

document.getElementById('btnCloseLocation').addEventListener('click', () => {
  locationModal.style.display = 'none';
});

// ==========================================================================
// BASKET / CART MODAL
// ==========================================================================

function openCartModal() {
  const items = getCartItems();
  const totals = getCartTotals();

  document.getElementById('cartSheetSub').textContent = 
    `${totals.totalCount} items delivering to ${state.selectedLocation.name.split(',')[0]}`;

  if (items.length === 0) {
    modalCartBody.innerHTML = `
      <div style="text-align: center; padding: 40px 20px;">
        <span style="font-size: 48px;">🧺</span>
        <h4 style="font-size: 18px; margin: 12px 0 6px 0; color: var(--color-forest-900);">Your Basket is Empty</h4>
        <p style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 20px;">Explore authentic cold-pressed oils & magic brown rice from Assam.</p>
        <button class="btn-primary" id="btnExploreFromCart">Start Exploring</button>
      </div>
    `;
    cartModal.style.display = 'flex';
    document.getElementById('btnExploreFromCart').addEventListener('click', () => {
      cartModal.style.display = 'none';
      state.currentTab = 'home';
      renderApp();
    });
    return;
  }

  modalCartBody.innerHTML = `
    <!-- Delivery Address Card -->
    <div style="display: flex; align-items: center; justify-content: space-between; background: #FAF8F4; border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 12px 14px; margin-bottom: 14px;">
      <div>
        <div style="font-size: 11px; font-weight: 800; color: var(--color-forest-800);">DELIVERING TO</div>
        <div style="font-size: 13px; font-weight: 700; color: var(--color-forest-900);">${state.selectedLocation.address}, ${state.selectedLocation.name}</div>
      </div>
      <button style="background: none; border: none; color: #D97706; font-weight: 800; font-size: 12px; cursor: pointer;" id="btnCartChangeLoc">Change</button>
    </div>

    <!-- Items List -->
    <div class="cart-items-list">
      ${items.map(item => `
        <div class="cart-item-row">
          <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-thumb" />
          <div class="cart-item-info">
            <h5 class="cart-item-title">${item.product.shortName}</h5>
            <div class="cart-item-weight">Pack: ${item.packSize}</div>
            <div class="cart-item-price">₹${item.product.price} each</div>
          </div>
          <div class="stepper-box">
            <button class="stepper-btn cart-dec" data-id="${item.product.id}">-</button>
            <span class="stepper-value">${item.quantity}</span>
            <button class="stepper-btn cart-inc" data-id="${item.product.id}">+</button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Coupon Box -->
    ${state.appliedCoupon ? `
      <div class="applied-tag">
        <div>
          <strong>🎟️ ${state.appliedCoupon} Applied</strong> (20% Off - Saved ₹${totals.discountAmount})
        </div>
        <button style="background: none; border: none; color: #E11D48; font-weight: 800; font-size: 12px; cursor: pointer;" id="btnRemoveCoupon">Remove</button>
      </div>
    ` : `
      <div class="coupon-box">
        <input type="text" class="coupon-input" id="couponInput" placeholder="Enter coupon (try HAAMDOI20)" value="HAAMDOI20" />
        <button class="btn-coupon" id="btnApplyCoupon">Apply</button>
      </div>
    `}

    <!-- Bill Breakdown -->
    <div class="bill-breakdown">
      <div class="bill-row">
        <span>Item Total (${totals.totalCount} items)</span>
        <span>₹${totals.subtotal}</span>
      </div>
      ${state.appliedCoupon ? `
        <div class="bill-row" style="color: #059669; font-weight: 700;">
          <span>Organic Harvest Discount (20%)</span>
          <span>- ₹${totals.discountAmount}</span>
        </div>
      ` : ''}
      <div class="bill-row">
        <span>Farm Delivery Charge</span>
        <span class="${totals.deliveryFee === 'FREE' ? 'free-tag' : ''}">${totals.deliveryFee}</span>
      </div>
      <div class="bill-row total-row">
        <span>To Pay</span>
        <span>₹${totals.grandTotal}</span>
      </div>
    </div>

    <!-- Payment Mode -->
    <div class="payment-selector">
      <div class="payment-chip ${state.selectedPaymentMode === 'upi' ? 'active' : ''}" data-mode="upi">
        <div>
          <div style="font-weight: 800; font-size: 13.5px; color: var(--color-forest-900);">Instant 1-Tap UPI (Recommended)</div>
          <div style="font-size: 11.5px; color: var(--color-text-muted);">Google Pay, PhonePe, Paytm, BHIM</div>
        </div>
        <div class="upi-logos">⚡ 🇮🇳</div>
      </div>

      <div class="payment-chip ${state.selectedPaymentMode === 'cod' ? 'active' : ''}" data-mode="cod">
        <div>
          <div style="font-weight: 800; font-size: 13.5px; color: var(--color-forest-900);">Cash on Delivery</div>
          <div style="font-size: 11.5px; color: var(--color-text-muted);">Pay cash when local farm driver arrives</div>
        </div>
        <span style="font-size: 18px;">💵</span>
      </div>
    </div>

    <!-- Final Pay CTA -->
    <button class="btn-primary full-width" id="btnProceedCheckout">
      <span>Proceed to Pay ₹${totals.grandTotal}</span>
      <span>→</span>
    </button>
  `;

  cartModal.style.display = 'flex';

  // Cart Listeners
  document.querySelectorAll('.cart-dec').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      if (state.cart[id].quantity > 1) {
        state.cart[id].quantity -= 1;
      } else {
        delete state.cart[id];
      }
      openCartModal();
      renderApp();
    });
  });

  document.querySelectorAll('.cart-inc').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      state.cart[id].quantity += 1;
      openCartModal();
      renderApp();
    });
  });

  const btnCartChangeLoc = document.getElementById('btnCartChangeLoc');
  if (btnCartChangeLoc) {
    btnCartChangeLoc.addEventListener('click', () => {
      cartModal.style.display = 'none';
      openLocationModal();
    });
  }

  const btnApplyCoupon = document.getElementById('btnApplyCoupon');
  if (btnApplyCoupon) {
    btnApplyCoupon.addEventListener('click', () => {
      const code = document.getElementById('couponInput').value.trim().toUpperCase();
      if (code === 'HAAMDOI20') {
        state.appliedCoupon = 'HAAMDOI20';
        showToast('Coupon HAAMDOI20 applied! 20% Saved.', '🎉');
        openCartModal();
        renderApp();
      } else {
        showToast('Invalid code. Please try HAAMDOI20', '⚠️');
      }
    });
  }

  const btnRemoveCoupon = document.getElementById('btnRemoveCoupon');
  if (btnRemoveCoupon) {
    btnRemoveCoupon.addEventListener('click', () => {
      state.appliedCoupon = null;
      showToast('Coupon removed', 'ℹ️');
      openCartModal();
      renderApp();
    });
  }

  // Payment mode toggle
  document.querySelectorAll('.payment-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      state.selectedPaymentMode = e.currentTarget.dataset.mode;
      openCartModal();
    });
  });

  // Proceed to Checkout
  const btnProceedCheckout = document.getElementById('btnProceedCheckout');
  if (btnProceedCheckout) {
    btnProceedCheckout.addEventListener('click', () => {
      cartModal.style.display = 'none';
      openUpiModal();
    });
  }
}

document.getElementById('btnCloseCart').addEventListener('click', () => {
  cartModal.style.display = 'none';
});

// ==========================================================================
// UPI PAYMENT PROCESSING SIMULATION
// ==========================================================================

function openUpiModal() {
  const totals = getCartTotals();

  upiModalContent.innerHTML = `
    <div style="text-align: center; padding: 20px 0;">
      <div style="font-size: 13px; color: var(--color-text-muted);">Paying to Verified Merchant</div>
      <div style="font-family: var(--font-serif); font-size: 20px; font-weight: 800; color: var(--color-forest-900);">
        Haamdoi Organic Assam
      </div>
      <div style="font-size: 11px; color: #059669; font-weight: 700; margin-bottom: 16px;">
        UPI ID: haamdoi@axisbank (Verified Merchant)
      </div>

      <div style="background: #FAF8F4; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); padding: 18px; margin-bottom: 20px;">
        <span style="font-size: 12px; color: var(--color-text-muted);">Total Amount Payable</span>
        <div style="font-size: 32px; font-weight: 800; color: var(--color-forest-900);">₹${totals.grandTotal}</div>
      </div>

      <p style="font-size: 13px; font-weight: 700; color: var(--color-text-body); margin-bottom: 12px;">Choose UPI Application:</p>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 24px;">
        <button class="upi-app-btn" id="btnGPay">
          <span style="font-size: 26px;">🟢</span>
          <span style="font-size: 11px; font-weight: 800;">Google Pay</span>
        </button>
        <button class="upi-app-btn" id="btnPhonePe">
          <span style="font-size: 26px;">🟣</span>
          <span style="font-size: 11px; font-weight: 800;">PhonePe</span>
        </button>
        <button class="upi-app-btn" id="btnPaytm">
          <span style="font-size: 26px;">🔵</span>
          <span style="font-size: 11px; font-weight: 800;">Paytm UPI</span>
        </button>
      </div>

      <button class="btn-primary full-width" id="btnSimulatePayment">
        <span>Simulate 1-Tap Payment Authorization</span>
      </button>
    </div>
  `;

  upiModal.style.display = 'flex';

  const triggerPaymentSuccess = (appName = 'UPI') => {
    upiModalContent.innerHTML = `
      <div style="text-align: center; padding: 40px 10px;">
        <div class="success-ring" style="width: 50px; height: 50px; border: 4px solid #1A472A; border-top-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 16px auto;"></div>
        <h4 style="font-size: 17px; font-weight: 800; color: var(--color-forest-900);">Processing via ${appName}...</h4>
        <p style="font-size: 12.5px; color: var(--color-text-muted); margin-top: 6px;">Securely communicating with bank server</p>
      </div>
    `;

    setTimeout(() => {
      upiModal.style.display = 'none';
      // Empty cart after successful order
      state.cart = {};
      renderApp();
      // Open Success Modal
      document.getElementById('successOrderNumber').textContent = `Order #HMD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      document.getElementById('successDeliveryTime').textContent = state.selectedLocation.deliveryTime;
      document.getElementById('successAddress').textContent = `${state.selectedLocation.address}, ${state.selectedLocation.name}`;
      successModal.style.display = 'flex';
      showToast('Payment Successful! Order Confirmed.', '✅');
    }, 1200);
  };

  document.getElementById('btnGPay').addEventListener('click', () => triggerPaymentSuccess('Google Pay'));
  document.getElementById('btnPhonePe').addEventListener('click', () => triggerPaymentSuccess('PhonePe'));
  document.getElementById('btnPaytm').addEventListener('click', () => triggerPaymentSuccess('Paytm'));
  document.getElementById('btnSimulatePayment').addEventListener('click', () => triggerPaymentSuccess('UPI Intent'));
}

document.getElementById('btnCloseUpi').addEventListener('click', () => {
  upiModal.style.display = 'none';
});

document.getElementById('btnContinueShopping').addEventListener('click', () => {
  successModal.style.display = 'none';
  state.currentTab = 'home';
  renderApp();
});

// ==========================================================================
// SIMULATOR CONTROLS (DESKTOP TOP BAR)
// ==========================================================================

btnIphone.addEventListener('click', () => {
  setActiveDevice('iphone');
});

btnPixel.addEventListener('click', () => {
  setActiveDevice('pixel');
});

btnFull.addEventListener('click', () => {
  setActiveDevice('full');
});

function setActiveDevice(mode) {
  state.deviceMode = mode;
  [btnIphone, btnPixel, btnFull].forEach(b => b.classList.remove('active'));

  deviceFrame.classList.remove('iphone-frame', 'pixel-frame', 'fullscreen-mode');

  if (mode === 'iphone') {
    btnIphone.classList.add('active');
    deviceFrame.classList.add('iphone-frame');
    deviceNotch.style.display = 'flex';
    deviceNotch.style.width = '110px';
  } else if (mode === 'pixel') {
    btnPixel.classList.add('active');
    deviceFrame.classList.add('pixel-frame');
    deviceNotch.style.display = 'flex';
    deviceNotch.style.width = '24px';
  } else if (mode === 'full') {
    btnFull.classList.add('active');
    deviceFrame.classList.add('fullscreen-mode');
    deviceNotch.style.display = 'none';
  }
}

btnApplyCouponHeader.addEventListener('click', () => {
  state.appliedCoupon = 'HAAMDOI20';
  showToast('Coupon HAAMDOI20 activated for your session!', '🎟️');
  renderApp();
});

btnCallSupport.addEventListener('click', () => {
  showToast('Connecting to Jorhat Farm Desk: +91 6913100301', '📞');
  window.open('tel:+916913100301');
});

// Add dynamic CSS for upi app buttons & animation
const extraStyle = document.createElement('style');
extraStyle.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .upi-app-btn {
    background: #FFFFFF;
    border: 1.5px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: 12px 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: transform 0.2s ease, border-color 0.2s ease;
  }
  .upi-app-btn:active {
    transform: scale(0.94);
    border-color: var(--color-forest-800);
  }
`;
document.head.appendChild(extraStyle);

// Initialize App
renderApp();
