---
name: Oceans design direction
description: Brand system and the signature hero animation concept for the Oceans VC community site.
---

# Oceans design direction

Premium, invite-only VC/PE club feel. Restraint is the luxury signal. Cream → dark → cream section rhythm.

**Brand tokens** (the only palette — no teal/green/gradient-soup):
- paper #F5F1E8 (warm cream bg), ink #15151B (near-black text/dark sections)
- indigo #4F46E5 (accent/CTA), indigo-soft #8B8DF5 (gradients/glow), haze #6B6B72 (muted text)
- signal nodes warm cream #FBF7EC, threads indigo. Eyebrows: uppercase, 0.18em tracking, 12px.

**Signature hero — vast ocean** (`client/src/components/home/Hero.tsx`):
- FINAL approach: a cinematic AI-generated ocean **image** (`attached_assets/generated_images/ocean_hero.png`, vast calm deep-indigo sea + glowing blue-hour horizon) as the background, with two gradient scrims (vertical + radial center) for cream-text legibility and a slow `kenburns` CSS zoom (`.animate-kenburns` in index.css, disabled under prefers-reduced-motion).
- **Procedural animation was rejected TWICE** by the user: first a star/constellation "Surfacing" concept, then a hand-rolled HTML5 Canvas ocean (layered sine waves + shimmer) — both called "looking very bad". Do NOT go back to canvas/procedural for this hero.
- **Why:** name = Oceans (vast, calm, premium); a real cinematic image reads reliably premium where hand-rolled canvas looked cheap. Generate ocean images via the media-generation `generateImage` callback (16:9, .png), not OpenAI/DALL-E (Portkey base has no image gen).
- Headline text lives in DOM at first paint for SEO; animation only enhances. Text fades in via a `phase` state on setTimeout. Approved headline structure (two-tone headline, subhead, two CTAs, tagline) — keep it when swapping backgrounds.
- Primary CTA = "Apply for Membership" (→ lu.ma/zq0i7u2g); secondary = "What is Oceans?" (→ `#what-is-oceans`). Site-wide the old "Request Invite" copy was renamed to "Apply for Membership" / "Membership Application" (data-testids left as `request-invite` for stability).

**Motion elsewhere:** smooth/slow/expensive easing `cubic-bezier(0.16,1,0.3,1)`, subtle 12–20px staggered scroll reveals (framer-motion is installed). Nothing bouncy.
