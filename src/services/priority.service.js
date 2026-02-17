// =======================================
// PRIORITY + SLA SERVICE
// =======================================

// priority mapping based on issue type
function getPriority(issueType) {
  switch (issueType) {
    case "PAYMENT_FAILED":
    case "WRONG_PRODUCT":
      return "HIGH";

    case "REFUND_REQUEST":
    case "DELIVERY_DELAY":
      return "MEDIUM";

    case "ORDER_CANCEL":
    case "TRACK_ORDER":
    default:
      return "LOW";
  }
}

// SLA time in minutes
function getSLAMinutes(priority) {
  switch (priority) {
    case "HIGH":
      return 30;
    case "MEDIUM":
      return 120;
    case "LOW":
    default:
      return 360;
  }
}

// calculate SLA deadline
function calculateSLA(priority) {
  const minutes = getSLAMinutes(priority);
  const now = new Date();
  return new Date(now.getTime() + minutes * 60 * 1000);
}

module.exports = {
  getPriority,
  calculateSLA,
};
