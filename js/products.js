/* Your stock list (sample data). One object per product.
   id: unique, never reuse it.  stock: units available (0 = sold out).
   image: a file name inside assets/images/ */
'use strict';

const CATEGORIES = Object.freeze({
  phones: 'Phones',
  audio: 'Audio',
  power: 'Power & cables',
  protection: 'Cases & protection',
  wearables: 'Wearables'
});

const PRODUCTS = Object.freeze([
  { id: 'redmi-note-14', name: 'Xiaomi Redmi Note 14', category: 'phones', price: 89900, stock: 6, image: 'https://cdn.akakce.com/z/xiaomi/xiaomi-redmi-note-14-256-gb-siyah.jpg',
    summary: '6.67" AMOLED, up to 120 Hz, 8 GB RAM, 256 GB', specs: ['108 MP triple rear camera', '5500 mAh battery', '33 W turbo charging'] },
  { id: 'galaxy-a16-5g', name: 'Samsung Galaxy A16 5G', category: 'phones', price: 72500, stock: 12, image: 'https://www.proshop.nl/Images/1600x1200/3325456_926218bcc75e.jpg',
    summary: '6.7" Super AMOLED, 90 Hz, 128 GB', specs: ['5G connectivity', '50 MP main camera', '5000 mAh battery'] },
  { id: 'orbit-pro', name: 'Orbit Pro', category: 'phones', price: 159900, stock: 2, image: 'phone-slate.svg',
    summary: '6.7" OLED, 12 GB RAM, 512 GB', specs: ['Telephoto camera', 'Wireless charging', '1 year warranty'] },
  { id: 'orbit-mini', name: 'Orbit Mini', category: 'phones', price: 67900, stock: 0, image: 'phone-coral.svg',
    summary: '6.1" OLED, 8 GB RAM, 128 GB', specs: ['Compact body', '64 MP camera', '1 year warranty'] },
  { id: 'aero-buds', name: 'Aero Buds', category: 'audio', price: 8900, stock: 25, image: 'earbuds.svg',
    summary: 'Wireless earbuds with charging case', specs: ['24 hours with case', 'Bluetooth 5.3'] },
  { id: 'aero-max', name: 'Aero Max Headphones', category: 'audio', price: 18500, stock: 3, image: 'headphones.svg',
    summary: 'Over-ear, noise cancelling', specs: ['40 hour battery', 'USB-C charging'] },
  { id: 'volt-33', name: 'Volt 33W Charger', category: 'power', price: 3900, stock: 40, image: 'charger.svg',
    summary: 'Fast USB-C wall charger', specs: ['33 W output', 'Over-heat protection'] },
  { id: 'volt-bank', name: 'Volt Power Bank 20K', category: 'power', price: 9750, stock: 9, image: 'powerbank.svg',
    summary: '20,000 mAh, two outputs', specs: ['USB-C and USB-A', '22.5 W output'] },
  { id: 'volt-cable', name: 'Braided USB-C Cable', category: 'power', price: 1250, stock: 60, image: 'cable.svg',
    summary: '1.5 m nylon braided cable', specs: ['60 W charging', '480 Mbps data'] },
  { id: 'guard-case', name: 'Clear Armour Case', category: 'protection', price: 1800, stock: 30, image: 'case.svg',
    summary: 'Shock-absorbing clear case', specs: ['Raised camera lip', 'For Nova X5'] },
  { id: 'guard-glass', name: 'Tempered Glass (2 pack)', category: 'protection', price: 1500, stock: 2, image: 'glass.svg',
    summary: '9H screen protectors', specs: ['Alignment frame included', 'For Nova X5'] },
  { id: 'pulse-watch', name: 'Pulse Watch 2', category: 'wearables', price: 21900, stock: 7, image: 'watch.svg',
    summary: 'Fitness smartwatch', specs: ['Heart-rate sensor', '7 day battery', '6 month warranty'] }
]);
