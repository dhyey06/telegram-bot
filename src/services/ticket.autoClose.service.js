const Ticket = require("../models/Ticket");

async function autoCloseTickets(customerBot) {
  try {
    const now = new Date();

    // ⏱ For demo use 2 minutes (you can change to 30 later)
    const INACTIVE_LIMIT_MINUTES = 2;

    const inactiveTime = new Date(
      now.getTime() - INACTIVE_LIMIT_MINUTES * 60 * 1000
    );

    // find inactive tickets
    const tickets = await Ticket.find({
      status: { $ne: "closed" },
      lastActivityAt: { $lt: inactiveTime },
    });

    for (const ticket of tickets) {
      ticket.status = "closed";
      ticket.closedAt = new Date();
      await ticket.save();

      // notify user
      await customerBot.sendMessage(
        ticket.userTelegramId,
        `🔒 Your ticket ${ticket.ticketId} has been automatically closed due to inactivity.\nIf you still need help, send a new message.`
      );
    }

    if (tickets.length > 0) {
      console.log(`Auto-closed ${tickets.length} tickets`);
    }
  } catch (err) {
    console.error("AutoClose Error:", err);
  }
}

module.exports = autoCloseTickets;
