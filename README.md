# Kraftics — Brands, Crafted.

A multi-page creative growth agency site: cream + rich black, editorial scrapbook
energy (torn paper, stickers, tape, folder cards, zigzag dividers) fused with a
premium, mostly-monochrome layout. The molten "K" blob from your logo is the
recurring signature shape.

## Structure

```
index.html              Homepage (hero, marquee, offerings, about, process, proof, intake)
organic-marketing.html  Service page + creator-network diagram
ai-automation.html       Service page + "how it works" flow
web-development.html     Service page + process flow
assets/
  styles.css            Full design system (one shared stylesheet)
  main.js               Animations + form handling (one shared script)
  kraftics-*.png        Your logo, extracted as transparent PNGs (black + cream)
  favicon.png
api/
  contact.js            Serverless function: validates the form, forwards to Discord
vercel.json             Static + function config, asset caching
.env.example            Copy to .env and add your webhook
```

Pages use **relative paths**, so you can open `index.html` straight from disk to
preview the design (only the contact form needs the deployed function to send).

## Run locally with the form working

You need the Vercel CLI so `/api/contact` runs:

```bash
npm i -g vercel
cd kraftics
cp .env.example .env      # then paste your real webhook into .env
vercel dev                # serves the site + the function at localhost:3000
```

(An `.env` with your webhook is already included for convenience — keep it out of git.)

## Deploy

```bash
vercel            # preview
vercel --prod     # production
```

Then add the webhook as an environment variable so it stays off the client:
**Vercel → Project → Settings → Environment Variables**

| Key | Value |
| --- | --- |
| `DISCORD_WEBHOOK_URL` | your Discord webhook URL |

The webhook is **never** in the frontend — the browser posts to `/api/contact`,
and the function forwards it server-side. Inputs are validated and sanitized first.

## Make it yours

- **Colors:** the four accents and the cream/black base are CSS variables at the
  top of `assets/styles.css` (`--pink`, `--lime`, `--blue`, `--orange`, `--cream`,
  `--ink`). Change them in one place. When you get your final palette, drop it here.
- **Fonts:** loaded from Google Fonts at the top of `styles.css`
  (Anton display, Space Grotesk UI, Inter body, Caveat marker accents).
- **Copy / metrics:** edit directly in the HTML. The proof numbers, case-study
  cards, and FAQ are placeholders — swap in real results when you have them.
- **Email:** `hello@kraftics.com` appears in the nav fallback, footer, and form
  error message. Find-and-replace if it changes.

## Accessibility & performance

- Responsive desktop → tablet → mobile; cards stack, type scales.
- Visible keyboard focus, skip link, `prefers-reduced-motion` respected.
- Semantic HTML, lazy-friendly inline SVG icons, long-cache headers on assets.
