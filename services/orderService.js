const repo = require("../repository/orderRepository");
const calc = require("../utils/priceCalculator");
const VALID_STATUSES = ["CREATED", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"];
let nextOrderId = 1;
const inFlightPayments = new Map();

const ALLOWED_TRANSITIONS = {
    CREATED: ["PAID", "CANCELLED"],
    PAID: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: []
};

exports.createOrder = (data) => {
    if (!data || typeof data !== "object") {
        throw createError("request body is required", 400);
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

exports.getOrders = (query = {}) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 20 : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        throw createError("page must be a positive integer", 400);
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw createError("limit must be an integer between 1 and 100", 400);
    }

    const pageResult = repo.findPage(page, limit);
    const totalPages = Math.ceil(pageResult.total / limit);

    return {
        data: pageResult.data,
        pagination: {
            page: page,
            limit: limit,
            total: pageResult.total,
            totalPages: totalPages
        }
    };
};

exports.updateOrder = (id, data) => {
    const order = repo.findById(id);
    if (!order) {
        throw createError("order not found", 404);
    }

    if (!data || typeof data !== "object") {
        throw createError("request body is required", 400);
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
    if (!order) {
        throw createError("order not found", 404);
    }

    if (order.status === "PAID") {
        return order;
    }

    if (order.status !== "CREATED") {
        throw createError(`cannot pay order in status ${order.status}`, 409);
    }

    if (inFlightPayments.has(id)) {
        return inFlightPayments.get(id);
    }

    const paymentPromise = (async () => {
        await fakePayment();

        const latestOrder = repo.findById(id);
        if (!latestOrder) {
            throw createError("order not found", 404);
        }

        if (latestOrder.status === "PAID") {
            return latestOrder;
        }

        if (latestOrder.status !== "CREATED") {
            throw createError(`cannot pay order in status ${latestOrder.status}`, 409);
        }

        latestOrder.status = "PAID";
        latestOrder.paidAt = new Date().toISOString();

        repo.update(latestOrder);

        return latestOrder;
    })();

    inFlightPayments.set(id, paymentPromise);

    try {
        return await paymentPromise;
    } finally {
        inFlightPayments.delete(id);
    }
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
    inFlightPayments.clear();
};