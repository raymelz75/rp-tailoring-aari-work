# RP Tailoring and Aari Work — demo website

A static demo of an online shop. There is no backend, no database and no payment.

- **Bag and wishlist** are saved in the visitor's browser (localStorage).
- **Orders and enquiries** finish on WhatsApp (+91 91591 99806).

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: hero slider, 4 services, categories, products, enquiry form |
| `shop.html` | All 15 products with filters, sort and search (`?cat=aari`, `?q=lehenga`) |
| `product.html?id=…` | Product page: gallery and zoom, options, add to bag, buy now |
| `cart.html`, `checkout.html`, `wishlist.html` | Bag, checkout (order goes to WhatsApp), saved items |
| `tailoring-classes.html`, `boutique.html`, `aari-work.html`, `saree-hub.html` | The 4 service pages |
| `contact.html`, `404.html` | Contact page with service dropdown and map; not-found page |

## Editing
- **Products** (names, prices, sizes, text): `assets/js/products.js`. Product photos are in `assets/img/products/<id>.webp`.
- **Styles**: `assets/css/style.css`. **Shop behaviour**: `assets/js/main.js`.
- **Page content**: edit `_build/pages/*.html`.
- **Shared header and footer**: edit `_build/partials/*.html`.
- **Phone, address, town and hours**: set them in `_build/build.js`.

After editing anything in `_build/`, rebuild the root `.html` files:

```
node _build/build.js
```

## Hosting on GitHub Pages
Push this folder to a repository, then turn on **Settings → Pages → Deploy from branch (main, root)**.

All links are relative, so the site works at `https://<user>.github.io/<repo>/`. Folders starting with `_` (such as `_build`) are not published.

Photo sources are listed in `_build/image-credits.txt`. All photos are from Unsplash or Pexels; both licences are free and need no attribution.
