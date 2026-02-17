const User = require("../models/user");

async function registerRecipient(chat) {
  const { id, username, type } = chat;

  let recipientType = null;

  if (type === "private") recipientType = "user";
  if (type === "group" || type === "supergroup") recipientType = "group";
  if (type === "channel") recipientType = "channel";

  if (!recipientType) return;

  await User.findOneAndUpdate(
    { telegramId: id },
    {
      telegramId: id,
      username: username || "N/A",
      type: recipientType,
    },
    { upsert: true }
  );
}

module.exports = { registerRecipient };
