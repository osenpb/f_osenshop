# OsenShop

A minimalist e-commerce built with Angular 21 and Tailwind CSS 4. Fast interactions, signal-based state and a reusable component architecture.

The backend API lives in [b_osenshop](https://github.com/osenpb/b_osenshop).

## Frontend Technologies

- Angular 21 (standalone components, Signals, `rxResource`, `@if`/`@for` control flow)
- TypeScript (strict mode)
- Tailwind CSS 4
- Chart.js with ng2-charts (loaded only in the admin panel)
- Mercado Pago JS SDK (loaded only at payment time)
- Karma + Jasmine for unit tests, Playwright for end-to-end tests
- nginx (production image) with CSP and HSTS headers

## Features

- admin – Dashboard with server stats, paginated product, category and order management with search and status filter
- auth – Login and registration, with automatic session refresh and an expired-session notice
- cart – Shopping cart
- checkout – Checkout form and payment processing
- home – Landing page (navigation bar, footer, categories, brands, about section)
- order – User order history; payments under review redirect here with a notice
- payment – Payment processing
- product – Listing, product details and search

## The Process

I wanted something user-friendly and elegant, but with the real flow of an e-commerce. Started with a simple drag concept and added payment notifications and other UX elements to make the experience more comfortable for the user.

## Architecture

    src/app
      |-core          guards, interceptors, utilities
      |-features      admin, auth, cart, checkout, home, order, payment, product
      |-interfaces
      |-services

More detail (interceptor order, private routes, payment flow, security headers) in [`docs/frontend.md`](docs/frontend.md). Open work is tracked in [`TECHNICAL_DEBT.md`](TECHNICAL_DEBT.md).

## Running the Project

1. Clone this repository and the [backend](https://github.com/osenpb/b_osenshop)
2. Install dependencies: `npm install`
3. Run the development server: `npm start`
4. Open http://localhost:4200 in your browser

## Tests

```sh
npm test         # unit tests (Karma + Jasmine)
npm run e2e      # Playwright, against a mocked API
```

CI runs unit tests, e2e tests and a dependency audit on every push and pull request.

## Docker

The full stack (PostgreSQL, backend and this frontend served by nginx) starts with `docker compose up --build` from the folder that contains both repositories.

## Preview

![Storefront home](docs/preview/01-inicio.png)

| Product detail | Cart |
|---|---|
| ![Product detail](docs/preview/02-producto.png) | ![Shopping cart](docs/preview/03-carrito.png) |

| Checkout | Admin dashboard |
|---|---|
| ![Checkout form](docs/preview/04-checkout.png) | ![Admin dashboard](docs/preview/05-admin-dashboard.png) |

| Order management | Product management |
|---|---|
| ![Order management](docs/preview/06-admin-ordenes.png) | ![Product management](docs/preview/07-admin-productos.png) |
