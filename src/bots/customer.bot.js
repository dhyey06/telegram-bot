const Ticket = require("../models/Ticket");
const Message = require("../models/Message");
const Agent = require("../models/Agent");
const User = require("../models/user");


const {
  getOrder,
  getUserOrders,
  cancelOrder,
} = require("../services/ecommerce.service");

const {
  getPaymentStatus,
  retryPayment,
  refundPayment,
} = require("../services/payment.service");

const { getTracking } = require("../services/delivery.service");

const {
  detectIssueType,
  getResolution,
} = require("../services/issueResolver.service");

const {
  getPriority,
  calculateSLA,
} = require("../services/priority.service");

const DEFAULT_AGENT_ID = process.env.AGENT_TELEGRAM_ID;

function handleCustomerUpdate(customerBot, agentBot) {
  return async (req, res) => {
    try {
      const msg = req.body.message;
      if (!msg || !msg.text) return res.sendStatus(200);

      const chatId = msg.chat.id;
      const text = msg.text.trim();

      // ================= START =================
      if (text === "/start") {
        await customerBot.sendMessage(
          chatId,
          `👋 Welcome to E-commerce Support

Commands:
/myorders
/order ORDER_ID
/track ORDER_ID
/payment ORDER_ID
/retry ORDER_ID
/refund ORDER_ID
/cancel ORDER_ID

Or type your issue.`
        );
        return res.sendStatus(200);
      }
      
      // SAVE USER IF NOT EXISTS
await User.updateOne(
  { telegramId: chatId },
  {
    telegramId: chatId,
    firstName: msg.from.first_name,
    username: msg.from.username,
  },
  { upsert: true }
);


      // ================= MY ORDERS =================
      if (text === "/myorders") {
        const orders = await getUserOrders(chatId);

        if (!orders.length) {
          await customerBot.sendMessage(chatId, "❌ No orders found.");
        } else {
          let msgText = "📦 Your Orders:\n\n";
          orders.forEach((o) => {
            msgText += `${o.id} - ${o.product} - ${o.status}\n`;
          });
          await customerBot.sendMessage(chatId, msgText);
        }
        return res.sendStatus(200);
      }

      // ================= ORDER =================
      if (text.startsWith("/order")) {
        const orderId = text.split(" ")[1];
        const order = await getOrder(orderId);

        if (!order) {
          await customerBot.sendMessage(chatId, "❌ Order not found.");
        } else {
          await customerBot.sendMessage(
            chatId,
            `📦 ${order.id}
${order.product}
${order.status}
${order.paymentStatus}`
          );
        }
        return res.sendStatus(200);
      }

      // ================= TRACK =================
      if (text.startsWith("/track")) {
        const orderId = text.split(" ")[1];
        const tracking = await getTracking(orderId);

        if (!tracking) {
          await customerBot.sendMessage(chatId, "❌ Tracking not found.");
        } else {
          await customerBot.sendMessage(
            chatId,
            `🚚 ${tracking.status}
${tracking.courier}
${tracking.location}`
          );
        }
        return res.sendStatus(200);
      }

      // ================= PAYMENT =================
      if (text.startsWith("/payment")) {
        const orderId = text.split(" ")[1];
        const payment = await getPaymentStatus(orderId);

        if (!payment) {
          await customerBot.sendMessage(chatId, "❌ Order not found.");
        } else {
          await customerBot.sendMessage(
            chatId,
            `💳 ${payment.paymentStatus} - ₹${payment.amount}`
          );
        }
        return res.sendStatus(200);
      }

      // ================= RETRY =================
      if (text.startsWith("/retry")) {
        const orderId = text.split(" ")[1];
        const result = await retryPayment(orderId);

        if (!result) {
          await customerBot.sendMessage(chatId, "❌ Order not found.");
        } else {
          await customerBot.sendMessage(chatId, `✅ Payment done`);
        }
        return res.sendStatus(200);
      }

      // ================= REFUND =================
      if (text.startsWith("/refund")) {
        const orderId = text.split(" ")[1];
        const result = await refundPayment(orderId);

        if (!result) {
          await customerBot.sendMessage(chatId, "❌ Order not found.");
        } else {
          await customerBot.sendMessage(chatId, `💰 Refund started`);
        }
        return res.sendStatus(200);
      }

      // ================= CANCEL =================
      if (text.startsWith("/cancel")) {
        const orderId = text.split(" ")[1];
        const order = await cancelOrder(orderId);

        if (!order) {
          await customerBot.sendMessage(chatId, "❌ Order not found.");
        } else {
          await customerBot.sendMessage(chatId, `❌ Order cancelled`);
        }
        return res.sendStatus(200);
      }

      // ================= ISSUE + PRIORITY =================
      const issueType = detectIssueType(text);
      const resolution = getResolution(issueType);

      if (resolution) {
        await customerBot.sendMessage(chatId, resolution);
      }

      const priority = getPriority(issueType);
      const slaDeadline = calculateSLA(priority);

      // ================= TICKET =================
      let ticket = await Ticket.findOne({
        userTelegramId: chatId,
        status: { $ne: "closed" },
      });

      if (!ticket) {
        const count = await Ticket.countDocuments();
        const ticketId = "T" + (1000 + count + 1);

        ticket = await Ticket.create({
          ticketId,
          userTelegramId: chatId,
          status: "assigned",
          assignedAgentId: DEFAULT_AGENT_ID,
          issueType,
          priority,
          slaDeadline,
          lastActivityAt: new Date(),
        });

        await customerBot.sendMessage(
          chatId,
          `🎫 Ticket ${ticket.ticketId} created (Priority: ${priority})`
        );

        await agentBot.sendMessage(
          DEFAULT_AGENT_ID,
          `🆕 ${ticket.ticketId}
${issueType}
Priority: ${priority}
User: ${chatId}
${text}`
        );
      } else {
        await customerBot.sendMessage(chatId, `📩 Added to ${ticket.ticketId}`);
      }

      await Message.create({
        ticketId: ticket.ticketId,
        sender: "user",
        text,
      });

      ticket.lastActivityAt = new Date();
      await ticket.save();

      return res.sendStatus(200);
    } catch (err) {
      console.error(err);
      return res.sendStatus(500);
    }
  };
}

module.exports = handleCustomerUpdate;
