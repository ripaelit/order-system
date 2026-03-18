exports.calculateTotal = (items, discount) => {

    let total = 0;

    items.forEach(i => {
        total += i.price * i.qty;
    });

    if (discount) {
        total = total - discount;
    }

    return total;
};