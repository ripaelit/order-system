let orders = [];

exports.save = (order) => {
    orders.push(order);
};

exports.findAll = () => {
    return orders.slice();
};

exports.findPage = (page, limit) => {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return {
        data: orders.slice(startIndex, endIndex),
        total: orders.length
    };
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