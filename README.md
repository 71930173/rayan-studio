# RAYAN STUDIO

A bilingual (English / Arabic) premium storefront for home, kitchen, decor and lifestyle pieces.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Current storefront foundation
- Responsive premium editorial layout
- English and Arabic language switch with RTL layout
- Product category filters and search
- Demo product catalogue with sale pricing
- Favorites and interactive shopping bag
- Newsletter interaction and mobile navigation

## Important
The current catalogue is sample data stored in `src/App.jsx`. The shopping bag is a front-end demo. Checkout, payment processing, and persistent order handling are not enabled.

## Next development phase
Connect Supabase for persistent products, image storage, secure admin authentication, stock management, discounts, and order management. Then deploy the storefront with Vercel.

## Deployment
GitHub Actions builds the Vite production bundle from `dist` and publishes it to GitHub Pages.
