const Ticket = require("../models/Ticket");
const Message = require("../models/Message");
const Agent = require("../models/Agent");

function handleAgentUpdate(bot, customerBot) {
  return async (req, res) => {
    try {
      const msg = req.body.message;
      if (!msg || !msg.text) return res.sendStatus(200);

      const chatId = msg.chat.id;
      const text = msg.text.trim();

      // ================= AUTH =================
      const agent = await Agent.findOne({
        telegramId: chatId,
        active: true,
      });

      if (!agent || agent.role === "viewer") {
        await bot.sendMessage(chatId, "❌ Unauthorized agent");
        return res.sendStatus(200);
      }

      // ============================================================
      // 🆕 QUEUE (NEW FEATURE - PRIORITY BASED VIEW)
      // ============================================================
      if (text === "/queue") {
        const tickets = await Ticket.find({
          status: { $ne: "closed" },
        }).sort({ priority: 1, createdAt: 1 });

        let high = "🔥 HIGH\n";
        let medium = "\n🟡 MEDIUM\n";
        let low = "\n🟢 LOW\n";

        tickets.forEach((t) => {
          const line = `${t.ticketId} - ${t.issueType}\n`;

          if (t.priority === "HIGH") high += line;
          else if (t.priority === "MEDIUM") medium += line;
          else low += line;
        });

        await bot.sendMessage(chatId, high + medium + low);
        return res.sendStatus(200);
      }

      const { broadcastMessage } = require("../services/broadcast.service");

// ================= BROADCAST =================
if (text.startsWith("/broadcast")) {
  const message = text.replace("/broadcast", "").trim();

  if (!message) {
    await bot.sendMessage(chatId, "Usage: /broadcast your message");
    return res.sendStatus(200);
  }

  const result = await broadcastMessage(customerBot, message);

  await bot.sendMessage(
    chatId,
    `📢 Broadcast Sent\n\nSuccess: ${result.success}\nFailed: ${result.failed}`
  );

  return res.sendStatus(200);
}


      // ============================================================
      // MY TICKETS
      // ============================================================
      if (text === "/mytickets") {
        const assigned = await Ticket.find({
          assignedAgentId: chatId,
          status: { $ne: "closed" },
        });

        const unassigned = await Ticket.find({
          assignedAgentId: null,
          status: "open",
        });

        let out = "📌 Assigned:\n";
        if (!assigned.length) out += "None\n";
        else assigned.forEach((t) => {
          out += `${t.ticketId} (${t.priority}) - ${t.issueType}\n`;
        });

        out += "\n📂 Unassigned:\n";
        if (!unassigned.length) out += "None";
        else unassigned.forEach((t) => {
          out += `${t.ticketId} (${t.priority}) - ${t.issueType}\n`;
        });

        await bot.sendMessage(chatId, out);
        return res.sendStatus(200);
      }

      // ============================================================
      // ASSIGN
      // ============================================================
      if (text.startsWith("/assign")) {
        const ticketId = text.split(" ")[1];
        const ticket = await Ticket.findOne({ ticketId });

        if (!ticket) {
          await bot.sendMessage(chatId, "Ticket not found");
          return res.sendStatus(200);
        }

        ticket.assignedAgentId = chatId;
        ticket.status = "assigned";
        await ticket.save();

        await bot.sendMessage(chatId, `Assigned ${ticketId}`);
        return res.sendStatus(200);
      }

      // ============================================================
      // REPLY
      // ============================================================
      if (text.startsWith("/reply")) {
        const parts = text.split(" ");
        const ticketId = parts[1];
        const replyText = parts.slice(2).join(" ");

        const ticket = await Ticket.findOne({ ticketId });

        if (!ticket) {
          await bot.sendMessage(chatId, "Ticket not found");
          return res.sendStatus(200);
        }

        if (!ticket.assignedAgentId) {
          ticket.assignedAgentId = chatId;
          ticket.status = "assigned";
        }

        if (ticket.assignedAgentId !== chatId) {
          await bot.sendMessage(chatId, "Not your ticket");
          return res.sendStatus(200);
        }

        await customerBot.sendMessage(
          ticket.userTelegramId,
          `💬 Support:\n${replyText}`
        );

        await Message.create({
          ticketId,
          sender: "agent",
          text: replyText,
        });

        ticket.lastActivityAt = new Date();
        await ticket.save();

        await bot.sendMessage(chatId, "Reply sent");
        return res.sendStatus(200);
      }

      // ============================================================
      // CLOSE
      // ============================================================
      if (text.startsWith("/close")) {
        const ticketId = text.split(" ")[1];
        const ticket = await Ticket.findOne({ ticketId });

        if (!ticket) {
          await bot.sendMessage(chatId, "Ticket not found");
          return res.sendStatus(200);
        }

        ticket.status = "closed";
        ticket.closedAt = new Date();
        await ticket.save();

        await customerBot.sendMessage(
          ticket.userTelegramId,
          `🔒 Ticket ${ticket.ticketId} closed`
        );

        await bot.sendMessage(chatId, "Closed");
        return res.sendStatus(200);
      }

      return res.sendStatus(200);
    } catch (err) {
      console.error("Agent Bot Error:", err);
      return res.sendStatus(500);
    }
  };
}

module.exports = handleAgentUpdate;
