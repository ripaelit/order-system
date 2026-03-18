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
