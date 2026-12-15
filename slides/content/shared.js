/*
  SHARED CONTENT: the same on every office's TV.
  Change it here once and every office gets it on the next render.
  Facts come from choosejoymi.com (Dec 2026).

  Text in [square brackets] is a placeholder. It shows on the slide with a
  dashed underline and a DRAFT tag. Replace it (and drop the brackets)
  before the slide goes on a TV.
*/
window.SHARED = {
  brand: {
    name: "Joy Mental Health Group",
    short: "Joy",
    website: "choosejoymi.com",
    tagline: "Therapy, medication & ADHD testing"
  },

  // Seconds each slide should stay up (set the same number in the phone panel).
  secondsPerSlide: 12,

  // Hours are the same at every office (an office file can override them).
  hours: [
    ["Monday – Friday", "9 AM – 7 PM"],
    ["Saturday & Sunday", "Closed"]
  ],
  hoursNote: "By appointment",

  services: {
    title: "How we can help",
    // An office file can list the ids it offers in "services"; otherwise all show.
    items: [
      { id: "therapy",    name: "Therapy",                line: "Children, teens, college students and adults" },
      { id: "adhd",       name: "ADHD testing",           line: "Without the long wait, with a feedback visit and a written plan" },
      { id: "autism",     name: "Autism evaluations",     line: "In person, ages 6 and up" },
      { id: "learning",   name: "Learning evaluations",   line: "Clear answers and next steps for school" },
      { id: "medication", name: "Medication management",  line: "By telehealth anywhere in Michigan, ages 6 and up" },
      { id: "telehealth", name: "Telehealth therapy",     line: "Secure video sessions anywhere in Michigan" }
    ],
    note: "Ask us about anything you don't see here."
  },

  insurance: {
    title: "Insurance we accept",
    plans: ["Blue Cross Blue Shield of Michigan", "BCBS Federal Employee Program", "Aetna", "Meritain"],
    more: "& some others",
    note: "In network for select clinicians. Ask us to check your plan."
  },

  crisis: {
    title: "If you need help right now",
    lines: [
      ["988", "Call or text the Suicide & Crisis Lifeline, any time"],
      ["911", "In an emergency"]
    ],
    note: "You can also tell anyone on our team."
  },

  /*
    Reviews are OFF by default (no "reviews" in any office's order).
    Practice rule: no patient testimonials without written authorization,
    and don't ask current clients for reviews. Add one here only once
    written authorization is on file, then add "reviews" to an office's order.
  */
  reviews: [],

  closing: {
    eyebrow: "Know someone who could use support?",
    title: "Request an appointment",
    line: "Many of our clinicians have openings now.",
    how: "choosejoymi.com"
  }
};
