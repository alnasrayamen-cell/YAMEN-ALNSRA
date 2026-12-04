# YAMENNASRA Store — 7 files

A responsive fashion storefront and a separate admin dashboard.

## Included files
1. `index.html` — storefront and sign-in / registration
2. `style.css` — storefront design and responsive layout
3. `app.js` — account demo, products, search, favorites, cart and preferences
4. `admin.html` — admin dashboard
5. `admin.css` — admin dashboard styling
6. `admin.js` — product, category, order, customer and store management
7. `README.md` — setup guide and limitations

## Deploy to GitHub Pages
Upload all seven files to the root of your repository's `main` branch. Open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then Save. Wait for the Pages workflow to complete successfully. The storefront is `index.html`; the admin dashboard is `admin.html`.

## Demo admin login
Username: `storeadmin`  
Password: `ChangeThis-2026!`

Change the demo credentials in `admin.js` before sharing this demo. The admin gate is client-side only and is not secure.

## Important
This is a front-end demo. Accounts, products, orders and settings are stored in the current browser's `localStorage`, so they are not shared across customers or devices. The demo stores passwords in browser storage and must not be used to collect real customer credentials or sensitive information. A real store needs a backend database, server-side authentication with hashed passwords, role-based admin permissions, secure APIs and a payment provider. The checkout records a local demo order; it does not process payments or arrange shipping.

Product photos load from Unsplash and require an internet connection. Arabic preference switches the page direction to RTL; some marketing copy remains English in this starter.
