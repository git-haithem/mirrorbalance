# mirrorbalance.com

Static website for Mirror Balance, hosted on GitHub Pages.

## Structure

- `index.html` home (English, main language)
- `it/index.html` home (Italian)
- `privacy/`, `it/privacy/` privacy policy EN / IT
- `404.html` page not found
- `style.css` all styles (Inter, navy #04113b, accent #8fa3bc)
- `main.js` mobile menu, scroll reveal, hero reconciliation animation
- `assets/` logo and favicon (SVG)
- `CNAME` custom domain mirrorbalance.com

## Before going live

1. The contact form posts to Formspree (form ID mpprzpbd). To change it, edit the form `action` in `index.html` and `it/index.html`.
2. Repository Settings > Pages: deploy from branch `main`, folder `/ (root)`.
3. At the domain registrar, point mirrorbalance.com to GitHub Pages:
   - A records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - CNAME record for `www`: `<your-github-username>.github.io`
4. Once the certificate is ready, tick "Enforce HTTPS" in Settings > Pages.
5. Google Search Console: add a Domain property for mirrorbalance.com, verify it with the TXT record on Aruba, then submit `https://mirrorbalance.com/sitemap.xml`.

## Editing text

Text lives directly in the HTML files. When you change the English home, apply the same change to `it/index.html`.
