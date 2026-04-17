/* ===== NOVA — main.js ===== */

// ─── CART ───────────────────────────────────────────────────────────────────
let cart = JSON.parse(localStorage.getItem('nova_cart') || '[]');

function saveCart() {
  localStorage.setItem('nova_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
}

function addToCart(name, price, img = '', category = '') {
  const existing = cart.find(i => i.name === name);
  if (existing) { existing.qty++; }
  else { cart.push({ name, price, img, category, qty: 1 }); }
  saveCart();
  showToast(`"${name}" added to cart`);
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  saveCart();
  renderCart();
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { cart = cart.filter(i => i.name !== name); }
  saveCart();
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items-container');
  if (!container) return;
  const subtotalEl = document.getElementById('summary-subtotal');
  const totalEl = document.getElementById('summary-total');
  const shippingEl = document.getElementById('summary-shipping');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" class="cart-empty-icon"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="products.html" class="btn-primary">Browse Collection</a>
      </div>`;
    if (subtotalEl) subtotalEl.textContent = '$0';
    if (totalEl) totalEl.textContent = '$15';
    if (shippingEl) shippingEl.textContent = '$15';
    return;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= 150 ? 0 : 15;
  const total = subtotal + shipping;

  container.innerHTML = cart.map(item => `
    <div class="cart-row">
      <div class="cart-row-img">
        <img src="${item.img || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200'}" alt="${item.name}">
      </div>
      <div>
        <div class="cart-row-name">${item.name}</div>
        <div class="cart-row-cat">${item.category}</div>
      </div>
      <div class="cart-row-price">$${item.price}</div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty('${item.name}', -1)">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
      </div>
      <div class="cart-row-total">$${(item.price * item.qty).toFixed(0)}</div>
      <button class="cart-row-remove" onclick="removeFromCart('${item.name}')" aria-label="Remove">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  `).join('');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(0)}`;
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'Free' : `$${shipping}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(0)}`;
}

function handleCheckout() {
  if (cart.length === 0) { showToast('Your cart is empty!'); return; }
  showToast('Redirecting to checkout...');
  setTimeout(() => { cart = []; saveCart(); renderCart(); }, 1800);
}

function handleSubscribe(e) {
  e.preventDefault();
  showToast('Welcome to NOVA — you\'re on the list!');
  e.target.reset();
}

function handleLogin(e) {
  e.preventDefault();
  showToast('Signed in successfully!');
  setTimeout(() => { window.location.href = 'index.html'; }, 1200);
}

function handleSignup(e) {
  e.preventDefault();
  showToast('Account created — welcome to NOVA!');
  setTimeout(() => { window.location.href = 'index.html'; }, 1200);
}

function handleContact(e) {
  e.preventDefault();
  showToast('Message sent — we\'ll reply within 24 hours.');
  e.target.reset();
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove('show'), 3200);
}

// ─── HEADER SCROLL ──────────────────────────────────────────────────────────
function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ─── MOBILE NAV ─────────────────────────────────────────────────────────────
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    nav.classList.toggle('open');
  });
}

// ─── REVEAL ON SCROLL ───────────────────────────────────────────────────────
function initReveal() {
  const targets = document.querySelectorAll('.product-card, .stat-item, .value-full-card, .blog-card, .team-card');
  if (!targets.length) return;
  const delays = [0, 80, 160, 240, 320, 400];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => entry.target.classList.add('visible'), parseInt(delay));
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  targets.forEach((el, i) => {
    if (!el.dataset.delay) el.dataset.delay = (i % 4) * 80;
    io.observe(el);
  });
}

// ─── PRODUCT FILTER ─────────────────────────────────────────────────────────
function initFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.product-card[data-category]');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? '' : 'none';
      });
    });
  });
}

// ─── GENDER TABS ────────────────────────────────────────────────────────────
function initGenderTabs() {
  const tabs = document.querySelectorAll('.gender-tab');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const gender = tab.dataset.gender;
      document.querySelectorAll('[data-gender-section]').forEach(sec => {
        sec.style.display = (gender === 'all' || sec.dataset.genderSection === gender) ? '' : 'none';
      });
    });
  });
}

// ─── INIT ────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  initHeader();
  initMobileNav();
  initReveal();
  initFilters();
  initGenderTabs();
  renderCart();
});
