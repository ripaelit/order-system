const service = require("../services/orderService");

exports.createOrder = (req, res) => {
    try {
        const order = service.createOrder(req.body);
        res.json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getOrders = (req, res) => {
    res.json(service.getOrders());
};

exports.updateOrder = (req, res) => {
    try {
        const order = service.updateOrder(req.params.id, req.body);
        res.json(order);
    } catch (error) {
        const statusCode = error.message === "order not found" ? 404 : 400;
        res.status(statusCode).json({ error: error.message });
    }
};

exports.payOrder = async (req, res) => {
    const order = await service.payOrder(req.params.id);
    res.json(order);
};

exports.updateStatus = (req, res) => {
    const order = service.updateStatus(req.params.id, req.body.status);
    res.json(order);
};