# The 21-Day Puppy Plan — funnel prototype (static, no build)
Files: index.html (quiz + result) · sales.html · upsell.html · thanks.html · config.js (prices, Hotmart URLs, Pixel placeholder) · quiz-data.js (questions/profiles/Week 1 content) · app.js · sales.js · style.css
Flow: index → quiz (5 q) → result + Week 1 preview → sales.html?answers → Hotmart checkout (bump $9 set up in Hotmart) → upsell.html ($37) → thanks.html
Prices: edit FUNNEL.PRICE_FRONT / PRICE_BUMP / PRICE_UPSELL in config.js (currently 19 / 9 / 37). Static text is rendered from these.
Placeholders to fill: HOTMART_CHECKOUT_URL, HOTMART_UPSELL_ACCEPT_URL, MEMBERS_AREA_URL, SUPPORT_EMAIL, Pixel ID (commented block in config.js), legal links, testimonials (none yet).
Local preview: `python3 -m http.server 8080` in this folder. Deploy later to Vercel / Cloudflare Pages (just the folder; exclude screenshots-preview).

## v3 additions (puppy name, free gift, kit previews, tailored bump, upsell bridge)
- Quiz: optional last step "What's your puppy's name? (optional)" with Skip. Name travels via `?name=` (URL), sessionStorage `pp_puppy_name` and the saved answers. Fallback label: "Your Puppy's 21-Day Calm Routine". The name is NOT sent to Hotmart (`sck` only carries the 5 quiz answers).
- Result screen: "Your Free Starter Gift (No Purchase Needed)": `assets/free/04-Fridge-Cheat-Sheet.pdf` + inline player for `assets/free/01-Welcome-Youre-Doing-Better-Than-You-Think.mp3`, plus optional email capture. Emails are saved in localStorage (`pp_leads`) and POSTed as JSON to `FUNNEL.LEAD_WEBHOOK_URL` (config.js) when set. NOTE: nothing sends the actual email until you connect that webhook to an email tool (Make/Zapier/n8n/MailerLite...). Until then the page only shows a confirmation.
- sales.html: "Tonight's 10-Minute Reset" block, "Peek Inside Your Kit" gallery (4 real pages from `assets/previews/`, lightbox) + 7 audio companions (Audio 01 playable), order-bump copy tailored to the quiz struggle (js in sales.js).
- upsell.html: Days 1-21 -> Weeks 4-12 bridge, personalised line, 2 real Roadmap page previews.
- Previews were rendered with `pdftoppm -r 130` from the v2 US Letter PDFs (Day 1 = plan p.10, sample tracker = trackers p.1, fridge = p.1, Rescue Cards = p.3 and p.4, Roadmap = p.2 and p.5), converted to WebP (full + thumb).
- Before launch: privacy/terms links are still placeholders; the email consent copy in index.html should match your real email policy.
