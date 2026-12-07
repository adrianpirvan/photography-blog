# Services & Accounts

A plain-language reference for everything that runs adrianpirvan.com.
One place to check when you need to know where to go for something.

---

## Domain — Wix
**What it does:** Owns the address `adrianpirvan.com`. Anyone who types that into a browser gets sent here first.

**Log in at:** wix.com

**What you do here:**
- Renew the domain once a year (Wix will email you when it's coming up)
- Manage DNS settings — the behind-the-scenes settings that redirect visitors away from Wix and towards Netlify, where the actual site lives

**Important:** Even though the site is not built on Wix, the domain is registered there. The DNS settings in Wix are what make `adrianpirvan.com` point to Netlify instead of a Wix page. Don't change or delete anything in the DNS settings unless you know exactly what you're doing.

---

## Hosting — Netlify
**What it does:** Stores and serves the website files. When someone visits `adrianpirvan.com`, Netlify is what actually sends them the page.

**Log in at:** netlify.com

**What you do here:**
- Check whether the site is online and healthy
- See the history of published versions
- Trigger a manual republish if something looks wrong

**How publishing works:** Every time you push changes to the `main` branch on GitHub, Netlify picks them up automatically and publishes the updated site within seconds. You don't need to do anything manually — the push is enough.

---

## Code & Version Control — GitHub
**What it does:** Stores every version of the site that has ever been published. Think of it as an unlimited undo history for the entire website.

**Log in at:** github.com

**Repository:** `adrianpirvan/photography-blog`

**What you do here:**
- Browse the history of all past changes
- Roll back to an older version if something breaks
- Manage branches — draft articles and parked features live here without affecting the live site

**How it connects to everything else:** Pushing to the `main` branch here is what triggers Netlify to publish. GitHub is the starting point of the whole publishing chain.

---

## Newsletter — Kit (formerly ConvertKit)
**What it does:** Collects email addresses from people who sign up on the site, stores them, and lets you send newsletters to your subscribers.

**Log in at:** kit.com

**What you do here:**
- See your subscriber list
- Write and send newsletter emails
- Check open rates and how many people clicked links

**Where it appears on the site:**
- The collapsible bar at the bottom of the stories page (small double-arrow at the bottom edge)
- The form on the About page, below your bio text

**Key detail:** The form currently connected to the site has the ID `10295832`. If you ever delete this form in Kit and recreate it, that number will change and needs to be updated in the site code too. Best to keep the same form and just edit it inside Kit.

---

## Analytics — Google Analytics
**What it does:** Tracks visits to the site — how many people came, where they came from, which articles they read, and how long they stayed.

**Log in at:** analytics.google.com

**Property ID:** G-0BCDQ8RXC4 (you won't need this often, but useful if something needs reconnecting)

**What you do here:**
- Check traffic numbers and trends over time
- See which articles are the most read
- Find out how people find the site (Instagram, Google search, direct link, etc.)

**Privacy note:** Analytics only activates after a visitor accepts cookies via the banner at the bottom of the page. People who decline are not tracked at all.

---

## Fonts — Google Fonts
**What it does:** Provides the two typefaces used across the entire site. Loads automatically in the background — no account needed.

**Fonts in use:**
- **Playfair Display** — the elegant serif used for article titles and the newsletter heading
- **DM Sans** — the clean sans-serif used for body text, navigation, and everything else

Nothing to manage here. If fonts ever look wrong or fail to load, it's usually a temporary network issue with Google's servers and resolves on its own.

---

## Email — Zoho Mail
**What it does:** Hosts the `contact@adrianpirvan.com` email address, so you have a professional address on your own domain instead of a generic Gmail or similar.

**Log in at:** mail.zoho.eu (or mail.zoho.com)

**Email address:** contact@adrianpirvan.com

**What you do here:**
- Send and receive emails from your domain address
- Manage any email forwarding or aliases

**How it connects to the site:** The DNS settings in Wix include MX records that point incoming mail for `adrianpirvan.com` to Zoho's servers. Don't remove those records or email will stop working.

---

## Social — Instagram
**What it does:** Your Instagram profile is linked in the top navigation bar of the site.

**Profile:** instagram.com/adipirvan

The site doesn't depend on Instagram to function — it's just a link. If you ever change your Instagram handle, the link in the navbar will need updating.

---

## AI Narration — ElevenLabs *(parked, not yet live)*
**What it does:** Generates a spoken audio version of an article using an AI voice, so visitors can listen instead of read.

**Log in at:** elevenlabs.io

**Status:** Built and tested for the Tenerife article, but not published yet. The audio files exist; the voice settings (tone, pacing) still need a final tune before going live. Everything else is ready.

---

## Placeholder Images — Lorem Picsum *(temporary)*
**What it does:** Provides temporary filler photos in some article galleries while the real photos aren't placed yet.

**No account needed.** These are just placeholder URLs that serve random photos.

**Note:** Any image URL that starts with `picsum.photos` in the site is a temporary stub, not a real photo. These are intentional and expected to be replaced with real photos before those articles go live.

---

*Last updated: December 2026 — added Zoho Mail*
