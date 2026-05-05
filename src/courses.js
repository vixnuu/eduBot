/**
 * courses.js – The course catalog for BrightPath Academy.
 * The AI reads this to answer student questions accurately.
 * Update this file to change what the bot knows about your courses.
 */

const courses = [
  {
    name: "Full Stack Web Development",
    duration: "6 months",
    fee: "₹45,000",
    schedule: "Weekdays 6–8 PM / Weekend batches available",
    eligibility: "10+2 or any graduate. No prior coding needed.",
    highlights: [
      "HTML, CSS, JavaScript, React, Node.js",
      "Real-world projects + internship",
      "Job placement assistance",
      "EMI options available",
    ],
    nextBatch: "15 June 2026",
  },
  {
    name: "Data Science & AI",
    duration: "8 months",
    fee: "₹60,000",
    schedule: "Weekend batches (Sat & Sun 9 AM–1 PM)",
    eligibility: "Graduate in any field. Basic math knowledge helpful.",
    highlights: [
      "Python, Machine Learning, Deep Learning",
      "Real datasets and case studies",
      "Capstone project",
      "Placement support",
    ],
    nextBatch: "1 July 2026",
  },
  {
    name: "Digital Marketing",
    duration: "3 months",
    fee: "₹20,000",
    schedule: "Weekdays 7–9 PM / Weekend option available",
    eligibility: "Open to all. No technical background needed.",
    highlights: [
      "SEO, SEM, Social Media, Email Marketing",
      "Google & Meta Ads certification prep",
      "Live campaigns on real budgets",
      "Freelance career guidance",
    ],
    nextBatch: "10 June 2026",
  },
  {
    name: "UI/UX Design",
    duration: "4 months",
    fee: "₹30,000",
    schedule: "Flexible online batches",
    eligibility: "Anyone with an eye for design. No degree required.",
    highlights: [
      "Figma, Adobe XD, Prototyping",
      "User research & wireframing",
      "Portfolio-ready projects",
      "Industry mentor sessions",
    ],
    nextBatch: "20 June 2026",
  },
];

/**
 * Returns a formatted string describing all courses.
 * This is injected into the AI system prompt so Claude can answer questions.
 */
function getCourseInfo() {
  return courses
    .map(
      (c) => `
COURSE: ${c.name}
  Duration:    ${c.duration}
  Fee:         ${c.fee}
  Schedule:    ${c.schedule}
  Eligibility: ${c.eligibility}
  Next Batch:  ${c.nextBatch}
  Highlights:  ${c.highlights.join(", ")}
`
    )
    .join("\n");
}

module.exports = { courses, getCourseInfo };
