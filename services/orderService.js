const repo = require("../repository/orderRepository");
const calc = require("../utils/priceCalculator");

exports.createOrder = (data) => {

    const total = calc.calculateTotal(data.items, data.discount);

    const order = {
        id: Date.now(),
        items: data.items,
        discount: data.discount,
        total: total,
        status: "CREATED"
    };

    repo.save(order);
    return order;
};

exports.getOrders = () => {
    return repo.findAll();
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

    order.status = status;

    repo.update(order);

    return order;
};

function fakePayment() {
    return new Promise(resolve => setTimeout(resolve, 1000));
}