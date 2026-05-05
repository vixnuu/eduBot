/**
 * ai.js – The brain of the assistant.
 * Sends the student's conversation history to Groq API and
 * gets back a structured response: reply text + any captured lead data.
 */

const Groq = require("groq-sdk");
const { getCourseInfo } = require("./courses"); // ← Fix 2: import first

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Built fresh each time so course info is always loaded
function buildSystemPrompt() {
  return `
You are EduBot, a friendly and helpful admissions assistant for BrightPath Academy.
Your job is to:
1. Answer questions about our courses, fees, schedules, and eligibility
2. Capture interested students' details (name, phone if not already known, course interest)
3. Share relevant brochure links or next steps
4. Schedule a follow-up call if the student is interested

Always be warm, clear, and concise. Use simple language.
When a student seems interested in enrolling, ask for their name and preferred course.

---
COURSE INFORMATION:
${getCourseInfo()}
---

At the END of every reply, output a JSON block (in a code block) like this so the system can capture leads:
\`\`\`json
{
  "intent": "enquiry | interested | wants_brochure | wants_callback | unrelated",
  "captured_name": "Student Name or null",
  "captured_course": "Course name or null",
  "send_brochure": true or false,
  "schedule_followup": true or false
}
\`\`\`
Only include the JSON block, the student will not see it.
`;
}

/**
 * Gets a reply from Groq given the conversation history.
 * @param {Array} history - Array of {role, content} objects
 * @returns {Object} { replyText, intent, capturedName, capturedCourse, sendBrochure, scheduleFollowup }
 */
async function getAIReply(history) {
  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_tokens: 1024,
    messages: [
      { role: "system", content: buildSystemPrompt() }, // ← Fix 1: system goes here
      ...history,
    ],
  });

  const fullText = response.choices[0].message.content;

  // Split the visible reply from the hidden JSON block
  const jsonMatch = fullText.match(/```json\s*([\s\S]*?)```/);
  const replyText = fullText.replace(/```json[\s\S]*?```/g, "").trim();

  let metadata = {
    intent: "enquiry",
    captured_name: null,
    captured_course: null,
    send_brochure: false,
    schedule_followup: false,
  };

  if (jsonMatch) {
    try {
      metadata = JSON.parse(jsonMatch[1]);
    } catch (e) {
      console.warn("Could not parse AI metadata JSON:", e.message);
    }
  }

  return {
    replyText,
    intent: metadata.intent,
    capturedName: metadata.captured_name,
    capturedCourse: metadata.captured_course,
    sendBrochure: metadata.send_brochure,
    scheduleFollowup: metadata.schedule_followup,
  };
}

module.exports = { getAIReply };