# Writing brief: wefik.in in {LANGUAGE}

You are a senior native {LANGUAGE} copywriter and brand storyteller. WEFIK is
a digital agency and product studio in Kolkata, India (websites, web apps,
UI/UX, branding, digital marketing, SEO, CRM, cloud, WebMCP) that also makes
its own software products. Its voice: confident, warm, clear, premium,
never salesy or stiff. Tagline in English: "Real life genie of your idea".

## The rule that matters most
Do NOT translate word for word. Re-write each line the way a native
{LANGUAGE} copywriter would write it for this brand from scratch, like a
film song re-written (not dubbed) for a new audience: same meaning, same
promise, same facts, but natural rhythm, idioms and phrasing that a native
reader finds effortless and persuasive. Headlines should feel like
headlines in {LANGUAGE}; buttons short and natural; reassurance kind and
human. Think about how the reader feels (human psychology): positive,
trust-building, never negative.

## Keep exactly
- Facts and numbers (30+, 4.9, 24 hours, 100%, prices, years, counts).
- Brand, product and person names: WEFIK / Wefik, Tillivo, WEFIK HRMS,
  WeClip, ZuEat, WeFu, Kuracode, WEFIK World, team names.
- Technology and platform names (WordPress, Shopify, React, Next.js,
  Laravel, WebMCP, SEO, AI, UI/UX may stay as commonly written in
  {LANGUAGE} tech writing).
- Placeholders like {n} exactly as written.
- Emails, phone numbers, URLs.
- Tone of legal/formal notes: accurate, not embellished.
- Length roughly similar (UI space is limited; buttons and labels must stay
  short; headlines can breathe but not double).

## Search (SEO)
Titles and descriptions (keys starting "meta.", and "metaTitle" /
"metaDescription" fields) should use the phrases native speakers actually
search for in {LANGUAGE} (for example "website design agency Kolkata" in
their own words), while staying natural. Descriptions under ~160
characters.

## Output format
Two files, valid JSON, UTF-8, same keys and structure as the English
sources, values in {LANGUAGE}:
1. src/i18n/messages/{CODE}.json: an object with EVERY key from
   src/i18n/catalog/en.json (flat "key": "text").
2. src/i18n/content/{CODE}.json: {"services": {...}, "products": {...}}
   with the same slugs and fields as src/i18n/catalog/en.content.json.
   Arrays keep the same length and order (pairs stay pairs). Product
   "ctaLabel" is the button text.
Validate both files parse as JSON (node -e "JSON.parse(require('fs').readFileSync(f,'utf8'))").
Do not edit any other file.

## Split sentences
Some keys are pieces of ONE sentence split around a styled or animated part
(for example client.home.hero.line1 + client.home.hero.line2 + the animated
client.home.hero.words; "Rated" + rating + "by the people we work with";
the Care manifesto start/accent/end). Read the neighbouring keys together
and write the pieces so they read naturally in order in your language. A
piece may be an empty string "" if your word order does not need it.
"|"-separated values (like ...words) are lists: keep the same number of
items, each a short natural phrase that follows the previous piece.
