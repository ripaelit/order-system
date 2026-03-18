const test = require("node:test");
const assert = require("node:assert/strict");

const service = require("../services/orderService");

test.beforeEach(() => {
    service.__resetForTests();
});

test("returns paginated orders with metadata", () => {
    for (let i = 0; i < 5; i += 1) {
        service.createOrder({
            items: [{ price: 10, qty: 1 }],
            discount: 0
        });
    }

    const result = service.getOrders({ page: "2", limit: "2" });

    assert.equal(result.data.length, 2);
    assert.equal(result.pagination.page, 2);
    assert.equal(result.pagination.limit, 2);
    assert.equal(result.pagination.total, 5);
    assert.equal(result.pagination.totalPages, 3);
});

test("returns empty data when page is out of range", () => {
    for (let i = 0; i < 3; i += 1) {
        service.createOrder({
            items: [{ price: 25, qty: 1 }],
            discount: 0
        });
    }

    const result = service.getOrders({ page: "5", limit: "2" });
    assert.equal(result.data.length, 0);
    assert.equal(result.pagination.total, 3);
});

test("rejects invalid pagination params", () => {
    assert.throws(
        () => service.getOrders({ page: "0", limit: "10" }),
        /page must be a positive integer/
    );

    assert.throws(
        () => service.getOrders({ page: "1", limit: "0" }),
        /limit must be an integer between 1 and 100/
    );
});
