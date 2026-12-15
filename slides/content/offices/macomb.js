/*
  MACOMB: the only file this office needs to change.
  Services, insurance, the crisis slide and hours come from ../shared.js.
  Text in [square brackets] is a placeholder: see shared.js.
  Team and phone from choosejoymi.com/locations/macomb/ (Dec 2026).
*/
window.OFFICE = {
  id: "macomb",
  name: "Macomb",
  phone: "586-221-0772",

  welcome: {
    headline: "Welcome",
    message: "Make yourself comfortable. Your clinician will come out to meet you."
  },

  // hours: [["Monday – Friday", "9 AM – 7 PM"]],   // uncomment to override shared hours

  // Up to 5 people per slide; more are split evenly across team slides.
  // photo: a file in slides/photos/ (square), or "" for initials.
  team: [
    { name: "Cimone Safilian, LLP", role: "ADHD & autism testing", photo: "cimone-safilian.jpg" }
  ],

  // Which shared services this office offers (ids from shared.js).
  services: ["adhd", "autism", "learning"],

  // One slide each. Delete one to drop it; leave the list empty for none.
  announcements: [
    { tag: "Now scheduling", title: "ADHD testing without the wait",
      body: "Testing ends with a feedback visit and a written plan you can use at home and school." },
    { tag: "Holiday season", title: "Holiday schedules vary by clinician",
      body: "Please check with your clinician about appointments around the holidays." }
  ],

  // Slide order. Remove a name to skip that slide at this office.
  order: ["welcome", "announcements", "team", "services", "insurance", "crisis", "closing"]
};
