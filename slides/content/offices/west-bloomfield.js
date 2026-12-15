/*
  WEST BLOOMFIELD: the only file this office needs to change.
  Everything else (services, reviews) comes from ../shared.js.
  Text in [square brackets] is a placeholder: see shared.js.
*/
window.OFFICE = {
  id: "west-bloomfield",
  name: "West Bloomfield",
  phone: "[(248) 000-0000]",

  welcome: {
    headline: "Welcome",
    message: "Please check in at the front desk. We'll be with you shortly.",
    wifi: { network: "[Joy-Guest]", password: "[password]" }   // set to null to hide
  },

  hours: [
    ["Monday – Friday", "[8 AM – 8 PM]"],
    ["Saturday",        "[By appointment]"],
    ["Sunday",          "[Closed]"]
  ],

  // Up to 6 people per slide; more spill onto a second team slide.
  // photo: a file in slides/photos/ (square, 600 px or more), or leave "" for initials.
  team: [
    { name: "[Team member]", role: "[Role]", photo: "" },
    { name: "[Team member]", role: "[Role]", photo: "" },
    { name: "[Team member]", role: "[Role]", photo: "" },
    { name: "[Team member]", role: "[Role]", photo: "" },
    { name: "[Team member]", role: "[Role]", photo: "" },
    { name: "[Team member]", role: "[Role]", photo: "" }
  ],

  // One slide each. Delete one to drop it; leave the list empty for none.
  announcements: [
    { tag: "Holiday hours", title: "[We're closed Dec 24 – 25 and Jan 1]",
      body: "[Happy holidays from all of us. We reopen Friday, January 2.]" },
    { tag: "Now welcoming", title: "New patients",
      body: "[Tell a friend: we have openings this month. Ask the front desk to book.]" }
  ],

  // Slide order. Remove a name to skip that slide at this office.
  order: ["welcome", "announcements", "team", "services", "reviews", "reviewAsk"]
};
