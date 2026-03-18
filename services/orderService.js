const repo = require("../repository/orderRepository");
const calc = require("../utils/priceCalculator");
const VALID_STATUSES = ["CREATED", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"];
let nextOrderId = 1;

const ALLOWED_TRANSITIONS = {
    CREATED: ["PAID", "CANCELLED"],
    PAID: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: []
};

exports.createOrder = (data) => {
    if (!data || typeof data !== "object") {
        throw new Error("request body is required");
    }

    const discount = data.discount ?? 0;
    const items = data.items;

    const total = calc.calculateTotal(items, discount);

    const order = {
        id: nextOrderId++,
        items: items,
        discount: discount,
        total: total,
        status: "CREATED"
    };

    repo.save(order);
    return order;
};

exports.getOrders = () => {
    return repo.findAll();
};

exports.updateOrder = (id, data) => {
    const order = repo.findById(id);
    if (!order) {
        throw new Error("order not found");
    }

    if (!data || typeof data !== "object") {
        throw new Error("request body is required");
    }

    const nextItems = data.items ?? order.items;
    const nextDiscount = data.discount ?? order.discount ?? 0;

    order.items = nextItems;
    order.discount = nextDiscount;
    order.total = calc.calculateTotal(nextItems, nextDiscount);

    repo.update(order);
    return order;
};

exports.payOrder = async (id) => {

    const order = repo.findById(id);

    if (order.status === "PAID") {
        return order;
    }

    await fakePayment();

    order.status = "PAID";

    repo.update(order);

    return order;
};

exports.updateStatus = (id, status) => {
    const order = repo.findById(id);
    if (!order) {
        throw createError("order not found", 404);
    }

    if (typeof status !== "string" || status.trim().length === 0) {
        throw createError("status is required", 400);
    }

    if (!VALID_STATUSES.includes(status)) {
        throw createError(
            `invalid status. allowed statuses: ${VALID_STATUSES.join(", ")}`,
            400
        );
    }

    if (order.status === status) {
        throw createError(`order is already in status ${status}`, 409);
    }

    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(status)) {
        throw createError(
            `invalid status transition from ${order.status} to ${status}`,
            409
        );
    }

    order.status = status;

    repo.update(order);

    return order;
};

function fakePayment() {
    return new Promise(resolve => setTimeout(resolve, 1000));
}

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

exports.__resetForTests = () => {
    repo.reset();
    nextOrderId = 1;
};