/*
  SHARED CONTENT: the same on every office's TV.
  Change it here once and every office gets it on the next render.

  Text in [square brackets] is a placeholder. It shows on the slide with a
  dashed underline and a DRAFT tag, so nobody mistakes it for real copy.
  Replace it with real text (and drop the brackets) before it goes on a TV.
*/
window.SHARED = {
  brand: {
    name: "[Joy]",                         // practice name as patients know it
    website: "[joy-practice.com]",
    tagline: "[Care that feels like family]"
  },

  // Seconds each slide should stay up (set the same number in the phone panel).
  secondsPerSlide: 10,

  services: {
    title: "How we can help",
    items: [
      { name: "[Service one]",   line: "[One short line about it]" },
      { name: "[Service two]",   line: "[One short line about it]" },
      { name: "[Service three]", line: "[One short line about it]" },
      { name: "[Service four]",  line: "[One short line about it]" },
      { name: "[Service five]",  line: "[One short line about it]" },
      { name: "[Service six]",   line: "[One short line about it]" }
    ],
    note: "[Ask the front desk about anything you don't see here.]"
  },

  /*
    Reviews: one per slide. Paste real reviews word for word, with the
    patient's permission, first name and last initial only.
    "offices": which offices show it ("all", or a list like ["ann-arbor"]).
  */
  reviews: [
    { quote: "[Paste a real five-star review here, word for word. Two or three sentences read best from across the room.]",
      who: "[First name L.]", where: "Google review", stars: 5, offices: "all" },
    { quote: "[A second real review. Keep it under about 40 words so it stays big on the screen.]",
      who: "[First name L.]", where: "Google review", stars: 5, offices: "all" },
    { quote: "[A third real review, ideally one that mentions the team by name.]",
      who: "[First name L.]", where: "Google review", stars: 5, offices: "all" }
  ],

  reviewAsk: {
    title: "Had a good visit?",
    line: "A quick review helps other families find us.",
    how: "[Search “Joy” on Google and tap “Write a review”]"
  }
};
