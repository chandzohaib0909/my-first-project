# AURELIA — Maison de Parfum (MERN)

A full-stack luxury perfume store built from the original `parfume.html` wireframe.

| Layer | Tech |
|-------|------|
| Database | MongoDB + Mongoose |
| API | Node.js, Express 4, JWT (httpOnly cookie), Zod validation, Helmet, rate limiting |
| Storefront | React 18, React Router 6, Tailwind CSS 3, Vite 5 |
| Payments | Stripe Checkout (optional) + Pay on Delivery |

## Features

**Storefront** — home, collections with live filters (category, family, price, stock, search, sort, pagination), product pages (size variants, note pyramid, longevity/sillage, reviews with verified-purchase badge, related items), slide-over bag, search overlay with live suggestions, wishlist (guest + synced to account), checkout with coupons / gift wrap / free-shipping progress, order tracking, account (profile, address, password, orders), FAQ, About, Contact, Shipping/Privacy/Terms pages, 404.

**Admin** (`/admin`, admin role only) — revenue chart & KPIs, low-stock alerts, product CRUD (sizes, stock, notes, featured), order management (status, tracking, auto-restock on cancel), coupons, contact inbox, customer list & role management.

**Security** — bcrypt (12 rounds), httpOnly + SameSite cookies, NoSQL-injection sanitising, Zod input validation, server-side price/stock/coupon calculation (client prices are never trusted), atomic stock reservation with rollback, Helmet CSP, rate limits on auth/forms/API, role guards.

## Run locally

Requires **Node 18.17+** and a MongoDB (local or free [Atlas](https://www.mongodb.com/atlas) cluster).

```powershell
npm run install:all          # root + server + client dependencies
copy server\.env.example server\.env
# edit server\.env → set MONGO_URI and JWT_SECRET
npm run seed                 # demo catalogue, coupons, admin & customer accounts
npm run dev                  # API :5000 + site :5173
```

Open http://localhost:5173

| Account | Login |
|---------|-------|
| Admin | `admin@aurelia.com` / `Admin@12345` (change in `server/.env`) |
| Customer | `customer@aurelia.com` / `Customer@123` |
| Coupons | `WELCOME10` (10%), `AURELIA20` ($20 off $200+) |

## Deploy

The simplest, most reliable setup is **one service**: Express serves the built React app, so there are no CORS or cross-site cookie problems.

### Render (free tier)
1. Create a MongoDB Atlas cluster → copy the connection string (allow `0.0.0.0/0` in Network Access).
2. Push this folder to GitHub.
3. Render → **New → Blueprint** → pick the repo (uses `render.yaml`). Set `MONGO_URI` and `CLIENT_URL` (your Render URL, `https://…`).
4. After first deploy, run the seed once from the Render shell: `npm run seed` — then **change the admin password**.

### Railway / Fly / any VPS
Build command `npm run build`, start command `npm start`, set the env vars from `server/.env.example`.

### Docker
```powershell
docker compose up --build
docker compose exec app node src/seed/seed.js
```
Site at http://localhost:5000.

### Stripe (optional)
Set `STRIPE_SECRET_KEY` and add a webhook to `https://your-domain/api/payments/webhook` for the `checkout.session.completed` event (`STRIPE_WEBHOOK_SECRET`). Without Stripe the checkout offers Pay on Delivery only. The order page also re-verifies payment with Stripe on return, so it works even before the webhook is configured.

## Project structure

```
server/src
  config/        env + database
  models/        User, Product, Review, Order, Coupon/Message/Subscriber
  controllers/   auth, products(+reviews), orders, wishlist, misc(coupons, contact, admin stats)
  middleware/    auth guards, validation, sanitising, error handler
  services/      pricing (shipping/tax/coupons), stripe
  routes/        /api/* router
  seed/          demo data + seeder
client/src
  api/ context/ hooks/ components/ pages/ pages/admin/
```

## Before going live — checklist
- [ ] Strong, unique `JWT_SECRET`; change the seeded admin password
- [ ] Replace the placeholder legal copy in `client/src/pages/Legal.jsx` with lawyer-reviewed text
- [ ] Add real product photos (Admin → Products → Image URLs); otherwise generated bottle art is shown
- [ ] Set `TAX_RATE`, `FLAT_SHIPPING`, `FREE_SHIPPING_THRESHOLD` for your market
- [ ] Add transactional email (order confirmation) — hook into `createOrder` in `server/src/controllers/orders.js`
- [ ] Point a custom domain at the service and set `CLIENT_URL` to it
