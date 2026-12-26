# Pocketline: online phone and accessories shop

HTML, CSS and vanilla JavaScript. No build step, no libraries. "Pocketline" and all products are sample data.

## Run it
Double-click `index.html`, or for a local server run `python -m http.server` in this folder and open http://localhost:8000.

## Make it yours
1. `js/config.js`: WhatsApp number (digits only, e.g. `947XXXXXXXX`), delivery fee, free-delivery limit.
2. `js/products.js`: your products, prices and stock. Put pictures in `assets/images/` (square, ideally WebP under 100 KB).
3. Shop name: search all files for `Pocketline` (it is also in the HTML titles).
4. In `index.html` and `checkout.html`: replace the contact placeholder text and add a returns and privacy note. Check the FAQ and payment options match what you offer.

## Folder structure
    index.html, checkout.html, 404.html
    css/styles.css       numbered sections
    js/config.js         settings
    js/products.js       stock data
    js/theme.js          applies saved theme early
    js/store.js          shared: cart, prices, header
    js/shop.js           catalogue page
    js/checkout.js       order form
    assets/images/       SVG illustrations
    .nojekyll            tells GitHub Pages to publish files as they are

## How it was built, step by step

### 1. HTML structure
Each page uses `header`, `nav`, `main`, `section` and `footer`, one `h1`, and a "Skip to content" link. Every field has a `label`. Product details and the cart use the native `<dialog>`, which handles the Esc key and keeps keyboard focus inside.

### 2. CSS
Colours and spacing are variables at the top (`--primary`, `--s2`), so one edit changes the whole site. Dark mode only swaps those variables. The layout is mobile-first; `repeat(auto-fill, minmax(...))` fits as many product columns as the screen allows, and one breakpoint at 800px handles the header and two-column areas.

### 3. Stock data and catalogue (`shop.js`)
`render()` filters `PRODUCTS` by search words, category and availability, sorts the result and builds the cards. Call it again whenever a filter changes. `syncUrl()` puts the search and category in the address bar so the view can be shared.

One click listener on `document` handles all product buttons by reading `data-add` or `data-view` (event delegation), so new cards need no new listeners.

### 4. Cart (`store.js`)
The cart is saved as `{ productId: quantity }` in `localStorage`. Prices are never stored; they are read from `products.js`. `clean()` removes unknown products and caps quantities at stock. After each change the cart fires a `cart:change` event and the page redraws itself.

`el()` creates elements with `textContent`, so text is never treated as HTML.

### 5. Order (`checkout.js`)
`rules` holds one validation check per field. `orderMessage()` builds plain text, and `encodeURIComponent` makes it safe to put in a WhatsApp link. The customer sends it themselves.

## Deploy to GitHub Pages
1. Create a repository on GitHub.
2. Upload the **contents** of this folder, so `index.html` is at the top level. Include `.nojekyll` (it may be hidden on your computer).
3. Settings > Pages > Source: "Deploy from a branch", choose `main` and `/ (root)`, Save.
4. Open the address GitHub shows, then test one order on a real phone.

After you know the address, add `<link rel="canonical" href="YOUR_ADDRESS">` and `og:url` to `index.html`.

## Review

### Checked (automated, Chromium only)
- Widths 320, 390, 768 and 1280px: no horizontal scrolling
- Search, reset, category filter, stock limit, cart, form errors, order text
- Edited cart storage and an odd URL parameter are handled
- axe-core accessibility scan, light and dark, 5 page states each: no violations
- No console errors; WhatsApp link is built correctly with a test number

### Not checked
Safari, Firefox, real phones, screen readers, a Lighthouse speed score, sending a real WhatsApp message, and the live GitHub Pages deployment.

### Security
- No keys or secrets. Everything in the repository is public.
- Content Security Policy blocks outside scripts on the shop pages (`404.html` has one small inline script and no policy).
- A visitor can alter prices or the message in their own browser. **Always check price and stock before accepting an order.**
- Customer details go into the WhatsApp message. The site itself saves only the cart and theme.

### Limitations
- Stock is manual: edit `products.js` after sales. Two customers can order the last item.
- No online payment, accounts or order history. These need a backend or a hosted service, with secret keys kept on the server.
- Product pictures and cards are created by JavaScript, so individual products have no page of their own for search engines.
