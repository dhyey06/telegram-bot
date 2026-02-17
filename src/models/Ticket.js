const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true },

  userTelegramId: Number,

  assignedAgentId: {
    type: Number,
    default: null,
  },

  status: {
    type: String,
    enum: ["open", "assigned", "closed"],
    default: "open",
  },

  issueType: {
    type: String,
    default: "GENERAL",
  },

  priority: {
    type: String,
    enum: ["HIGH", "MEDIUM", "LOW"],
    default: "LOW",
  },

  slaDeadline: Date,

  lastActivityAt: {
    type: Date,
    default: Date.now,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  closedAt: Date,
});

module.exports =
  mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);
