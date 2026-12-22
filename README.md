# TDB Prasadam Pre-order (Frontend)

A small prasadam (temple food offering) pre-order app for the Travancore Devaswom Board.
Devotees pick a temple, add prasadam to a cart and pre-order for collection at a counter on a chosen date.
The order list page is for looking up and cancelling orders when devotees come to collect.

**Stack:** React + TypeScript (strict) + Vite, Tailwind CSS, React Router, Redux Toolkit (cart), TanStack React Query (API calls), React Hook Form + Yup (forms), Vitest + React Testing Library.
There is no real backend: `src/api/` is an in-memory mock API with random latency (200-1000 ms) and a configurable failure rate (default 10%).

## Project layout

```
src/
  app/         pages (one per route), layout, routes, providers, store, query client
  api/         in-memory mock API (types, seed data, fake network)
  components/  shared pieces (buttons, fields, pagination, confirm dialog, loading / error states, error boundary)
  features/    temples, items, cart, order, orders - each has its own components, queries and tests
  lib/         small helpers (dates, rupees, search)
```

## Pages

| Address | What |
|---|---|
| `/` | pick a temple, search the prasadam and add items to the cart. The items are a table with server-side pages |
| `/cart` | the cart: change quantities, remove items, see the total in rupees |
| `/order` | order summary and the collection details form (name, phone, counter, date). "Place order" sends the order |
| `/order/confirmed` | the confirmation: order number, collection counter, date and total. The cart is empty by then |
| `/orders` | the order list: table of orders with filters, server-side pages and cancel |

The temple, the search text and the page of the items table are kept in the address (`/?temple=ettumanoor&q=pal&page=2`),
so a refresh, the back button or a shared link shows the same list. The cart is kept in the browser (localStorage).
The cart and order pages are loaded only when they are opened.

## Placing an order

- "Place order" sends the order to the mock API. While it is sent the button says "Placing order…" and further taps do nothing, so a double tap makes one order.
- The order request carries an idempotency key. After a failed try the same order is sent with the same key, so if the first try did get through, the server gives back that order and no second one is made. If the devotee changes anything first, it is a new order with a new key.
- If it fails, the cart and everything typed stay as they were and the button works again. A message says what happened.
- When it works, the cart is emptied and the confirmation opens. It is kept by the browser with the page, so a refresh shows the same confirmation. The server is the one that decides the prices.

The colours are defined once, as the `brand` palette at the top of `src/index.css`. Changing those values changes the whole theme.

## Order list

The order list shows the orders, newest first, with the collection date, devotee, items, total and status. It can be filtered by collection date, status and temple, and searched by phone number. The orders come in pages of 10 from the server.

- The filters and the page are kept in the address (`/orders?status=PLACED&page=2`), so a refresh, the back button or a shared link shows the same list. Changing a filter goes back to page 1.
- "Cancel order" asks first in a dialog. When it works, the order shows as cancelled at once, without loading the page again, and a list filtered by "Placed" drops it.
- On a phone every order is a card, on a bigger screen it is a table row.
- There is no sign-in. The brief does not ask for one and there is no backend to check it, so a PIN inside the browser would only look like protection. A real version puts this page and the order calls behind a server-side login.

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
| P1 - Items list | [#1](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/1) |
| P2 - Cart and order form | [#2](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/2) |
| P3 - Order confirmation | [#3](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/3) |
| P4 - Orders list | _pending_ |
| P5 - Mobile and accessibility | _pending_ |
