/**
 * QuAnHack Internship – Educational Enquiry Assistant
 * Main server: receives WhatsApp messages via Twilio webhook,
 * passes them to the AI engine, saves leads, sends replies.
 */
require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const { handleIncomingMessage } = require("./whatsapp");
const { getLeads } = require("./leads");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static("public"));

// ─── WhatsApp Webhook (Twilio sends POST here on every new message) ───────────
app.post("/webhook", async (req, res) => {
  try {
    const from = req.body.From;     // e.g. "whatsapp:+919876543210"
    const body = req.body.Body;     // The student's message text

    console.log(`📩 Message from ${from}: ${body}`);

    await handleIncomingMessage(from, body);

    // Twilio expects a 200 OK with empty TwiML
    res.set("Content-Type", "text/xml");
    res.send("<Response></Response>");
  } catch (err) {
    console.error("Webhook error:", err);
    res.status(500).send("Error");
  }
});

// ─── Staff Dashboard API ───────────────────────────────────────────────────────
app.get("/api/leads", (req, res) => {
  res.json(getLeads());
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Edu Enquiry Assistant running on port ${PORT}`);
  console.log(`📋 Dashboard: http://localhost:${PORT}`);
  console.log(`🔗 Webhook:   http://localhost:${PORT}/webhook\n`);
});
