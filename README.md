# Product Catalog API

A backend that browses ~200,000 products, newest first, with category filtering and
**cursor-based pagination** — built so that pagination stays fast and correct even
while products are being added or updated underneath an active browsing session.

## Why cursor pagination, not page numbers

The obvious approach — `skip(page * limit).limit(limit)` — has two problems at this scale:

1. **It gets slower the deeper you page.** MongoDB still has to walk and discard every
   skipped document, so page 1 is fast and page 2,000 is not.
2. **It breaks under concurrent writes.** If new products are inserted while someone is
   browsing, every later page shifts by however many items were added. The result is
   duplicate or missing items — exactly what this task says must not happen.

Instead, each page request carries a **cursor**: the `(created_at, _id)` of the last item
the client saw. The next page is just "give me everything older than this point,"
which is an indexed range query — same cost on page 1 or page 5,000, and completely
unaffected by inserts happening elsewhere in the collection. Updates to existing
products don't move them either, since the sort key is `created_at` (creation time),
not `updated_at` — an edited product stays exactly where it was.

The `_id` half of the cursor exists as a tie-breaker for the (rare but possible) case
where two products share the exact same `created_at` down to the millisecond — without
it, ties could be skipped or repeated.

## Stack

- **Node.js + Express** — API layer
- **MongoDB (Atlas free tier) + Mongoose** — storage/ODM
- **Vanilla HTML/CSS/JS** — bonus browsing UI, served as a static file by the same
  Express app (no build step, nothing extra to deploy)

## Project structure

```
src/
  app.js                  Express app setup, routes, static file serving
  db/db.js                Mongo connection
  models/product.model.js Product schema + indexes
  controllers/product.controller.js  Pagination + filtering logic
  utils/cursor.js          Encode/decode the opaque pagination cursor
scripts/seed.js            Generates 200,000 products in batches
public/index.html          Bonus browsing UI
server.js                  Entrypoint
```

## API

### `GET /api/products`

| Query param | Type   | Description                                                   |
|-------------|--------|-----------------------------------------------------------------|
| `category`  | string | Optional. Filter to one category.                              |
| `cursor`    | string | Optional. Opaque cursor from the previous response's `next_cursor`. Omit for the first page. |
| `limit`     | number | Optional. Page size, default 20.                                |

**Response**

```json
{
  "success": true,
  "count": 20,
  "next_cursor": "MTc1ODg4ODg4ODg4OF82NWZh...",
  "data": [ { "_id": "...", "name": "...", "category": "...", "price": 12.5, "created_at": "...", "updated_at": "..." } ]
}
```

`next_cursor` is `null` once there are no more results — stop paging when you see that.

## Indexes

```js
ProductSchema.index({ category: 1, created_at: -1, _id: -1 });
ProductSchema.index({ created_at: -1, _id: -1 });
```

These mirror the exact sort/filter shape used in the query above. Without them, every
page request would force MongoDB to scan and sort the full 200k-document collection —
the indexes are what actually make pagination fast, the cursor logic alone isn't enough.

## Running locally

```bash
npm install
cp .env.example .env   # fill in MONGO_URI
npm run seed            # generates 200,000 products (batched insertMany, not a loop of single inserts)
npm run dev              # starts the API + UI on http://localhost:3000
```

Open `http://localhost:3000` for the browsing UI, or hit `http://localhost:3000/api/products` directly.

## What I'd improve with more time

- Add `.lean()` to the read query — returns plain objects instead of hydrated Mongoose
  documents, which matters at this read volume.
- Clamp `limit` server-side so a client can't request an unreasonably large page.
- Validate malformed cursors explicitly instead of relying on a generic try/catch.
- Return a more explicit pagination signal than "page length equals limit" to avoid one
  extra empty request at the very end of the list.
- Load-test with simultaneous writes during an active paginated read, rather than
  reasoning about it — I'm confident in the design but haven't measured it under load yet.

## How I used AI

I used AI to scaffold boilerplate (Express/Mongoose setup, schema syntax, the batched
seed script) and to sanity-check the cursor pagination approach. The decision to use
keyset pagination over offset/skip, why the index needs to match the sort/filter exactly,
and why the cursor needs `_id` as a tie-breaker were design calls I worked through and
can defend — that's the part of this task that actually matters.
