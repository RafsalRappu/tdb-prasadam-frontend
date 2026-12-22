# Many users and limited stock

This note explains what the app does when many devotees use it at once, and what it does not do yet when an item is running out.

## The short version

The React app runs in each person's own browser. Every user has their own cart (Redux, saved to localStorage) and their own cache (React Query). Users never share state in the frontend, so 10,000 users are 10,000 separate copies of the app. The load lands on the backend.

Because of this, the frontend cannot decide who gets the last item. That decision belongs to the server and has to be one atomic step.

## 1. Many users ordering different items

What the frontend does to keep the load on the server small:

| Measure | Where |
| --- | --- |
| Cached reads: items 60 s, cart check 60 s, counters 10 min, temples 10 min, orders list 15 s | `src/app/queryClient.ts` and the `queries.ts` files |
| No refetch when the window gets focus | `src/app/queryClient.ts` |
| Server-side paging (the item list asks for 5 per page, the order list for 10, the server allows at most 100) and debounced search, so the whole catalogue is never downloaded | `src/api/index.ts`, `src/features/items/ItemSearch.tsx` |
| The cart is local. Adding an item makes no server call | `src/features/cart/cartSlice.ts` |
| One request to check the cart, only when the cart or order page opens | `src/features/cart/useCartSync.ts` |
| Only network errors are retried, at most twice, with 1 s / 2 s / 4 s backoff capped at 8 s. Placing an order is never retried automatically | `src/app/queryClient.ts` |
| A retried order sends the same idempotency key, so a lost response cannot create a second order | `src/features/order/queries.ts` |
| The server price is used, never the price the client sends | `createOrder` in `src/api/index.ts` |

Important limit: `src/api/index.ts` is a mock. Its "database" is an array inside each browser tab, so this repo cannot show real multi-user behaviour. How the system copes with 10,000 users depends on the real API, its database and its caching.

## 2. One item left, 1,000 users want it

Not handled yet. The `Item` type has no stock count. It only has `id`, `name`, `price` and `active`. `createOrder` checks that the item exists, is `active`, and that the quantity is 1 to 20. It never lowers any count, so all 1,000 orders would succeed and the item would be oversold.

### What the server has to do

The check and the decrement must happen together, in one statement or one transaction. For example:

```sql
UPDATE items SET stock = stock - :n WHERE id = :id AND stock >= :n;
```

- One row updated: this user got the item.
- No row updated: answer with a 409 Conflict ("X is sold out").

Checking the stock first and decrementing afterwards is not enough. Two requests can both pass the check.

### What the frontend already handles

- `ApiError` has a `CONFLICT` code.
- `OrderPage` shows the server's message for any non-network error, with the cart and the form details kept.
- A conflict is not retried, because it would fail the same way again.
- The idempotency key means that if the winner retries, they get the same order back and do not take a second unit.
- `syncWithCatalog` removes items that are no longer on sale from the cart and tells the user.

### What is still missing

- A `stock` field on `Item`.
- A stock check and decrement in the mock `createOrder`, and giving the stock back when an order is cancelled.
- An "Only N left" or "Sold out" label in the item list.
- Refetching the item list after a conflict, so the list stops showing the item as available.
