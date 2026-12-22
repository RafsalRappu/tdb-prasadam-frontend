# TDB Prasadam Pre-order (Frontend)

A small prasadam (temple food offering) pre-order app for the Travancore Devaswom Board.
Devotees pick a temple, add prasadam to a cart and pre-order for collection at a counter on a chosen date.
Counter staff can look up and cancel orders.

**Stack:** React + TypeScript (strict) + Vite, Tailwind CSS, Redux Toolkit (cart), TanStack React Query (API calls), React Hook Form + Yup (forms), Vitest + React Testing Library.
There is no real backend: `src/api/` is an in-memory mock API with random latency (200-1000 ms) and a configurable failure rate (default 10%).

## Project layout

```
src/
  app/         app shell, providers, store, query client
  api/         in-memory mock API (types, seed data, fake network)
  components/  shared pieces (buttons, fields, loading / error states, error boundary)
  features/    temples, items, cart, order - each has its own components, queries and tests
  lib/         small helpers (dates, rupees, search)
```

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
