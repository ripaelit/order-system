const service = require("../services/orderService");

function handleControllerError(res, error) {
    res.status(error.statusCode || 500).json({ error: error.message || "Internal Server Error" });
}

exports.createOrder = (req, res) => {
    try {
        const order = service.createOrder(req.body);
        res.status(201).json(order);
    } catch (error) {
        handleControllerError(res, error);
    }
};

exports.getOrders = (req, res) => {
    try {
        const result = service.getOrders(req.query);
        res.json(result);
    } catch (error) {
        handleControllerError(res, error);
    }
};

exports.updateOrder = (req, res) => {
    try {
        const order = service.updateOrder(req.params.id, req.body);
        res.json(order);
    } catch (error) {
        handleControllerError(res, error);
    }
};

exports.payOrder = async (req, res) => {
    try {
        const order = await service.payOrder(req.params.id);
        res.json(order);
    } catch (error) {
        handleControllerError(res, error);
    }
};

exports.updateStatus = (req, res) => {
    try {
        const nextStatus = req.body ? req.body.status : undefined;
        const order = service.updateStatus(req.params.id, nextStatus);
        res.json(order);
    } catch (error) {
        handleControllerError(res, error);
    }
};