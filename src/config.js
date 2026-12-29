/*
 * EDIT THIS FILE TO PERSONALISE THE STORY.
 * Every moment is one full "page" that appears as the reader scrolls.
 * The date, title and caption are painted into each scene image; the text
 * here is used for the side menu, for screen readers, and as the readable
 * caption under the picture on phones.
 */

const FIRST_YES_DATE_LABEL = "13 July 2026";

export const SITE_CONFIG = {
  siteTitle: "Our Story — From a simple Yes to a lifetime ahead",
  opening: {
    title: "Our Story",
    tagline: "From a simple Yes to a lifetime ahead…",
    cardLead: "Before we begin…",
    question: "Will you relive our beautiful journey with me?",
    yesLabel: "Yes",
    definitelyYesLabel: "Definitely Yes",
    footnote: "There is only one direction this story goes.",
    // The plain "Yes" button runs away and can never be pressed.
    // These lines appear, in order, each time she tries.
    teaseLines: [
      "Nope! Just “Yes” isn't enough 😜",
      "Too slow! Try again 😏",
      "Hehe… that button is shy 🙈",
      "Say it like you mean it! 💕",
      "You already know which one to press 😉",
      "It's never going to work 😘",
    ],
  },
  closing: {
    eyebrow: "To be continued…",
    title: "The best chapters are still ahead",
    copy: "Our wedding date is yet to be announced. But the most important part of that day is already decided — the person beside me is you.",
    signoff: "with love",
    replayLabel: "Replay our story",
  },

  // This date was supplied as "13 july 206". It is interpreted as 13 July 2026
  // to fit the surrounding chronology. Change it here if that assumption is wrong.
  FIRST_YES_DATE_LABEL,

  // No ceremony time was supplied. This is midnight at the beginning of
  // 30 January 2027 in India (Asia/Kolkata), not a claim about the ceremony time.
  // Replace this single value when the actual engagement time is known.
  ENGAGEMENT_TARGET_ISO: "2027-01-30T00:00:00+05:30",

  // Keep as "planned" unless the site owner chooses to mark the event completed.
  ENGAGEMENT_STATUS: "planned", // allowed values: "planned", "completed"
  SHOW_ENGAGEMENT_COUNTDOWN: true,

  ENGAGEMENT_COPY: {
    plannedNote: "Every second closer to 30 January 2027",
    todayBadge: "Today!",
    todayNote: "Today is our engagement day. A new little chapter begins.",
    completedBadge: "30 Jan 2027",
    completedNote: "A beautiful milestone in our story. And still, so much ahead.",
    afterDateBadge: "30 Jan 2027",
    afterDateNote: "A date held close.",
  },

  CHARACTERS: {
    // Transparent cut-outs made from the couple mascot picture.
    coupleSrc: "./assets/couple-mascot.png",
    first: { portraitSrc: "./assets/mascot-him.png" },
    second: { portraitSrc: "./assets/mascot-her.png" },
  },

  LOCATIONS: {
    firstMeetingVenue: "Karchi Restaurant · Kamla Nagar · Agra",
  },

  VISUALS: {
    showPetals: true,
  },

  /*
   * One entry per page, in order.
   *   image     scene picture (4:3) shown on the page
   *   navLabel  short name in the side menu
   *   mood      sky colour behind the page: "dusk" | "gold" | "rose" | "night"
   *   dateTagFix  optional: text painted over the date tag in the picture,
   *               for when the picture itself has the wrong date
   */
  MILESTONES: [
    {
      id: "first-yes",
      date: FIRST_YES_DATE_LABEL,
      navLabel: "The First Yes",
      title: "The First “Yes”",
      story: "I received your biodata — and I immediately said yes. I didn't know all the chapters ahead, but this was where our story began.",
      image: "./assets/scenes/01.webp",
      mood: "gold",
    },
    {
      id: "families-connect",
      date: "25 July 2026",
      navLabel: "Families Connect",
      title: "Families Begin Connecting",
      story: "Your father visited my parents’ home in Agra and spoke with me over a video call while I was in Chennai. A little connection across the distance.",
      image: "./assets/scenes/02.webp",
      mood: "dusk",
    },
    {
      id: "chennai-visit",
      date: "15 August 2026",
      navLabel: "Chennai Visit",
      title: "A Visit to Chennai",
      story: "Your father, Chacha and Bhaiya came to see me in Chennai. Our families met in person, bringing the story a little closer.",
      image: "./assets/scenes/03.webp",
      mood: "gold",
    },
    {
      id: "first-conversation",
      date: "16 August 2026",
      navLabel: "First Talk (My Birthday)",
      title: "Our First Talk",
      story: "On my birthday, your Chacha called you on a video call — and that was the first time we talked. The best birthday gift I could have asked for.",
      image: "./assets/scenes/04.webp",
      mood: "rose",
    },
    {
      id: "families-meet-call",
      date: "12 September 2026",
      navLabel: "Families Meet",
      title: "Our Families Meet; Our Video Call",
      story: "My parents, Bua and younger sister went to see you. After that, we spoke over a video call — everyone was in Agra, and I was in Chennai.",
      image: "./assets/scenes/05.webp",
      mood: "gold",
    },
    {
      id: "messages-begin",
      date: "13 September 2026",
      navLabel: "Messages Begin",
      title: "Messages Begin",
      story: "We started chatting over WhatsApp and Instagram. Little by little, messages became part of our everyday story.",
      image: "./assets/scenes/06.webp",
      mood: "dusk",
    },
    {
      id: "first-voice-call",
      date: "19 September 2026",
      navLabel: "First Voice Call",
      title: "Our First Voice Call",
      story: "We talked over a voice call for the first time. Two voices, finding their own little rhythm.",
      image: "./assets/scenes/07.webp",
      mood: "dusk",
    },
    {
      id: "calls-continue",
      date: "After 19 September 2026",
      navLabel: "Conversations Continue",
      title: "The Conversations Continue",
      story: "The calls and messages continued — a growing collection of little moments between then and December.",
      image: "./assets/scenes/08.webp",
      mood: "night",
      // The picture's own tag reads "After 19 Sep 2027"; this covers it.
      dateTagFix: ["After 19 Sep", "2026"],
    },
    {
      id: "journey-agra",
      date: "18 December 2026",
      navLabel: "The Journey to Agra",
      title: "The Journey to Agra",
      story: "I travelled from Chennai to Agra. The distance that had connected our story from afar was about to become a little smaller.",
      image: "./assets/scenes/09.webp",
      mood: "dusk",
    },
    {
      id: "first-meeting",
      date: "20 December 2026",
      navLabel: "Our First Meeting",
      title: "Our First Meeting",
      story: "A very special day: we met in person for the first time at Karchi Restaurant, Kamla Nagar, Agra. After all the calls and messages, there we were — in the same place, sharing the same moment.",
      image: "./assets/scenes/10.webp",
      mood: "gold",
      featured: true,
    },
    {
      id: "engagement",
      date: "30 January 2027",
      navLabel: "The Engagement",
      title: "Our Engagement (Planned)",
      story: "Our engagement is planned for 30 January 2027. The next milestone is on the horizon, and I am looking forward to this new chapter with you.",
      image: "./assets/scenes/11.webp",
      mood: "rose",
      engagement: true,
    },
    {
      id: "chapter-ahead",
      date: "The chapter ahead",
      navLabel: "Our Next Chapter",
      title: "Our Next Chapter: Marriage…",
      story: "The date is yet to be announced, but the journey together has already begun — and I can't wait for everything that's still to come.",
      image: "./assets/scenes/12.webp",
      mood: "dusk",
      closing: true,
    },
  ],
};
