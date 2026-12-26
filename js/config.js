/* Shop settings. Edit these values. Everything here is PUBLIC to visitors,
   so never add passwords, API keys or payment secrets. */
'use strict';

const CONFIG = Object.freeze({
  shopName: 'Aqeedz',
  // International format, digits only, e.g. '94757661833'.
  // Left empty = demo mode: customers can copy the order text instead.
  whatsappNumber: '+94759661833',
  currency: 'LKR',
  deliveryFee: 450,
  freeDeliveryFrom: 25000,
  lowStockAt: 3
});
