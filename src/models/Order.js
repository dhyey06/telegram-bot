const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },

  userTelegramId: Number,

  productName: String,

  status: {
    type: String,
    enum: ["processing", "shipped", "out_for_delivery", "delivered", "cancelled"],
    default: "processing",
  },

  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed", "refunded"],
    default: "pending",
  },

  // 🚚 Delivery Tracking Fields
  trackingId: String,
  courier: String,
  estimatedDelivery: Date,
  currentLocation: String,

  price: Number,

  createdAt: { type: Date, default: Date.now },
});

module.exports =
  mongoose.models.Order || mongoose.model("Order", orderSchema);
