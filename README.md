# TDB Prasadam Pre-order (Frontend)

A small prasadam (temple food offering) pre-order app for the Travancore Devaswom Board.
Devotees pick a temple, add prasadam to a cart and pre-order for collection at a counter on a chosen date.
Counter staff can look up and cancel orders (a later step).

**Stack:** React + TypeScript (strict) + Vite, Tailwind CSS, React Router, Redux Toolkit (cart), TanStack React Query (API calls), React Hook Form + Yup (forms), Vitest + React Testing Library.
There is no real backend: `src/api/` is an in-memory mock API with random latency (200-1000 ms) and a configurable failure rate (default 10%).

## Project layout

```
src/
  app/         pages (one per route), layout, routes, providers, store, query client
  api/         in-memory mock API (types, seed data, fake network)
  components/  shared pieces (buttons, fields, pagination, loading / error states, error boundary)
  features/    temples, items, cart, order - each has its own components, queries and tests
  lib/         small helpers (dates, rupees, search)
```

## Pages

| Address | What |
|---|---|
| `/` | pick a temple, search the prasadam and add items to the cart. The items are a table with server-side pages |
| `/cart` | the cart: change quantities, remove items, see the total in rupees |
| `/order` | order summary and the collection details form (name, phone, counter, date) |

The temple, the search text and the page of the items table are kept in the address (`/?temple=ettumanoor&q=pal&page=2`),
so a refresh, the back button or a shared link shows the same list. The cart is kept in the browser (localStorage).
The cart and order pages are loaded only when they are opened.

The colours are defined once, as the `brand` palette at the top of `src/index.css`. Changing those values changes the whole theme.

## Run the app

```bash
npm install
npm run dev        # http://localhost:5173
```

## Run the tests and the build

```bash
npm test           # run all tests once (Vitest)
npm run test:watch # watch mode
npm run build      # type-check (tsc, strict) + production build
```

## Pull requests

| Problem | PR |
|---|---|
| P1 - Items list | _pending_ |
| P2 - Cart and order form | _pending_ |
| P3 - Order confirmation | _pending_ |
| P4 - Orders list | _pending_ |
| P5 - Mobile and accessibility | _pending_ |
