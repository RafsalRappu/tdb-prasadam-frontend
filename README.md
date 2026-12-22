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

## Phones and accessibility

- **Phones:** every page fits a 360 px wide screen (and 320 px) without sideways scrolling. The items are a table with three columns and the name wraps. The order list is a stack of cards on a phone and a table on a bigger screen. Buttons, the links in the header and the other stand-alone links are at least 44 px high.
- **Keyboard:** the whole flow works with the keyboard only. The first Tab stop is "Skip to content". When the page changes, the focus moves to the heading of the new page and the title of the tab changes, so a screen reader says where the devotee is. Every control shows a focus ring. The confirm dialog keeps the focus inside, Escape closes it, and the focus goes back to the button that opened it.
- **Forms:** every field has a label (`<label for>`), and the required ones say so to screen readers. A message for a field is connected to it (`aria-describedby`), marked `aria-invalid` and announced when it shows up. After "Place order" with a problem, the first field with a problem gets the focus. The form's own error and the loading states are announced too.
- **Screen readers:** pressing "Add" says what was added and how many are in the cart. The number of items shown, the cart total and the order list status are live regions. The tables have a caption, column headers and row headers.
- **Colours:** text is at least 4.5 : 1 and the edges of fields and buttons at least 3 : 1. The pairs are checked in `src/theme.test.ts`, which reads the palette from `src/index.css`. Status never depends on colour alone, each badge has its word.
- **Motion:** loading shimmer and transitions are off for people who ask for less motion.

Keyboard walkthrough of an order (26 Tab presses): Tab to "Add Aravana to cart", Enter, Space (2 in the cart) → Tab to "Add Appam to cart", Enter → Tab to "View cart", Enter (the cart opens, focus is on its heading) → Tab to "Continue to collection details", Enter → Tab to "Your name" and type, Tab to "Mobile number" and type, Tab to "Collection counter" and choose with the arrow keys, Tab through the date, Tab to "Place order", Enter. The confirmation opens with the focus on its heading. `src/app/keyboardFlow.test.tsx` does the same in a test.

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
| P4 - Orders list | [#4](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/4) |
| P5 - Mobile and accessibility | _pending_ |
