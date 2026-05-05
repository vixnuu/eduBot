# 🎓 EduBot – AI WhatsApp Enquiry Assistant
### QuAnHack Internship Challenge · Educational Institutions Track

An end-to-end AI-powered WhatsApp bot that handles student enquiries, shares course details, captures leads, and schedules follow-ups — all automatically.

---

## 🔷 Architecture

```
Student on WhatsApp
        │
        ▼ (message)
 Twilio Webhook  ──►  Express Server  ──►  Claude AI (Anthropic)
                                                  │
              ┌───────────────────────────────────┤
              ▼               ▼                   ▼
      WhatsApp Reply    Lead Captured      Brochure Link Sent
              │               │
              └───────►  Follow-up Scheduler  ──►  Reminder (24h later)
                                │
                                ▼
                        Staff Dashboard (web UI)
```

**Flow in plain words:**
1. Student sends a WhatsApp message (e.g. "What are your Python courses?")
2. Twilio receives it and forwards to our `/webhook` endpoint
3. Claude AI understands the question, looks up course info, generates a reply
4. Reply is sent back to the student via WhatsApp
5. If the student seems interested, their details are saved as a lead
6. A follow-up WhatsApp message is scheduled for 24 hours later
7. Staff can view all leads on a web dashboard

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| WhatsApp Messaging | Twilio WhatsApp API |
| AI Engine | Anthropic Claude API |
| Backend | Node.js + Express |
| Lead Storage | JSON file (swap for MongoDB in production) |
| Frontend | Vanilla HTML/CSS dashboard |

---

## 📁 Project Structure

```
quanhack-edu-assistant/
├── src/
│   ├── server.js      ← Express server, webhook endpoint, dashboard API
│   ├── ai.js          ← Claude AI integration, intent detection
│   ├── whatsapp.js    ← Message handling, session management
│   ├── courses.js     ← Course catalog (edit this to add your courses)
│   ├── leads.js       ← Lead save/update/retrieve
│   └── followup.js    ← Timed follow-up message scheduler
├── public/
│   └── index.html     ← Staff dashboard (live lead table, auto-refreshes)
├── data/
│   └── leads.json     ← Auto-created; stores all lead records
├── .env.example       ← Copy to .env and fill in your keys
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Twilio account](https://www.twilio.com) (free trial works)
- An [Anthropic API key](https://console.anthropic.com)
- [ngrok](https://ngrok.com) (to expose your local server to Twilio during development)

### Step 1 – Clone and install

```bash
git clone https://github.com/your-username/quanhack-edu-assistant.git
cd quanhack-edu-assistant
npm install
```

### Step 2 – Configure environment variables

```bash
cp .env.example .env
# Now open .env and fill in your API keys
```

### Step 3 – Set up Twilio WhatsApp Sandbox

1. Go to [Twilio Console → Messaging → WhatsApp Sandbox](https://console.twilio.com/us1/develop/sms/settings/whatsapp-sandbox)
2. Note your sandbox number (e.g. `+14155238886`)
3. To test: send `join <your-sandbox-keyword>` from your phone to that number

### Step 4 – Start the server

```bash
npm start
# or for auto-reload during development:
npm run dev
```

### Step 5 – Expose with ngrok

```bash
ngrok http 3000
# Copy the https URL, e.g. https://abc123.ngrok.io
```

### Step 6 – Set the Twilio Webhook

In Twilio Console → WhatsApp Sandbox settings, set:
- **When a message comes in:** `https://abc123.ngrok.io/webhook` (POST)

### Step 7 – Test it!

Send a WhatsApp message to your Twilio sandbox number. Try:
- "What courses do you offer?"
- "How much does Data Science cost?"
- "I want to join Full Stack Development"
- "Can you send me the brochure?"

### Step 8 – View the Dashboard

Open `http://localhost:3000` in your browser to see all captured leads.

---

## 💬 Sample Conversation

```
Student: Hi, what courses do you offer?

EduBot:  Hi there! 👋 Welcome to BrightPath Academy!
         We currently offer 4 programs:
         1. Full Stack Web Development (6 months, ₹45,000)
         2. Data Science & AI (8 months, ₹60,000)
         3. Digital Marketing (3 months, ₹20,000)
         4. UI/UX Design (4 months, ₹30,000)
         Which area interests you most? 😊

Student: Tell me more about Data Science

EduBot:  Great choice! 🤖 Our Data Science & AI program covers:
         Python, Machine Learning, Deep Learning, and real-world projects.
         Duration: 8 months | Fee: ₹60,000 | Next batch: 1 July 2026
         EMI options are available. Would you like me to send you the brochure?

Student: Yes please! My name is Arjun.

EduBot:  Thanks Arjun! Here's the brochure for Data Science & AI 📄
         [brochure link]
         Would you like us to call you to discuss further?

         [24 hours later, automatic follow-up:]
EduBot:  👋 Hi Arjun! Just checking in about Data Science & AI...
         Our July batch is filling up fast! Reply YES for a callback.
```

---

## 🔧 Customisation

- **Add/change courses:** Edit `src/courses.js`
- **Change follow-up timing:** Set `FOLLOWUP_DELAY_MS` in `.env`
- **Change bot personality/name:** Edit the `SYSTEM_PROMPT` in `src/ai.js`
- **Add more brochure links:** Edit the `getBrochureLink()` function in `src/whatsapp.js`
- **Production database:** Replace `src/leads.js` with MongoDB or Firebase calls

---

## 📋 Workflow Summary (Input → Process → Output)

| Stage | What happens |
|---|---|
| **Input** | Student sends WhatsApp message |
| **Receive** | Twilio webhook → Express server |
| **Understand** | Claude AI detects intent (enquiry / interested / wants brochure) |
| **Respond** | AI generates natural language reply using course knowledge base |
| **Capture** | Name, phone, course interest saved to leads database |
| **Share** | Brochure PDF link sent if requested |
| **Follow up** | Reminder message scheduled (24h delay) |
| **Output** | Reply sent to student; lead visible on staff dashboard |

---

## 👤 Submission

Built for the **QuAnHack Internship Challenge – Educational Institutions Track**  
Candidate: [Your Name]  
Submission Date: May 2026






Ctrl + C
node src/server.js

ngrok http 3000