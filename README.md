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

## v4 additions (Hannah, anti-laziness, price anchor, value stack, upsell timeline)
- Video: `assets/video/hannah-lantern-pup-guide.mp4` (the approved 12-second Part 1 only, 720x1280, 24 fps, audio ~-16 LUFS) and `hannah-poster.webp`. Source frames and the unused Part 2 clip stay off the public deploy.
- sales.html: Hannah presenter block right under the H1 (video + transcript + "calm rhythm beats willpower" caption + honest note: not a vet/trainer, AI-created video), "Too tired to read?" 3-card block (audios / fridge sheet / Pip tracker), price-anchor compare card ($80-150 session vs $15-30/mo apps vs $19 one-time), itemized value stack (5 PDFs + 7 MP3 + Letter/A4), reassurance line next to every primary CTA, 3 AM line on the Order Bump.
- Micro-commitment: "When can you spare 10 calm minutes a day?" (morning / midday / evening) on the quiz result and on sales.html. Saved in URL `?time=`, sessionStorage `pp_time` and localStorage answers; not sent to Hotmart.
- upsell.html: visual timeline Days 1-21 -> Months 2-3.
- Not pushed to GitHub Pages yet.
