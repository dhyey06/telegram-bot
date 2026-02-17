const mongoose = require("mongoose");

const agentSchema = new mongoose.Schema({
  telegramId: { type: Number, unique: true },
  name: String,
  employeeId: String,

  role: {
    type: String,
    enum: ["admin", "support", "viewer"],
    default: "support",
  },

  active: { type: Boolean, default: true },

  createdAt: { type: Date, default: Date.now },
});

module.exports =
  mongoose.models.Agent || mongoose.model("Agent", agentSchema);
