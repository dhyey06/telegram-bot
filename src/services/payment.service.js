const Order = require("../models/Order");

// ===============================
// GET PAYMENT STATUS
// ===============================
async function getPaymentStatus(orderId) {
  try {
    const order = await Order.findOne({ orderId });

    if (!order) return null;

    return {
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
      amount: order.price,
    };
  } catch (err) {
    console.error("Payment Status Error:", err);
    return null;
  }
}

// ===============================
// RETRY PAYMENT (DEMO)
// ===============================
async function retryPayment(orderId) {
  try {
    const order = await Order.findOne({ orderId });
    if (!order) return null;

    // simulate retry success
    order.paymentStatus = "paid";
    await order.save();

    return order;
  } catch (err) {
    return null;
  }
}

// ===============================
// REFUND PAYMENT (DEMO)
// ===============================
async function refundPayment(orderId) {
  try {
    const order = await Order.findOne({ orderId });
    if (!order) return null;

    if (order.paymentStatus !== "paid") return "not_paid";

    order.paymentStatus = "refunded";
    order.status = "cancelled";

    await order.save();

    return order;
  } catch (err) {
    return null;
  }
}

module.exports = {
  getPaymentStatus,
  retryPayment,
  refundPayment,
};
