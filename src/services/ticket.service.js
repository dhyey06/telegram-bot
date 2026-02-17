class TicketService {
  constructor() {
    this.tickets = {};
    this.counter = 1000;
  }

  create(chatId, message) {
    this.counter++;
    const ticketId = "T" + this.counter;

    this.tickets[ticketId] = {
      chatId,
      messages: [{ from: "user", text: message }],
      status: "open",
    };

    return ticketId;
  }

  findOpenByChat(chatId) {
    return Object.keys(this.tickets).find(
      (id) =>
        this.tickets[id].chatId === chatId &&
        this.tickets[id].status === "open"
    );
  }

  addMessage(ticketId, from, text) {
    this.tickets[ticketId].messages.push({ from, text });
  }

  get(ticketId) {
    return this.tickets[ticketId];
  }
}

module.exports = new TicketService();
