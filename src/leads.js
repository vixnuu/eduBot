/**
 * leads.js – Stores and retrieves student leads.
 * Uses a simple JSON file as a database.
 * For production, swap this out for MongoDB, Firebase, or any database.
 */

const fs = require("fs");
const path = require("path");

const LEADS_FILE = path.join(__dirname, "../data/leads.json");

// Make sure the data folder and file exist
function ensureFile() {
  const dir = path.dirname(LEADS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(LEADS_FILE)) fs.writeFileSync(LEADS_FILE, "[]");
}

/**
 * Loads all leads from the file.
 * @returns {Array} Array of lead objects
 */
function getLeads() {
  ensureFile();
  const raw = fs.readFileSync(LEADS_FILE, "utf-8");
  return JSON.parse(raw);
}

/**
 * Saves a new lead or updates an existing one (matched by phone number).
 * @param {Object} lead - { phone, name, course, intent, lastMessage, timestamp }
 */
function saveLead(lead) {
  ensureFile();
  const leads = getLeads();

  const existingIndex = leads.findIndex((l) => l.phone === lead.phone);

  if (existingIndex >= 0) {
    // Merge: only overwrite fields that have new values
    const existing = leads[existingIndex];
    leads[existingIndex] = {
      ...existing,
      name: lead.name || existing.name,
      course: lead.course || existing.course,
      intent: lead.intent,
      lastMessage: lead.lastMessage,
      lastSeen: lead.timestamp,
      messageCount: (existing.messageCount || 1) + 1,
    };
    console.log(`🔄 Updated lead for ${lead.phone}`);
  } else {
    // New lead
    leads.push({
      ...lead,
      firstSeen: lead.timestamp,
      lastSeen: lead.timestamp,
      messageCount: 1,
      followedUp: false,
    });
    console.log(`💾 New lead saved: ${lead.phone}`);
  }

  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
}

/**
 * Marks a lead as followed up.
 * @param {string} phone 
 */
function updateLead(phone, updates) {
  const leads = getLeads();
  const idx = leads.findIndex((l) => l.phone === phone);
  if (idx >= 0) {
    leads[idx] = { ...leads[idx], ...updates };
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
  }
}

module.exports = { getLeads, saveLead, updateLead };
