# Sree Sathya Sai Silks — Online Store

React (Vite) storefront + Express server, deployed as a Node.js app on Hostinger (sreesathyasaisilks.com).

- `npm run build` → `dist/` (site) and `dist-server/server.js` (server); `npm start` runs it.
- Payments: Razorpay Payment Links. Keys come from environment variables (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) set in hPanel — never commit them.
- Catalog, bulk-upload links and uploaded images are stored in `DATA_DIR` (outside the app folder) so redeploys keep them.
- Admin: `/admin` (Firebase Auth, admin email in `ADMIN_EMAILS`). Bulk upload links: `/bulk-upload/<token>`.
