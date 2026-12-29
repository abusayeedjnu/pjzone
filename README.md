# Premium Zone

A responsive static storefront for clothing, jerseys and gadgets.

## Files

- `index.html` - page structure and content
- `styles.css` - complete responsive design
- `script.js` - products, filtering, wishlist, cart and WhatsApp checkout
- `admin-login.html`, `admin-login.css`, `admin-login.js` - redesigned admin sign-in screen
- `admin.html`, `admin.css`, `admin.js` - local admin portal for product publishing and order tracking
- `assets/premium-zone-banner.jpg` - the Premium Zone hero campaign artwork

## Run locally

From this directory:

```powershell
python -m http.server 4173
```

Open `http://127.0.0.1:4173`.

## Store settings

Before accepting WhatsApp orders, set `STORE.whatsappNumber` in `script.js` to the store number with country code, for example `8801712345678`. Do not include `+`, spaces or dashes.

## Admin portal

Open `/admin-login.html` locally or use the Admin portal link in the website footer. `/admin` and `/admin.html` redirect to the login page.

- Dashboard shows sales, order and product summaries
- Add, edit, publish or remove products
- Upload local product artwork or use an image URL
- Track WhatsApp checkout orders received in the current browser

The current static build stores admin products and demo orders in `localStorage`. It is suitable for a single-device demo, but not as an authenticated production backend. Production publishing and secure admin authentication require a server/database.
