/**
 * whatsapp.js – Manages WhatsApp message sending & conversation sessions.
 * Uses Twilio to send messages back to the student.
 * Keeps an in-memory session store (per phone number) for context.
 */

const twilio = require("twilio");
const { getAIReply } = require("./ai");
const { saveLead, updateLead } = require("./leads");
const { scheduleFollowUp } = require("./followup");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// In-memory conversation store: { phoneNumber: [{role, content}] }
// For production, replace with a database like Redis or MongoDB
const sessions = {};

/**
 * Called when a new WhatsApp message arrives.
 * @param {string} from - Twilio "From" field e.g. "whatsapp:+91..."
 * @param {string} messageText - The student's message
 */
async function handleIncomingMessage(from, messageText) {
  // 1. Get or start a conversation session
  if (!sessions[from]) {
    sessions[from] = [];
    console.log(`🆕 New conversation started with ${from}`);
  }

  // 2. Add student's message to history
  sessions[from].push({ role: "user", content: messageText });

  // 3. Ask Claude for a reply
  const {
    replyText,
    intent,
    capturedName,
    capturedCourse,
    sendBrochure,
    scheduleFollowup,
  } = await getAIReply(sessions[from]);

  // 4. Add assistant reply to session history (for context in next message)
  sessions[from].push({ role: "assistant", content: replyText });

  // Limit history to last 20 messages to avoid token overflow
  if (sessions[from].length > 20) {
    sessions[from] = sessions[from].slice(-20);
  }

  // 5. Save or update lead in our database
  const phoneNumber = from.replace("whatsapp:", "");
  saveLead({
    phone: phoneNumber,
    name: capturedName,
    course: capturedCourse,
    intent,
    lastMessage: messageText,
    timestamp: new Date().toISOString(),
  });

  // 6. Send the reply back on WhatsApp
  await sendWhatsAppMessage(from, replyText);

  // 7. Optionally send a brochure link
  if (sendBrochure && capturedCourse) {
    const brochureLink = getBrochureLink(capturedCourse);
    if (brochureLink) {
      await sendWhatsAppMessage(
        from,
        `📄 Here's the brochure for *${capturedCourse}*:\n${brochureLink}`
      );
    }
  }

  // 8. Schedule a follow-up if needed
  if (scheduleFollowup) {
    scheduleFollowUp(from, capturedName, capturedCourse);
  }
}

/**
 * Sends a WhatsApp message via Twilio.
 */
async function sendWhatsAppMessage(to, body) {
  try {
    await client.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to,
      body,
    });
    console.log(`✅ Reply sent to ${to}`);
  } catch (err) {
    console.error(`❌ Failed to send message to ${to}:`, err.message);
  }
}

/**
 * Returns a brochure PDF/link for a given course name.
 * In production, this would look up a database.
 */
function getBrochureLink(courseName) {
  const brochures = {
    "Full Stack Web Development": "https://brightpath.example.com/brochures/fullstack.pdf",
    "Data Science & AI": "https://brightpath.example.com/brochures/datascience.pdf",
    "Digital Marketing": "https://brightpath.example.com/brochures/digitalmarketing.pdf",
    "UI/UX Design": "https://brightpath.example.com/brochures/uiux.pdf",
  };
  // Case-insensitive match
  const key = Object.keys(brochures).find((k) =>
    k.toLowerCase().includes(courseName.toLowerCase())
  );
  return key ? brochures[key] : null;
}

module.exports = { handleIncomingMessage, sendWhatsAppMessage };
