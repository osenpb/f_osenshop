# OsenShop

**An online tech store that takes a shopper from browsing to a paid order, and gives the store owner one place to run it.**

Headphones, phones, keyboards and more, with card payments through Mercado Pago, prices in Peruvian soles and an interface in Spanish or English.

[![OsenShop demo: browsing, checkout and admin panel](docs/preview/demo.webp)](docs/preview/demo.mp4)

*Recorded against the real app with Mercado Pago test credentials. [Watch the full video](docs/preview/demo.mp4).*

## For shoppers

- **Find the right product fast:** search, categories and a brands page.
- **Decide with confidence:** each product shows its price and how many units are left.
- **Check out in two steps:** contact and shipping details first, then payment.
- **Know what happened to every order:** order history with details, including payments still under review.

| Product detail | Cart |
|---|---|
| ![Product detail](docs/preview/02-producto.png) | ![Shopping cart](docs/preview/03-carrito.png) |

![Checkout form](docs/preview/04-checkout.png)

## For the store owner

- **See how the business is doing:** revenue, average ticket, sales over 7, 30 or 90 days and orders by status, updated live.
- **Fulfil orders:** filter by status and date, open the detail and move each order forward.
- **Manage the catalog:** products, categories and stock levels, plus the user list.
- **Work from a phone:** tables turn into cards on small screens.

![Admin dashboard](docs/preview/05-admin-dashboard.png)

| Order management | Product management |
|---|---|
| ![Order management](docs/preview/06-admin-ordenes.png) | ![Product management](docs/preview/07-admin-productos.png) |

## Built to be trusted

- Sessions renew on their own, and the shopper is told when one expires.
- The server recalculates the amount to pay, so the browser cannot set the price.
- Security headers (CSP, HSTS) ship with the production image.
- Accessibility is checked automatically against WCAG 2.1 A and AA.

## Under the hood

- **Frontend:** Angular 21 (standalone components and Signals), TypeScript in strict mode and Tailwind CSS 4, served by nginx in production.
- **Payments:** Mercado Pago. Its card form tokenizes the card in the browser, so card data never reaches the OsenShop API, and its SDK loads only at payment time.
- **Live dashboard:** server-sent events keep the admin figures up to date, with charts drawn by Chart.js.
- **Backend:** Java 21 and Spring Boot with PostgreSQL, JWT sessions and signature-verified Mercado Pago webhooks, in [b_osenshop](https://github.com/osenpb/b_osenshop).

    src/app
      |-core          guards, interceptors, utilities
      |-features      admin, auth, cart, checkout, home, order, payment, product
      |-interfaces
      |-services

More detail in [`docs/frontend.md`](docs/frontend.md). Open work is tracked in [`TECHNICAL_DEBT.md`](TECHNICAL_DEBT.md).

## Run it locally

1. Clone this repository and the [backend](https://github.com/osenpb/b_osenshop), and start the backend
2. Install dependencies: `npm install`
3. Run the development server: `npm start`
4. Open http://localhost:4200

The full stack (PostgreSQL, backend and this frontend served by nginx) starts with `docker compose up --build` from the folder that contains both repositories.

```sh
npm test         # unit tests (Karma + Jasmine)
npm run e2e      # Playwright, against a mocked API
```

CI runs unit tests, e2e tests and a dependency audit on every push and pull request.
