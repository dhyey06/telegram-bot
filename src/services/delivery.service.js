const Order = require("../models/Order");

// =============================
// GET DELIVERY TRACKING
// =============================
async function getTracking(orderId) {
  try {
    const order = await Order.findOne({ orderId });

    if (!order) return null;

    return {
      orderId: order.orderId,
      status: order.status,
      trackingId: order.trackingId,
      courier: order.courier,
      estimatedDelivery: order.estimatedDelivery,
      location: order.currentLocation,
    };
  } catch (err) {
    console.error("Tracking Error:", err);
    return null;
  }
}

module.exports = {
  getTracking,
};
