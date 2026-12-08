# SmartWeb

SmartWeb is a local buy-and-sell marketplace with a catalogue operations lab. The customer site supports browsing, category and price filters, keyword search, saved listings, seller inquiries, and publishing a listing. Data is stored in PostgreSQL. The first catalogue experiment uses an exact linear scan as its reference implementation.

## Run locally

1. Set `DATABASE_URL` in `.env` to a local PostgreSQL database.
2. Install dependencies with `npm install`.
3. Apply the schema with `npx drizzle-kit push`.
4. Start the website with `npm run dev` and open `http://localhost:3000`.

The first catalogue request idempotently inserts 20 hand-trace listings and 980 deterministic generated listings. New user listings and imported rows are kept separately by ID. No paid APIs or payment processing are needed.

## First-release evidence

Open `/lab` to run the baseline at **20, 200, or 1,000** records. The default request finds **in-stock laptops priced at or below INR 60,000**. Its manually checked 20-row answer is `SW-1001, SW-1002, SW-1003, SW-1013, SW-1018`.

- The scan inspects all N records and explicitly charges three predicate comparisons per record: category, stock, and price.
- The independent correctness oracle is a PostgreSQL filter over the same sorted prefix, queried through Drizzle. Expected and observed IDs must be identical.
- A sequential block simulation charges one transfer per B contiguous records, with B selectable as 4, 8, or 16. It is not a measured disk I/O counter.
- The model sheet shows RAM comparisons `3n`, block transfers `ceil(n/B)`, ideal PRAM predicate depth `3`, and a work–span estimate of `5n` work and `3 + ceil(log2(n))` span including parallel compaction. A contiguous cache-oblivious walk has approximately `ceil(n/B)` compulsory misses without choosing B in the algorithm.
- Wall-clock time measures only the in-memory loop, excluding database retrieval, network, and UI rendering. It is noisy and hardware-dependent; repeat runs before drawing conclusions.
- Export a run as JSON to keep the input fixture, expected and observed IDs, first-20-row trace, measured counts, assumptions, and explanation. Import the downloadable CSV fixture, inspect duplicate-ID skips and validation errors, and change stock to create a new listing version.

Run the pure correctness suite with:

```bash
node --experimental-strip-types --test tests/baseline.test.mjs
```

## Optional Spring Boot baseline service

A separate Java 17 / Spring Boot service is in `backend/`. It implements the same scan and cost accounting in Java. The service reads an ordered catalogue snapshot and an independent SQL oracle from the website's Drizzle-backed `/api/catalogue/snapshot` endpoint, so both implementations use identical PostgreSQL records.

With the website running and Java 17 plus Maven installed:

```bash
cd backend
SMARTWEB_CATALOGUE_URL=http://localhost:3000 mvn spring-boot:run
curl 'http://localhost:8081/api/baseline?size=20&blockSize=8&maxPrice=60000&category=Laptops'
```

The Spring service defaults to port 8081. To enable the **Compare Spring Boot scan** control in the website lab, start the Next app with `SMARTWEB_SPRING_URL=http://localhost:8081`. The website remains fully functional without the optional companion. PostgreSQL queries and writes in the running website go through Drizzle.

## API highlights

- `GET /api/products` — browse, search, and filter listings; `POST /api/products` — publish.
- `GET /api/products/:id` — listing and version history; `PATCH /api/products/:id` — update stock or price.
- `POST /api/inquiries` — contact a seller; `POST /api/events` — anonymous activity.
- `POST /api/lab/run` — persist a measured exact scan and SQL oracle comparison.
- `GET /api/catalogue/fixture` — download the 20-row CSV; `POST /api/catalogue/import` — validate and import CSV.
- `GET /api/catalogue/snapshot` — ordered rows and SQL oracle for the Java companion.
