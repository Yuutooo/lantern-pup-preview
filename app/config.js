/* Lantern Pup companion app: settings you can change without touching app.js */
window.LP_CONFIG = {
  VERSION: "1.1.0-preview",

  /* Ask Hannah chat. Leave EMPTY until the chat service is ready: the app then shows a
     "coming online soon" state and makes NO network calls (zero cost).
     When set, the app POSTs JSON to this URL:
       { messages: [{role:"user"|"assistant", content:"..."}],
         profile: {name, age, problem, day}, window: {daysLeft} }
     and expects JSON back:  { reply: "text shown as Hannah's answer" }                      */
  ASK_HANNAH_ENDPOINT: "",
  ASK_HANNAH_DAYS: 30,                 // access window, counted from the first time the app is opened

  /* Invite shown when the 30 days are over. PLACEHOLDER until the Hotmart upsell link exists. */
  UPSELL_URL: "https://pay.hotmart.com/REPLACE_WITH_POCKET_ASSISTANT_LINK",
  UPSELL_NAME: "Hannah\u2019s Pocket Assistant",
  UPSELL_PRICE_TEXT: "US$19, one time",

  /* Quiz funnel on the same site (used for the "retake / back to start" link and the handoff) */
  FUNNEL_URL: "../",

  SUPPORT_EMAIL: "support@lanternpup.com"   // placeholder, same as the funnel
};
