/* Lantern Pup companion app: settings you can change without touching app.js */
window.LP_CONFIG = {
  VERSION: "1.2.0-preview",

  /* Quiz funnel on the same site (used for the "retake / back to start" link and the handoff) */
  FUNNEL_URL: "../",

  ASK_HANNAH_API_URL: "",
  UPSELL_URL: "../upsell.html",
  SUPPORT_EMAIL: "lanternpupplan@proton.me",

  // Map a product name to a verified Amazon link. Leave empty until approved.
  AMAZON_LINKS: {},

  // Only enable a slot after adding the matching media to app/videos.
  // A poster and duration are optional for new videos.
  MEDIA: {
    "lesson-01": { file: "lesson-01.mp4", poster: "lesson-01.jpg", dur: "2:25" },
    "lesson-02": { file: "lesson-02.mp4", poster: "lesson-02.jpg", dur: "2:39" },
    "lesson-03": { file: "lesson-03.mp4", poster: "lesson-03.jpg", dur: "3:23" },
    "lesson-04": { file: "lesson-04.mp4", poster: "lesson-04.jpg", dur: "2:52" },
    "lesson-05": { file: "lesson-05.mp4", poster: "lesson-05.jpg", dur: "2:35" },
    "lesson-06": { file: "lesson-06.mp4", poster: "lesson-06.jpg", dur: "2:34" },
    "lesson-07": { file: "lesson-07.mp4", poster: "lesson-07.jpg", dur: "2:47" },
    "lesson-08": { file: "lesson-08.mp4", poster: "lesson-08.jpg", dur: "2:50" },
    "lesson-09": { file: "lesson-09.mp4", poster: "lesson-09.jpg", dur: "2:55" },
    "lesson-10": { file: "lesson-10.mp4", poster: "lesson-10.jpg", dur: "2:59" },
    "sos-pee": { file: "sos-pee-right-now.mp4", poster: "sos-pee-right-now.jpg", dur: "0:51" },
    "sos-bite": { file: "" },
    "sos-night": { file: "" },
    "family": { file: "" },
    "gear": { file: "" }
  }
};
