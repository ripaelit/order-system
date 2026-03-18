let orders = [];

exports.save = (order) => {
    orders.push(order);
};

exports.findAll = () => {
    return orders.slice();
};

exports.findById = (id) => {
    return orders.find(o => o.id == id);
};

exports.update = (order) => {
    const index = orders.findIndex(o => o.id == order.id);
    orders[index] = order;
};

exports.reset = () => {
    orders = [];
};