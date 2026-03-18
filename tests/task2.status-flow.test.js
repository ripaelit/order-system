const test = require("node:test");
const assert = require("node:assert/strict");

const service = require("../services/orderService");

test.beforeEach(() => {
    service.__resetForTests();
});

test("allows valid status flow CREATED -> PAID -> SHIPPED -> COMPLETED", () => {
    const order = service.createOrder({
        items: [{ price: 100, qty: 1 }],
        discount: 0
    });

    const paid = service.updateStatus(order.id, "PAID");
    assert.equal(paid.status, "PAID");

    const shipped = service.updateStatus(order.id, "SHIPPED");
    assert.equal(shipped.status, "SHIPPED");

    const completed = service.updateStatus(order.id, "COMPLETED");
    assert.equal(completed.status, "COMPLETED");
});

test("allows cancellation before shipping", () => {
    const createdOrder = service.createOrder({
        items: [{ price: 120, qty: 1 }],
        discount: 0
    });
    const cancelledFromCreated = service.updateStatus(createdOrder.id, "CANCELLED");
    assert.equal(cancelledFromCreated.status, "CANCELLED");

    const paidOrder = service.createOrder({
        items: [{ price: 150, qty: 1 }],
        discount: 0
    });
    service.updateStatus(paidOrder.id, "PAID");
    const cancelledFromPaid = service.updateStatus(paidOrder.id, "CANCELLED");
    assert.equal(cancelledFromPaid.status, "CANCELLED");
});

test("rejects invalid status transitions", () => {
    const order = service.createOrder({
        items: [{ price: 200, qty: 1 }],
        discount: 0
    });

    assert.throws(
        () => service.updateStatus(order.id, "SHIPPED"),
        /invalid status transition from CREATED to SHIPPED/
    );
});

test("rejects unknown status values with clear message", () => {
    const order = service.createOrder({
        items: [{ price: 50, qty: 1 }],
        discount: 0
    });

    assert.throws(
        () => service.updateStatus(order.id, "DONE"),
        /invalid status\. allowed statuses/
    );
});
