# PocketPrint Production Deployment Guide

## 1. Environment Variables

### Backend (`backend/.env` or Host Environment)
- `NODE_ENV=production`
- `PORT=5000`
- `MONGO_URI` — MongoDB Atlas connection string (`mongodb+srv://...`)
- `CORS_ORIGIN` — Exact deployed frontend origin(s), comma-separated (e.g. `https://pocketprint.example`)
- `JWT_SECRET` — Strong random secret (at least 32 characters; server fails fast in production if left at the development default)
- `JWT_EXPIRES_IN=7d`
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Live or Test Razorpay keys
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials for admin product image uploads

### Frontend (`frontend/.env` or Build Environment)
- `VITE_API_BASE_URL` — Public backend API base URL (e.g. `https://api.pocketprint.example/api`, or `/api` when served behind Nginx reverse proxy)
- `VITE_RAZORPAY_KEY_ID` — Matching Razorpay public key ID

---

## 2. Database Setup & Admin Bootstrap

1. Seed sample storefront data (optional, for staging/preview only — replace with verified PocketPrint inventory before launch):
   ```bash
   cd backend
   npm run seed
   ```
2. Create an administrator account using environment variables:
   ```bash
   cd backend
   ADMIN_NAME="Store Owner" ADMIN_EMAIL="owner@yourdomain.com" ADMIN_PASSWORD="StrongPassword123!" npm run create-admin
   ```

---

## 3. Running Tests & Production Builds

```bash
# Backend automated test suite (Node test runner)
cd backend
npm test

# Frontend TypeScript check & Vite production bundle
cd frontend
npm run lint
npm run build
```

---

## 4. Deployment Targets

- **Backend**: Deploy `backend/` to Render, Railway, Fly.io, or Docker using `backend/Dockerfile` (`npm start`).
- **Frontend**: Deploy `frontend/` to Vercel (auto-detects Vite + uses `frontend/vercel.json`) or Netlify (configure SPA rewrite `/* -> /index.html`), or build with `frontend/Dockerfile.nginx` + `frontend/nginx.conf`.
- **Pre-Launch Checklist**:
  1. Replace demo catalog items, prices, and shipping thresholds (`backend/src/services/pricingService.js`).
  2. Customize template copy on About, Contact, FAQ, Privacy Policy, Terms & Conditions, and Return Policy pages.
  3. Enable HTTPS (`secure: true` auth cookies activate automatically when `NODE_ENV=production`).

