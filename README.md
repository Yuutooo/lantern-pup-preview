# The 21-Day Puppy Plan — funnel prototype (static, no build)
Files: index.html (quiz + result) · sales.html · upsell.html · thanks.html · config.js (prices, Hotmart URLs, Pixel placeholder) · quiz-data.js (questions/profiles/Week 1 content) · app.js · sales.js · style.css
Flow (since 15/12/2026): index → puppy check (8–9 screens, one question each, a short reply from Hannah after each answer) → ~3 s transition → result (mirror, relief, profile, calmer evening, first step, plan, what's inside, is this for you, then the price and the buy button, FAQ, close) → Hotmart checkout US$29 (bump $9 set up in Hotmart; the US$19 downsell lives only in Hotmart, never on the site) → upsell.html ($37) → thanks.html. sales.html stays reachable as a full sales page.
Prices: edit FUNNEL.PRICE_FRONT / PRICE_BUMP / PRICE_UPSELL in config.js (currently 29 / 9 / 37). HOTMART_DOWNSELL_URL stays empty: the site never shows the downsell.. Static text is rendered from these.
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

## v7 (15/12/2026): the puppy check that sells by talking (briefing "quiz que vende conversando")
- Quiz (quiz-data.js `QUIZ`, app.js): Q1 age (8–12 w, 12–16 w, 4–6 m, still waiting = Track A + "big day", young adult dog = Track C pace with "your dog" wording, senior dog = exit screen with no buy button), Q2 pains (tap all that fit; the ad angle's pain first), Q3 priority only with 2+ pains, Q4 depends on the main pain (bite / accident / crate / trigger), Q5 guilt, Q6 "did I make a mistake?", Q7 weekday, Q8 evenings, Q9 name (optional, 30 chars, 16 px). One `history.pushState` per question so Safari's back stays in the quiz.
- Hannah's reply shows under the answer for 1.2 s (up to 3 s for long lines); one tap anywhere moves on. No video anywhere in the quiz or the result. No 10-minute window, no time picker.
- Result (app.js `renderResult`, copy in `RESULT`): no price, buy button or sticky bar until the price section (#resPrice). Sticky bar only from there down (safe-area). "Go straight to the plan ↓" opens the general result at #plan.
- Answer keys: age, stage=waiting, pains (csv), struggle, bite/accident/crate/trigger, guilt, doubt, alone, evening, name (name never in URLs). sck still "source|angle|struggle|age".
- Events: QuizStep, Lead, PriceSeen (when the new price section shows), ClickBuy with position result_price / result_bottom / result_sticky; GA4 only: MicroReplyShown, QuizExitOlder, SkipToPlan, ResultScroll50, ResultScroll75.
- Guarantee: "30-day money-back guarantee" everywhere (checked on Hotmart 14/12). Sales page: no downsell pop-up, no trainer/Rover price comparison, no Hannah video.
- Tests and prints: codigo/etapa1-quiz-conversando-2026-12-15/, etapa1b-idade-e-30-dias-2026-12-15/, etapa2-vendas-garantia-2026-12-15/ in the project folder. Backup of the site before 1b/2: branch backup-antes-etapa1b-2026-12-15.

## v8 (22/12/2026): email form right after the buy button
- The optional Brevo form (`#rsEmail`) moved from below the FAQ to right after the price card, with the puppy's name in the title. It never blocks the result or the checkout.
- The copy promises the "first step for tonight" plus two follow-ups, sent by the Brevo automation on the list "Your first list". If that automation is turned off, go back to the "stay in touch" copy.
- Previous version: branch `backup/antes-email-resultado-2026-12-22`.

## v8 (22/12/2026): result page and shorter quiz (Gustavo: "tudo que der para melhorar, melhore")
- Backup of the site before this change: branch `backup/antes-melhorias-conversao-2026-12-22` (33b21df).
- Result: price, buy button and guarantee come first and fit on the first phone screen. Then the e-mail box, Hannah's video, and open samples (`.samples`): a real kit page matched to the main pain (`topic.sample` in personalize.js, tap to zoom), audio 01 and three app screens. Title and text are built in `LanternOffer.match` from the ticked answers only; "You told us" never shows for someone who skipped the quiz.
- "Still waiting for the big day" has its own texts (`waiting` in quiz-data.js), skips the "right now" questions, and gets "Be ready before [Name] comes home."
- Quiz: 7 screens at most (was 9). Guilt was merged into doubt; "evening" is switched off. Both are still in quiz-data.js.
- Video: `assets/video/hannah-intro-v2.mp4` (5.6 MB, was 11.8). The old app screens ("Coming soon", "Ask Hannah") and the Rescue Cards, which are a paid add-on, were replaced by the current app and by pages that are in the $29 kit. Same voice and captions. The old file is kept but unused.
- App screenshots `app-today`, `app-lessons`, `app-player` re-shot from the current app.
- New GA4 event: `PageSampleOpen`. `PlaySampleAudio` now also fires on the result (position "result").
