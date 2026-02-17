const User = require("../models/user");

async function broadcastMessage(bot, message) {
  const users = await User.find({});

  let success = 0;
  let failed = 0;

  for (const user of users) {
    try {
      await bot.sendMessage(user.telegramId, message);
      success++;
    } catch (err) {
      failed++;
    }
  }

  return { success, failed };
}

module.exports = { broadcastMessage };
