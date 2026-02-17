const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  ticketId: String,
  sender: {
    type: String,
    enum: ["user", "agent"],
  },
  text: String,
  timestamp: { type: Date, default: Date.now },
});

// ✅ Prevent OverwriteModelError
module.exports =
  mongoose.models.Message || mongoose.model("Message", messageSchema);
