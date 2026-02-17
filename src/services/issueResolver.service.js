// ==============================
// ISSUE DETECTION + RESOLUTION
// ==============================

function detectIssueType(message) {
  const msg = message.toLowerCase();

  if (msg.includes("payment failed") || msg.includes("transaction failed")) {
    return "PAYMENT_FAILED";
  }

  if (msg.includes("refund") || msg.includes("money back")) {
    return "REFUND_REQUEST";
  }

  if (msg.includes("cancel")) {
    return "ORDER_CANCEL";
  }

  if (msg.includes("late") || msg.includes("delay") || msg.includes("not delivered")) {
    return "DELIVERY_DELAY";
  }

  if (msg.includes("wrong item") || msg.includes("damaged") || msg.includes("defective")) {
    return "WRONG_PRODUCT";
  }

  if (msg.includes("where is my order") || msg.includes("track order")) {
    return "TRACK_ORDER";
  }

  return "GENERAL";
}

// ==============================
// RESOLUTION RESPONSES
// ==============================

function getResolution(issueType, data = {}) {
  switch (issueType) {
    case "PAYMENT_FAILED":
      return "⚠️ Your payment seems to have failed.\nYou can retry using /retry ORDER_ID.";

    case "REFUND_REQUEST":
      return "💰 Refund requests are processed within 5-7 working days after approval.";

    case "ORDER_CANCEL":
      return "❌ You can cancel your order using /cancel ORDER_ID before it is shipped.";

    case "DELIVERY_DELAY":
      return "🚚 Your order may be delayed due to logistics.\nYou can track it using /track ORDER_ID.";

    case "WRONG_PRODUCT":
      return "📦 Sorry for the inconvenience.\nPlease share product image and order ID. Our agent will assist you.";

    case "TRACK_ORDER":
      return "🔎 You can track your order using /track ORDER_ID.";

    default:
      return null;
  }
}

module.exports = {
  detectIssueType,
  getResolution,
};
