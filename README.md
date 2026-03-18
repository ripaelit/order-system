# Order System Backend

## GitHub Repository

- Remote repository: [git@github.com:ripaelit/order-system.git](https://github.com/ripaelit/order-system)

## Setup Instructions

### Prerequisites

- Node.js 18+ (or any version with native `node --test`)
- npm

### Install and Run

```bash
npm install
npm start
```

Server starts on:

- `http://localhost:3000`

### Run Tests

```bash
npm test
```

## Issues Identified

### Task 1 - Incorrect Order Total Calculation

- No validation for `items`, `price`, `qty`, or `discount`
- Total could become negative after discount
- No dedicated recalculation path when order data changes

### Task 2 - Missing Status Flow Validation

- Any status could be applied directly
- No guardrails for invalid transitions

### Task 3 - Slow `/orders` API with Growth

- Full in-memory list returned for every request
- No pagination or request-size constraints

### Task 4 - Double Payment Risk

- Concurrent payment calls could process the same order multiple times
- No idempotent handling for repeated pay requests

### Task 5 - Error Handling and Stability Gaps

- Inconsistent HTTP status responses
- Missing global handling for malformed JSON and unknown routes
- Some failure cases could throw unhandled errors

## Fixes Implemented

### Task 1 - Order Total and Validation

- Added strict order item validation in `utils/priceCalculator.js`
- Validated `discount` as non-negative number
- Prevented negative totals by clamping final total to `0`
- Added `PUT /orders/:id` update path that recalculates total after data changes

### Task 2 - Status Transition Rules

- Implemented flow: `CREATED -> PAID -> SHIPPED -> COMPLETED`
- Implemented cancellation before shipping:
  - `CREATED -> CANCELLED`
  - `PAID -> CANCELLED`
- Rejected invalid transitions with `409` and clear error messages

### Task 3 - API Performance

- Added pagination to `GET /orders` with `page` and `limit`
- Added repository-level slice retrieval (`findPage`) for efficient data access
- Added query constraints (`page >= 1`, `1 <= limit <= 100`)
- Returned pagination metadata (`total`, `totalPages`, etc.)

### Task 4 - Idempotent Payment Handling

- Added per-order in-flight payment map to prevent race conditions
- Deduplicated concurrent pay requests by reusing a single payment promise
- Returned existing paid order for repeated payment calls (idempotent behavior)
- Blocked payment from invalid states with `409`

### Task 5 - Stability and Error Handling

- Standardized service errors with `statusCode`
- Unified controller error handling with safe `500` fallback
- Added app-level 404 handler for unknown routes
- Added app-level invalid JSON handling (`400`)
- Exported app cleanly and kept startup guarded for stability

## Required Explanations

### Task 3 - Performance Strategy Explanation

The performance strategy for `GET /orders` is to reduce per-request work and payload size by design:

- The API now uses pagination (`page`, `limit`) so each request reads and returns a bounded subset of orders.
- Data slicing is done in the repository (`findPage`) instead of returning the full array and filtering later.
- Input limits (`page >= 1`, `1 <= limit <= 100`) prevent expensive requests that could degrade response time.
- Pagination metadata (`total`, `totalPages`) lets clients fetch incrementally instead of requesting everything at once.

Why this helps:

- Less data processed per request means lower CPU and memory pressure.
- Smaller responses reduce serialization and transfer overhead.
- Bounded query sizes make latency more predictable as data volume grows.

### Task 4 - Design Decision Explanation

The design decision for payment safety is to make `payOrder` idempotent and concurrency-safe with an in-memory lock map:

- A per-order in-flight promise map tracks active payments.
- If two requests try to pay the same order concurrently, both await the same promise instead of running duplicate payment logic.
- If the order is already `PAID`, the API returns the existing order immediately (idempotent behavior).
- The service re-checks latest status before writing `PAID`, and rejects invalid states with conflict errors.

Why this design:

- It is simple, reliable, and appropriate for this single-process assignment.
- It removes the observed double-payment race condition without major architecture changes.
- For distributed production setups, the same concept should be implemented with DB transactions and idempotency keys (or distributed locks).

## Design Decisions

### Pricing and Validation

- Centralized total calculation in one utility to avoid logic drift.
- Rejected invalid payloads early to protect data integrity.

### Status Flow Enforcement

- Used explicit allow-list transition map for readability and maintainability.
- Returned conflict errors on invalid transitions to preserve business invariants.

### Performance Strategy

- Used offset pagination (`page`, `limit`) for simple, predictable slicing in this assignment.
- Moved data windowing to repository layer to avoid unnecessary full-list processing.

### Payment Idempotency Strategy

- Used an in-memory in-flight lock per order to serialize concurrent payment attempts.
- This design is sufficient for a single-process app.
- For production multi-instance systems, use DB transactions plus idempotency keys or distributed locks.

### Error-Handling Strategy

- Propagated domain errors with status metadata.
- Added defensive HTTP fallbacks for unexpected runtime errors.

## API Endpoints

- `POST /orders` - create order
- `GET /orders?page=1&limit=20` - paginated order list
- `PUT /orders/:id` - update items/discount and recalculate total
- `PUT /orders/:id/pay` - idempotent payment endpoint
- `PUT /orders/:id/status` - validated status transitions

## Unit Tests for Key Logic

- `tests/task1.order-total.test.js` - pricing correctness and validation
- `tests/task2.status-flow.test.js` - transition rules and cancellation
- `tests/task3.pagination.test.js` - pagination behavior and validation
- `tests/task4.payment-idempotency.test.js` - race safety and idempotency
- `tests/task5.error-handling.test.js` - missing order and invalid payload safety

All tests pass with:

```bash
npm test
```

## Future Improvements

- Replace in-memory repository with persistent database
- Add integration tests for full HTTP routes
- Add request schema validation middleware
- Add structured logging and metrics
- Add cursor-based pagination for very large datasets
