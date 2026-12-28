# Premium Zone

A responsive static storefront for clothing, jerseys and gadgets.

## Files

- `index.html` - page structure and content
- `styles.css` - complete responsive design
- `script.js` - products, filtering, wishlist, cart and WhatsApp checkout
- `assets/premium-zone-banner.jpg` - the Premium Zone hero campaign artwork

## Run locally

From this directory:

```powershell
python -m http.server 4173
```

Open `http://127.0.0.1:4173`.

## Store settings

Before accepting WhatsApp orders, set `STORE.whatsappNumber` in `script.js` to the store number with country code, for example `8801712345678`. Do not include `+`, spaces or dashes.
