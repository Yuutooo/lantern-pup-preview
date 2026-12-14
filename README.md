# The 21-Day Puppy Plan — funnel prototype (static, no build)
Files: index.html (quiz + result) · sales.html · upsell.html · thanks.html · config.js (prices, Hotmart URLs, Pixel placeholder) · quiz-data.js (questions/profiles/Week 1 content) · app.js · sales.js · style.css
Flow: index → quiz (5 q) → result + Week 1 preview → sales.html?answers → Hotmart checkout (bump $9 set up in Hotmart) → upsell.html ($37) → thanks.html
Prices: edit FUNNEL.PRICE_FRONT / PRICE_BUMP / PRICE_UPSELL in config.js (currently 29 / 9 / 37; downsell PRICE_DOWNSELL 19). Static text is rendered from these.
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
- sales.html: Hannah presenter block right under the H1 (video + transcript + "calm rhythm beats willpower" caption), "Too tired to read?" 3-card block (audios / fridge sheet / Pip tracker), price-anchor compare card ($100-150/hour trainer vs ~$10/mo apps vs $29 one-time, sources in the footnote), itemized value stack (5 PDFs + 7 MP3 + Letter/A4), reassurance line next to every primary CTA, 3 AM line on the Order Bump.
- Micro-commitment: "When can you spare 10 calm minutes a day?" (morning / midday / evening) on the quiz result and on sales.html. Saved in URL `?time=`, sessionStorage `pp_time` and localStorage answers; not sent to Hotmart.
- upsell.html: visual timeline Days 1-21 -> Months 2-3.
- Pushed to this GitHub Pages preview.

## v5 (04/12/2026): qualify in the ad, sell in Hannah's post-quiz video
- New video `assets/video/hannah-posquiz-result.mp4` (76 s, 720x1280, 24 fps, ~5.4 MB, burned-in captions) + poster `hannah-posquiz-poster.webp`.
- index.html landing: every "free" removed. Copy matches the new ads: "The 60-second puppy check", "Find your puppy's routine", "Answer 5 quick questions. Get a Week 1 routine matched to your puppy's age."
- Quiz: the optional last step also asks the 10-minute window (morning / midday / evening). Still 5 questions.
- Result screen: Hannah video first (muted autoplay, "Tap for sound" restarts with audio), then the result + plan list + "$29, one time. No subscription. 30-day money-back guarantee." + "Start [Name]'s Day 1 →" (visible from the start; mobile also has a sticky $29 bar), then "[Name]'s Week 1 routine" (time picker, 10-minute rhythm for the chosen window + age track, Days 1–3, locked note that Days 4–21 are in the paid plan), then profile details, then the Fridge Cheat Sheet / Audio 01 / email capture collapsed at the bottom ("Two pages from the kit you can keep (no purchase needed)").
- sales.html: visible "free" CTAs replaced with "Play a sample" and "Download this page". File paths under `assets/free/` are unchanged. The phrase "force-free trainer" is kept (it's a training term).

## v6 (09/12/2026): copy from the customer research (ad angle, pain first, "is this normal?")
- Ad angles: the ad link carries `?a=nights|biting|overwhelmed|potty` (copy in `window.ANGLES`, quiz-data.js). The quiz headline and subtitle repeat the ad's pain (swapped inline right after the hero, so there's no flash), and that pain is listed first in question 2. No `?a=` (or an unknown value) keeps the default headline.
- The angle and any `utm_*` params from the ad are kept for the tab (`PP.carry()`, sessionStorage `pp_angle` / `pp_utm`) and carried to sales.html and the checkout; `sck` ends with `|a=<angle>` (or is `a=<angle>` without quiz answers). Lead and InitiateCheckout send `angle`.
- Sales H1: pain first, by the struggle picked in the quiz (`window.SALES_H1`), else by the ad angle, else the general H1 in sales.html. Under it: "$29 one-time · No subscription, no auto-renew · 30-day money-back guarantee".
- New "Is this normal?" strip (4 answers) after the hero. New order: hero, Is this normal?, Sound familiar?, How it works, Tonight's reset, What's inside, app, Too tired to read?, peek (audio), Is this for you?, price, guarantee, promise, FAQ, vet, final CTA. Family line in "How it works".
- quiz-data.js now loads in the head of index.html and sales.html (it only defines data). Test: `_build/test_copy.py`. Previous version: ../backup-antes-copy-2026-12-09/.
