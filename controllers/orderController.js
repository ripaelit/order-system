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
    try {
        const result = service.getOrders(req.query);
        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 400).json({ error: error.message });
    }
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
    try {
        const order = await service.payOrder(req.params.id);
        res.json(order);
    } catch (error) {
        res.status(error.statusCode || 400).json({ error: error.message });
    }
};

exports.updateStatus = (req, res) => {
    try {
        const nextStatus = req.body ? req.body.status : undefined;
        const order = service.updateStatus(req.params.id, nextStatus);
        res.json(order);
    } catch (error) {
        res.status(error.statusCode || 400).json({ error: error.message });
    }
};