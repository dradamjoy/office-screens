/*
  EAST LANSING: the only file this office needs to change.
  Services, insurance, the crisis slide and hours come from ../shared.js.
  Text in [square brackets] is a placeholder: see shared.js.
  Team and phone from choosejoymi.com/locations/east-lansing/ (Dec 2026).
*/
window.OFFICE = {
  id: "east-lansing",
  name: "East Lansing",
  phone: "517-295-3592",

  welcome: {
    headline: "Welcome",
    message: "Make yourself comfortable. Your clinician will come out to meet you."
  },

  // hours: [["Monday – Friday", "9 AM – 7 PM"]],   // uncomment to override shared hours

  // Up to 5 people per slide; more are split evenly across team slides.
  // photo: a file in slides/photos/ (square), or "" for initials.
  team: [
    { name: "Vivian Kerbyson, LLP, LPC", role: "ADHD testing", photo: "vivian-kerbyson.jpg" },
    { name: "Gena Jorgensen, LMSW-C", role: "Therapist", photo: "gena-jorgensen.jpg" },
    { name: "Kayla Meyers-VanDouser, TLLP", role: "Therapist", photo: "kayla-meyers-vandouser.jpg" }
  ],

  // Which shared services this office offers (ids from shared.js).
  services: ["therapy", "adhd", "autism", "learning", "medication", "telehealth"],

  // One slide each. Delete one to drop it; leave the list empty for none.
  announcements: [
    { tag: "Now scheduling", title: "ADHD testing without the wait",
      body: "Testing ends with a feedback visit and a written plan you can use at home and school." },
    { tag: "Telehealth", title: "Medication management",
      body: "With Stephen Ereg, FNP-C, by secure video anywhere in Michigan, ages 6 and up." },
    { tag: "Holiday hours", title: "[Closed Dec 24 – 25 and Jan 1]",
      body: "[Happy holidays from all of us. Your clinician can help with scheduling around the break.]" }
  ],

  // Slide order. Remove a name to skip that slide at this office.
  order: ["welcome", "announcements", "team", "services", "insurance", "crisis", "closing"]
};
