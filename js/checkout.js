/* Checkout page: validates details and builds the order message. */
'use strict';

(() => {
  const form = $('#order-form');

  const rules = {
    name: (v) => v.length >= 2 ? '' : 'Enter your name.',
    phone: (v) => /^(\+94|0)\d{9}$/.test(v.replace(/[\s-]/g, ''))
      ? '' : 'Enter a Sri Lankan number, like 07X XXX XXXX.',
    address: (v) => v.length >= 10 ? '' : 'Enter your full delivery address.'
  };

  function check(name) {
    const input = form.elements[name];
    const message = rules[name](input.value.trim());
    input.setAttribute('aria-invalid', String(Boolean(message)));
    $(`#${name}-error`).textContent = message;
    return !message;
  }

  function render() {
    const empty = Cart.count() === 0;
    const hadFocus = $('#checkout-layout').contains(document.activeElement);
    $('#empty-state').hidden = !empty;
    $('#checkout-layout').hidden = empty;
    renderLines($('#summary-lines'));
    renderTotals($('#summary-totals'));
    $('#confirmation').hidden = true; // cart changed: old message is out of date
    if (empty && hadFocus) $('#empty-state').focus();
  }

  function orderMessage() {
    const data = new FormData(form);
    const value = (key) => String(data.get(key) || '').trim();
    const t = Cart.totals();
    return [
      `New order: ${CONFIG.shopName}`,
      '',
      ...Cart.lines().map((l) => `${l.qty} x ${l.product.name} = ${money(l.product.price * l.qty)}`),
      '',
      `Delivery: ${t.delivery ? money(t.delivery) : 'Free'}`,
      `Total: ${money(t.total)}`,
      '',
      `Name: ${value('name')}`,
      `Phone: ${value('phone')}`,
      `Address: ${value('address')}`,
      `Payment: ${value('payment')}`,
      value('note') && `Note: ${value('note')}`
    ].filter((line) => line !== '').join('\n');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const invalid = Object.keys(rules).filter((name) => !check(name));
    if (invalid.length) { form.elements[invalid[0]].focus(); return; }

    const message = orderMessage();
    $('#order-text').value = message;
    const link = $('#whatsapp-link');
    link.hidden = !CONFIG.whatsappNumber;
    $('#demo-note').hidden = Boolean(CONFIG.whatsappNumber);
    if (CONFIG.whatsappNumber) {
      link.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    }
    $('#confirmation').hidden = false;
    $('#confirmation').focus();
  });

  form.addEventListener('input', (e) => {
    $('#confirmation').hidden = true;
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name);
  });

  $('#copy-order').addEventListener('click', async () => {
    const box = $('#order-text');
    try {
      await navigator.clipboard.writeText(box.value);
      $('#copy-status').textContent = 'Copied.';
    } catch (e) {
      box.select();
      $('#copy-status').textContent = 'Text selected. Use your copy command.';
    }
  });

  $('#clear-cart').addEventListener('click', () => {
    Cart.clear();
    form.reset();
    $('#empty-state').focus();
  });

  document.addEventListener('cart:change', render);
  render();
})();
