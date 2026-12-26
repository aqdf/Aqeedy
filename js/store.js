/* Shared by both pages: formatting, safe DOM building, cart state, header. */
'use strict';

const $ = (selector, root = document) => root.querySelector(selector);

/* Builds elements with textContent (never innerHTML), so typed or stored text
   can't be run as code (protects against XSS). */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter(Boolean));
  return node;
}

const money = (n) => `${CONFIG.currency} ${n.toLocaleString('en-LK')}`;
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const productImage = (p, size) =>
  el('img', { src: /^https:\/\//.test(p.image) ? p.image : `assets/images/${p.image}`, alt: p.name, width: size, height: size, loading: 'lazy' });

/* ---------- Cart: stored as { productId: quantity } ---------- */
const Cart = (() => {
  const KEY = 'cart-v1';
  let items = load();

  /* Stored data can be old or edited, so keep only real products within stock. */
  function clean(raw) {
    const result = {};
    for (const p of PRODUCTS) {
      const qty = Math.min(Math.floor(Number(raw?.[p.id])), p.stock);
      if (qty > 0) result[p.id] = qty;
    }
    return result;
  }
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* private mode */ }
    document.dispatchEvent(new CustomEvent('cart:change'));
  }

  window.addEventListener('storage', (e) => { // another tab changed the cart
    if (e.key !== KEY) return;
    items = load();
    document.dispatchEvent(new CustomEvent('cart:change'));
  });

  return {
    qty: (id) => items[id] || 0,
    set(id, qty) {
      items = clean({ ...items, [id]: qty });
      save();
    },
    clear() { items = {}; save(); },
    lines: () => Object.entries(items).map(([id, qty]) => ({ product: findProduct(id), qty })),
    count: () => Object.values(items).reduce((sum, q) => sum + q, 0),
    totals() {
      const subtotal = this.lines().reduce((sum, l) => sum + l.product.price * l.qty, 0);
      const delivery = subtotal === 0 || subtotal >= CONFIG.freeDeliveryFrom ? 0 : CONFIG.deliveryFee;
      return { subtotal, delivery, total: subtotal + delivery };
    }
  };
})();

/* One cart row, used by the drawer and the checkout summary. */
function cartLine({ product, qty }) {
  const step = (change, label, symbol) => el('button', {
    type: 'button', class: 'qty-btn', 'aria-label': `${label} ${product.name}`,
    'data-focus': `${product.id}:${change}`,
    disabled: change > 0 && qty >= product.stock,
    onclick: () => Cart.set(product.id, qty + change), text: symbol
  });
  return el('li', { class: 'line' },
    productImage(product, 56),
    el('div', {},
      el('p', { class: 'line-name', text: product.name }),
      el('p', { class: 'muted', text: money(product.price * qty) })),
    el('div', { class: 'qty' },
      step(-1, 'Remove one', '−'), el('span', { text: String(qty) }), step(1, 'Add one', '+')));
}

/* Redraws a cart list without losing the keyboard user's place. */
function renderLines(list) {
  const key = list.contains(document.activeElement) ? document.activeElement.dataset.focus : null;
  list.replaceChildren(...Cart.lines().map(cartLine));
  if (!key) return;
  const same = list.querySelector(`[data-focus="${key}"]:not(:disabled)`);
  (same || list.querySelector('button:not(:disabled)') || list.closest('[tabindex]'))?.focus();
}

function renderTotals(dl) {
  const t = Cart.totals();
  const row = (label, value, cls) => el('div', { class: cls || '' },
    el('dt', { text: label }), el('dd', { text: value }));
  dl.replaceChildren(
    row('Subtotal', money(t.subtotal)),
    row('Delivery', t.delivery ? money(t.delivery) : 'Free'),
    row('Total', money(t.total), 'grand'));
}

/* ---------- Header: mobile menu and theme button ---------- */
(() => {
  const menuButton = $('#menu-toggle');
  const nav = $('#site-nav');
  if (menuButton && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    };
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
    });
  }

  const themeButton = $('#theme-toggle');
  if (themeButton) {
    const isDark = () => (document.documentElement.dataset.theme
      || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    const sync = () => themeButton.setAttribute('aria-pressed', String(isDark()));
    themeButton.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
      sync();
    });
    sync();
  }
})();
