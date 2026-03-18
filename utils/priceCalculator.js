function validateItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("items must be a non-empty array");
    }

    items.forEach((item, index) => {
        if (typeof item !== "object" || item === null) {
            throw new Error(`items[${index}] must be an object`);
        }

        if (!Number.isFinite(item.price) || item.price < 0) {
            throw new Error(`items[${index}].price must be a non-negative number`);
        }

        if (!Number.isInteger(item.qty) || item.qty <= 0) {
            throw new Error(`items[${index}].qty must be a positive integer`);
        }
    });
}

exports.calculateTotal = (items, discount = 0) => {
    validateItems(items);

    if (!Number.isFinite(discount) || discount < 0) {
        throw new Error("discount must be a non-negative number");
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const total = subtotal - discount;

    return total < 0 ? 0 : total;
};