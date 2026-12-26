/* Catalogue page: search, filter, sort, product details and cart drawer. */
'use strict';

(() => {
  const grid = $('#product-grid');
  const form = $('#filters');
  const { q, category, sort, available } = form.elements;
  const productDialog = $('#product-dialog');
  const cartDialog = $('#cart-dialog');
  let toastTimer;

  for (const [value, label] of Object.entries(CATEGORIES)) category.add(new Option(label, value));

  function stockBadge(p) {
    if (p.stock === 0) return el('p', { class: 'badge out', text: 'Sold out' });
    if (p.stock <= CONFIG.lowStockAt) return el('p', { class: 'badge low', text: `Only ${p.stock} left` });
    return el('p', { class: 'badge in', text: 'In stock' });
  }

  function addButton(p) {
    const full = Cart.qty(p.id) >= p.stock;
    const label = p.stock === 0 ? 'Sold out' : full ? 'All in cart' : 'Add to cart';
    return el('button', {
      type: 'button', class: 'btn', 'data-add': p.id, disabled: full,
      'aria-label': `${label}: ${p.name}`, text: label
    });
  }

  function card(p) {
    return el('li', { class: 'card' },
      el('div', { class: 'card-media' }, productImage(p, 240)),
      stockBadge(p),
      el('h3', { text: p.name }),
      el('p', { class: 'muted', text: p.summary }),
      el('p', { class: 'price', text: money(p.price) }),
      el('div', { class: 'card-actions' },
        el('button', { type: 'button', class: 'btn ghost', 'data-view': p.id,
          'aria-label': `Details: ${p.name}`, text: 'Details' }),
        addButton(p)));
  }

  const sorters = {
    featured: () => 0,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name)
  };

  function render() {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = PRODUCTS.filter((p) => {
      const text = `${p.name} ${p.summary} ${CATEGORIES[p.category]}`.toLowerCase();
      return words.every((w) => text.includes(w))
        && (!category.value || p.category === category.value)
        && (!available.checked || p.stock > 0);
    }).sort(sorters[sort.value]);

    grid.replaceChildren(...list.map(card));
    $('#result-count').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;
    $('#no-results').hidden = list.length > 0;
  }

  /* Keep filters in the address bar so a filtered view can be shared. */
  function syncUrl() {
    const params = new URLSearchParams();
    if (q.value.trim()) params.set('q', q.value.trim());
    if (category.value) params.set('category', category.value);
    const query = params.toString();
    history.replaceState(null, '', (query ? `?${query}` : location.pathname) + location.hash);
  }

  function applyFilters() { render(); syncUrl(); }

  function toast(message) {
    const box = $('#toast');
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 2500);
  }

  function openDetails(p) {
    $('#dialog-body').replaceChildren(
      el('div', { class: 'card-media' }, productImage(p, 240)),
      el('h2', { id: 'dialog-title', text: p.name }),
      stockBadge(p),
      el('p', { text: p.summary }),
      el('ul', { class: 'specs' }, ...p.specs.map((s) => el('li', { text: s }))),
      el('p', { class: 'price', text: money(p.price) }),
      addButton(p));
    productDialog.showModal();
  }

  function renderCart() {
    const count = Cart.count();
    $('#cart-count').textContent = count;
    $('#cart-button').setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);
    renderLines($('#cart-lines'));
    renderTotals($('#cart-totals'));
    $('#cart-empty').hidden = count > 0;
    $('#cart-footer').hidden = count === 0;
  }

  /* Refresh button states in place, so keyboard focus is not lost. */
  function refreshAddButtons() {
    document.querySelectorAll('[data-add]').forEach((button) => {
      const fresh = addButton(findProduct(button.dataset.add));
      button.textContent = fresh.textContent;
      button.disabled = fresh.disabled;
      button.setAttribute('aria-label', fresh.getAttribute('aria-label'));
    });
  }

  /* Event delegation: one listener handles every product button. */
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    const view = e.target.closest('[data-view]');
    const link = e.target.closest('[data-category]');
    if (add) {
      const p = findProduct(add.dataset.add);
      Cart.set(p.id, Cart.qty(p.id) + 1);
      if (productDialog.open) productDialog.close(); // so the message is visible
      if (add.disabled) add.previousElementSibling?.focus(); // keep keyboard focus
      toast(`${p.name} added to cart`);
    } else if (view) {
      openDetails(findProduct(view.dataset.view));
    } else if (link) {
      category.value = link.dataset.category;
      q.value = '';
      applyFilters();
    }
    if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  });

  for (const dialog of [productDialog, cartDialog]) { // click on the backdrop closes
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }

  $('#cart-button').addEventListener('click', () => cartDialog.showModal());
  form.addEventListener('input', applyFilters);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(applyFilters)); // after values reset
  document.addEventListener('cart:change', () => { renderCart(); refreshAddButtons(); });

  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  if (Object.hasOwn(CATEGORIES, params.get('category') || '')) category.value = params.get('category');
  render();
  renderCart();
})();
