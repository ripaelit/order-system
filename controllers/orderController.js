const service = require("../services/orderService");

exports.createOrder = (req, res) => {
    const order = service.createOrder(req.body);
    res.json(order);
};

exports.getOrders = (req, res) => {
    res.json(service.getOrders());
};

exports.payOrder = async (req, res) => {
    const order = await service.payOrder(req.params.id);
    res.json(order);
};

exports.updateStatus = (req, res) => {
    const order = service.updateStatus(req.params.id, req.body.status);
    res.json(order);
};