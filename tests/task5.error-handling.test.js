const test = require("node:test");
const assert = require("node:assert/strict");

const service = require("../services/orderService");

test.beforeEach(() => {
    service.__resetForTests();
});

test("returns 400-style errors for invalid create and update payloads", () => {
    assert.throws(
        () => service.createOrder(null),
        (error) => error.statusCode === 400 && /request body is required/.test(error.message)
    );

    const order = service.createOrder({
        items: [{ price: 10, qty: 1 }],
        discount: 0
    });

    assert.throws(
        () => service.updateOrder(order.id, null),
        (error) => error.statusCode === 400 && /request body is required/.test(error.message)
    );
});

test("handles missing orders safely with 404 errors", async () => {
    assert.throws(
        () => service.updateOrder(99999, { discount: 0 }),
        (error) => error.statusCode === 404 && /order not found/.test(error.message)
    );

    assert.throws(
        () => service.updateStatus(99999, "PAID"),
        (error) => error.statusCode === 404 && /order not found/.test(error.message)
    );

    await assert.rejects(
        service.payOrder(99999),
        (error) => error.statusCode === 404 && /order not found/.test(error.message)
    );
});
