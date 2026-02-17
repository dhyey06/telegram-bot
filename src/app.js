require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const TelegramBot = require("node-telegram-bot-api");

const connectDB = require("./config/db");
const handleCustomerUpdate = require("./bots/customer.bot");
const handleAgentUpdate = require("./bots/agent.bot");
const autoCloseTickets = require("./services/ticket.autoClose.service");

// ======================
// TOKENS
// ======================
const CUSTOMER_BOT_TOKEN = process.env.CUSTOMER_BOT_TOKEN;
const AGENT_BOT_TOKEN = process.env.AGENT_BOT_TOKEN;

// ======================
// START SERVER
// ======================
async function start() {
  try {
    // connect database
    await connectDB();

    const app = express();
    app.use(bodyParser.json());

    // ======================
    // CREATE TELEGRAM BOTS
    // ======================
    const customerBot = new TelegramBot(CUSTOMER_BOT_TOKEN);
    const agentBot = new TelegramBot(AGENT_BOT_TOKEN);

    const BASE_URL = process.env.WEBHOOK_BASE_URL;

    // ======================
    // SET WEBHOOKS
    // ======================
    await customerBot.setWebHook(`${BASE_URL}/webhook/customer`);
    await agentBot.setWebHook(`${BASE_URL}/webhook/agent`);

    console.log("Customer Webhook:", `${BASE_URL}/webhook/customer`);
    console.log("Agent Webhook:", `${BASE_URL}/webhook/agent`);

    // ============================================================
    // 🟢 CUSTOMER BOT COMMAND MENU (VISIBLE IN TELEGRAM)
    // ============================================================
    await customerBot.setMyCommands(
      [
        { command: "start", description: "Start support bot" },
        { command: "myorders", description: "View your orders" },
        { command: "order", description: "View order details (Usage: /order ORD1001)" },
        { command: "track", description: "Track your order (Usage: /track ORD1001)" },
        { command: "payment", description: "Check payment status (Usage: /payment ORD1001)" },
        { command: "retry", description: "Retry payment (Usage: /retry ORD1001)" },
        { command: "refund", description: "Request refund (Usage: /refund ORD1001)" },
        { command: "cancel", description: "Cancel order (Usage: /cancel ORD1001)" }
      ],
      {
        scope: { type: "all_private_chats" }
      }
    );

    // ============================================================
    // 🔵 AGENT BOT COMMAND MENU
    // ============================================================
    await agentBot.setMyCommands(
      [
        { command: "mytickets", description: "View assigned & unassigned tickets" },
        { command: "assign", description: "Assign ticket (Usage: /assign T1001)" },
        { command: "reply", description: "Reply to ticket (Usage: /reply T1001 message)" },
        { command: "close", description: "Close ticket (Usage: /close T1001)" },
        { command: "reopen", description: "Reopen ticket (Usage: /reopen T1001)" },
        { command: "history", description: "View ticket history (Usage: /history T1001)" }
      ],
      {
        scope: { type: "all_private_chats" }
      }
    );

    console.log("✅ Telegram command menus configured");

    // ======================
    // WEBHOOK ROUTES
    // ======================
    app.post("/webhook/customer", handleCustomerUpdate(customerBot, agentBot));
    app.post("/webhook/agent", handleAgentUpdate(agentBot, customerBot));

    // ======================
    // HEALTH ROUTE
    // ======================
    app.get("/", (req, res) => {
      res.send("Telegram Support System Running");
    });

    // ======================
    // AUTO CLOSE TICKETS
    // ======================
    setInterval(() => {
      autoCloseTickets(customerBot);
    }, 60 * 1000); // every 1 minute

    // ======================
    // START EXPRESS SERVER
    // ======================
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("❌ Server Error:", err);
  }
}

start();
