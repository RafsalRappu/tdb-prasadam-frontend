# TDB Prasadam Pre-order (Frontend)

A small web app to pre-order prasadam (temple food offering) for the Travancore Devaswom Board. A devotee picks a temple, adds items to a cart and orders them for collection at a counter on a chosen date. A separate page lists the orders, so they can be looked up and cancelled when devotees come to collect.

There is no real backend. `src/api/` is an in-memory mock API with a random delay of 200 to 1000 ms and a failure rate of 10 percent.

Stack: React, TypeScript (strict), Vite, Tailwind CSS, React Router, Redux Toolkit (cart), TanStack React Query (API calls), React Hook Form with Yup (forms), Vitest with React Testing Library.

## Run the app

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Run the tests and the build

```bash
npm test
npm run build
```

`npm test` runs all tests once, `npm run test:watch` runs them again on every change. `npm run build` checks the types (strict) and makes the production build.

## Project layout

```
src/
  app/         pages (one per route), layout, routes, providers, store, query client
  api/         in-memory mock API (types, seed data, fake network)
  components/  shared pieces (buttons, fields, pagination, dialog, loading and error states)
  features/    temples, items, cart, order, orders (each has its components, queries and tests)
  lib/         small helpers (dates, rupees, search)
  test/        helpers for the tests
```

## Pages

| Address | What it shows |
|---|---|
| `/` | Choose a temple, search the prasadam and add items to the cart. The items are cards with pages from the server (6 to a page). The cart is a panel beside the items, and a bar at the bottom on a phone. |
| `/cart` | The cart. Change quantities, remove items, see the total in rupees. |
| `/order` | The order summary and the collection details (name, phone, counter, date). "Place order" sends the order. |
| `/order/confirmed` | The confirmation with the order number, counter, date and total. |
| `/orders` | The order list, with filters, pages from the server and cancel. |

The temple, the search text and the page are kept in the address (for example `/?temple=ettumanoor&q=pal&page=2`), so a refresh, the back button or a shared link shows the same list. The cart is kept in the browser (localStorage). The cart page, the order page and the order list are loaded only when they are opened.

## Placing an order

- While the order is sent, the button says "Placing order..." and more taps do nothing, so a double tap makes one order.
- The request has an idempotency key. If a try fails, the same order is sent again with the same key. If the first try did get through, the server gives back that order and no second one is made. If the devotee changes something first, it is a new order with a new key.
- If it fails, the cart and what was typed stay as they were, and a message says what happened.
- When it works, the cart is emptied and the confirmation opens. A refresh shows the same confirmation. The server decides the prices.

## Order list

The list shows the orders, newest first, with the collection date, devotee, items, total and status. It can be filtered by collection date, temple and status (All, Placed, Collected, Cancelled), and searched by phone number. The server sends 10 orders per page.

- The filters and the page are kept in the address (for example `/orders?status=PLACED&page=2`). Changing a filter goes back to page 1.
- "Cancel order" asks first in a dialog. After it works, the order shows as cancelled without loading the page again.
- On a phone every order is a card. On a bigger screen the orders are a table.
- There is no sign-in. The brief does not ask for one and there is no backend to check it, so a PIN in the browser would only look like protection. A real version would put this page and its calls behind a login on the server.

## Phones and accessibility

- Every page fits a screen 360 px wide (and 320 px) without sideways scrolling. Buttons and links are at least 44 px high.
- The whole flow works with the keyboard alone. The first Tab stop is "Skip to content". When the page changes, the focus moves to the heading of the new page and the title of the tab changes. Every control shows a focus ring. The dialog keeps the focus inside, Escape closes it, and the focus goes back to the button that opened it.
- Every field has a label, and the required ones say so to screen readers. A message for a field is linked to it and read out when it shows up. After "Place order" with a problem, the first field with a problem gets the focus.
- Pressing "Add" tells screen readers what was added and how many are in the cart. The number of items shown, the cart total and the loading and error messages are read out too.
- Text has a contrast of at least 4.5 to 1, and the edges of fields and buttons at least 3 to 1. `src/theme.test.ts` checks this and reads the colours from `src/index.css`. A status never depends on colour alone, each one also has a word.
- Loading animations and transitions are off for people who ask for less motion.

Colours are defined once at the top of `src/index.css` (a green palette and a gold accent). Changing those values changes the whole theme. The small drawings on the item cards are plain SVG pictures chosen from the item name, because the items have no photos.

## Order with the keyboard only

1. Press Tab until "Add Aravana to cart", press Enter, then Space (2 in the cart).
2. Tab to "Add Appam to cart" and press Enter.
3. Tab to "View cart" and press Enter. The cart opens with the focus on its heading.
4. Tab to "Continue to collection details" and press Enter.
5. Tab to "Your name" and type. Tab to "Mobile number" and type. Tab to "Collection counter" and choose with the arrow keys. Tab past the date.
6. Tab to "Place order" and press Enter. The confirmation opens with the focus on its heading.

This takes 27 Tab presses. `src/app/keyboardFlow.test.tsx` does the same in a test.

## Pull requests

| Problem | PR |
|---|---|
| P1 - Items list | [#1](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/1) |
| P2 - Cart and order form | [#2](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/2) |
| P3 - Order confirmation | [#3](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/3) |
| P4 - Orders list | [#4](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/4) |
| P5 - Mobile and accessibility | [#5](https://github.com/RafsalRappu/tdb-prasadam-frontend/pull/5) |
