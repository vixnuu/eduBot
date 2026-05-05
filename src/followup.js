/**
 * followup.js – Schedules follow-up messages to interested students.
 * After a set delay (e.g. 24 hours), sends a reminder WhatsApp message.
 *
 * For production: use a proper job queue like Bull (Redis-based) or
 * a cron service like node-cron or an external scheduler.
 */

const { updateLead } = require("./leads");

// We import lazily to avoid circular dependency
// (whatsapp.js → followup.js → whatsapp.js)
function getSender() {
  return require("./whatsapp").sendWhatsAppMessage;
}

/**
 * Schedules a follow-up message for a lead.
 * @param {string} to      - WhatsApp number e.g. "whatsapp:+91..."
 * @param {string} name    - Student's name (optional)
 * @param {string} course  - Course they showed interest in (optional)
 */
function scheduleFollowUp(to, name, course) {
  const delayMs = parseInt(process.env.FOLLOWUP_DELAY_MS) || 24 * 60 * 60 * 1000; // 24 hours default
  const nameStr = name ? `*${name}*` : "there";
  const courseStr = course ? `*${course}*` : "the course";

  console.log(`⏰ Follow-up scheduled for ${to} in ${delayMs / 3600000} hours`);

  setTimeout(async () => {
    const message =
      `👋 Hi ${nameStr}! This is EduBot from BrightPath Academy.\n\n` +
      `Just checking in — were you able to look into ${courseStr}? ` +
      `Our next batch is filling up fast! 🎓\n\n` +
      `Reply *YES* if you'd like us to call you, or ask any questions you have.`;

    try {
      const send = getSender();
      await send(to, message);
      console.log(`✅ Follow-up sent to ${to}`);
      updateLead(to.replace("whatsapp:", ""), { followedUp: true });
    } catch (err) {
      console.error(`❌ Follow-up failed for ${to}:`, err.message);
    }
  }, delayMs);
}

module.exports = { scheduleFollowUp };
