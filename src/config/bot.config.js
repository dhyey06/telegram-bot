require("dotenv").config();

module.exports = {
  customerToken: process.env.CUSTOMER_BOT_TOKEN,
  agentToken: process.env.AGENT_BOT_TOKEN,
};
