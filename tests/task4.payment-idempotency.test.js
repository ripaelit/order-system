const test = require("node:test");
const assert = require("node:assert/strict");

const service = require("../services/orderService");

test.beforeEach(() => {
    service.__resetForTests();
});

test("handles concurrent payment requests idempotently", async () => {
    const order = service.createOrder({
        items: [{ price: 300, qty: 1 }],
        discount: 0
    });

    const [first, second] = await Promise.all([
        service.payOrder(order.id),
        service.payOrder(order.id)
    ]);

    assert.equal(first.status, "PAID");
    assert.equal(second.status, "PAID");
    assert.ok(first.paidAt);
    assert.equal(first.paidAt, second.paidAt);
});

test("returns already-paid order for repeated payment call", async () => {
    const order = service.createOrder({
        items: [{ price: 80, qty: 1 }],
        discount: 0
    });

    const first = await service.payOrder(order.id);
    const second = await service.payOrder(order.id);

    assert.equal(second.status, "PAID");
    assert.equal(first.paidAt, second.paidAt);
});

test("rejects payment for non-payable statuses", async () => {
    const order = service.createOrder({
        items: [{ price: 110, qty: 1 }],
        discount: 0
    });

    service.updateStatus(order.id, "CANCELLED");

    await assert.rejects(
        service.payOrder(order.id),
        /cannot pay order in status CANCELLED/
    );
});
