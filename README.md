# Order System Backend

## Performance Strategy (Task 3)

The `/orders` endpoint was optimized to stay responsive as order volume grows.

- Pagination is implemented using `page` and `limit` query parameters so each request returns only a bounded subset of data.
- The repository now uses slice-based retrieval (`findPage`) to return just the requested window, instead of returning all orders and forcing extra processing at the API layer.
- Pagination metadata is returned (`page`, `limit`, `total`, `totalPages`) so clients can request only the next chunk they need.
- Input guardrails (`page >= 1`, `1 <= limit <= 100`) prevent excessively large requests from degrading API performance.

### Why this improves performance

- Smaller payloads reduce serialization time and network transfer.
- Processing fewer records per request lowers CPU and memory usage.
- Bounded query size keeps endpoint latency more predictable under growth.

### Design trade-offs

- Offset-style pagination is simple and works well for this in-memory assignment setup.
- For very large datasets in production, cursor-based pagination and indexed database queries would scale better.

## Design Decisions

### 1) Pricing and validation

- Price calculation is centralized in `priceCalculator` so create/update paths use the same logic.
- Invalid input is rejected early (`items` structure, `price`, `qty`, `discount`) to avoid silent data corruption.
- Final total is clamped at zero to prevent negative payable amounts.

### 2) Status flow enforcement

- Status transitions are controlled by an explicit allow-list map.
- This keeps business rules readable and prevents accidental invalid jumps.
- Rejections use clear messages and conflict semantics for invalid transitions.

### 3) Pagination strategy

- `GET /orders` uses `page` and `limit` with repository-level slicing.
- This reduces memory and payload size per request while keeping implementation simple.

### 4) Payment idempotency and race-condition handling

- Payment uses an in-memory per-order in-flight promise map.
- If the same order is paid concurrently, all callers await the same promise instead of running duplicate payment flows.
- If the order is already `PAID`, the endpoint returns the existing paid order (idempotent behavior).
- This is appropriate for a single-process assignment; for multi-instance production, replace with DB transactions plus idempotency keys or distributed locking.

### 5) Testability and stability

- In-memory repository reset hooks are exposed for deterministic tests.
- Core business behaviors are covered with unit tests per task area, reducing regression risk.
