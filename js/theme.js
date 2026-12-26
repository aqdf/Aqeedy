/* Loaded in <head> so a saved theme applies before the page is painted. */
'use strict';
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch (e) { /* storage blocked: follow the device setting */ }
