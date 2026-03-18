const test = require("node:test");
const assert = require("node:assert/strict");

const calc = require("../utils/priceCalculator");
const service = require("../services/orderService");

test.beforeEach(() => {
    service.__resetForTests();
});

test("calculates correct total with multiple items and discount", () => {
    const total = calc.calculateTotal(
        [
            { price: 100, qty: 2 },
            { price: 50, qty: 1 }
        ],
        70
    );

    assert.equal(total, 180);
});

test("never returns a negative total", () => {
    const total = calc.calculateTotal([{ price: 10, qty: 1 }], 100);
    assert.equal(total, 0);
});

test("validates order items and discount", () => {
    assert.throws(
        () => calc.calculateTotal([], 0),
        /non-empty array/
    );

    assert.throws(
        () => calc.calculateTotal([{ price: -1, qty: 1 }], 0),
        /non-negative number/
    );

    assert.throws(
        () => calc.calculateTotal([{ price: 10, qty: 1 }], -5),
        /discount must be a non-negative number/
    );
});

test("recalculates total when order data changes", () => {
    const order = service.createOrder({
        items: [{ price: 40, qty: 2 }],
        discount: 10
    });

    const updated = service.updateOrder(order.id, {
        items: [{ price: 100, qty: 1 }, { price: 30, qty: 1 }],
        discount: 20
    });

    assert.equal(updated.total, 110);
});
