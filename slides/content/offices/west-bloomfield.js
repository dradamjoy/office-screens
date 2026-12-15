/*
  WEST BLOOMFIELD: the only file this office needs to change.
  Services, insurance, the crisis slide and hours come from ../shared.js.
  Text in [square brackets] is a placeholder: see shared.js.
  Team and phone from choosejoymi.com/locations/west-bloomfield/ (Dec 2026).
*/
window.OFFICE = {
  id: "west-bloomfield",
  name: "West Bloomfield",
  phone: "248-270-8524",

  welcome: {
    headline: "Welcome",
    message: "We're glad you're here. Please ring the doorbell for your clinician and have a seat."
  },

  // hours: [["Monday – Friday", "9 AM – 7 PM"]],   // uncomment to override shared hours

  // Up to 5 people per slide; more are split evenly across team slides.
  // photo: a file in slides/photos/ (square), or "" for initials.
  team: [
    { name: "Cimone Safilian, LLP", role: "Testing & therapy", photo: "cimone-safilian.jpg" },
    { name: "Angelica Zerka, LLP", role: "Therapist", photo: "angelica-zerka.jpg" },
    { name: "Dorothy Ramseyer Vandekieft, LLMSW", role: "Therapist", photo: "dorothy-ramseyer-vandekieft.jpg" },
    { name: "Gena Jorgensen, LMSW-C", role: "Therapist", photo: "gena-jorgensen.jpg" },
    { name: "Dr. Nicholas Semaan", role: "Testing & therapy", photo: "nicholas-semaan.jpg" },
    { name: "Kayla Meyers-VanDouser, TLLP", role: "Therapist", photo: "kayla-meyers-vandouser.jpg" }
  ],

  // Which shared services this office offers (ids from shared.js).
  services: ["therapy", "adhd", "autism", "learning", "medication", "telehealth"],

  // One slide each. Delete one to drop it; leave the list empty for none.
  announcements: [
    { tag: "While you wait", title: "Free coffee is here for you",
      body: "Please help yourself. Restrooms are near the entrance of the building." },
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
