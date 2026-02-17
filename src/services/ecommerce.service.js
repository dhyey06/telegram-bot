const Order = require("../models/Order");

// =============================
// GET ORDER DETAILS
// =============================
async function getOrder(orderId) {
  try {
    const order = await Order.findOne({ orderId });

    if (!order) return null;

    return {
      id: order.orderId,
      product: order.productName,
      status: order.status,
      paymentStatus: order.paymentStatus,
      price: order.price,
    };
  } catch (err) {
    console.error("Order Fetch Error:", err);
    return null;
  }
}

// =============================
// GET ALL ORDERS FOR USER
// =============================
async function getUserOrders(telegramId) {
  try {
    const orders = await Order.find({
      userTelegramId: telegramId,
    }).sort({ createdAt: -1 });

    return orders.map((o) => ({
      id: o.orderId,
      product: o.productName,
      status: o.status,
    }));
  } catch (err) {
    return [];
  }
}

// =============================
// CANCEL ORDER (DEMO PURPOSE)
// =============================
async function cancelOrder(orderId) {
  try {
    const order = await Order.findOne({ orderId });

    if (!order) return null;

    order.status = "cancelled";
    order.paymentStatus = "refunded";

    await order.save();

    return order;
  } catch (err) {
    return null;
  }
}

module.exports = {
  getOrder,
  getUserOrders,
  cancelOrder,
};
