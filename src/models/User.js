const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  telegramId: { type: Number, unique: true },
  username: String,
  type: {
    type: String,
    enum: ["user", "group", "channel"],
    default: "user",
  },
  createdAt: { type: Date, default: Date.now },
});

// ✅ Prevent OverwriteModelError
module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);
