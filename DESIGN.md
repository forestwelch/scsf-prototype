---
name: Skating Club of San Francisco
description: Public club website and its shared visual system.
colors:
  background: "#ffffff"
  foreground: "#2C3E50"
  brand-sky-blue: "#4BA3C3"
  brand-golden-yellow: "#F4B41A"
  brand-bridge-orange: "#C1502E"
  brand-royal-blue: "#1450A3"
  brand-off-white: "#F8F9FA"
  brand-charcoal: "#2C3E50"
typography:
  body:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
  display:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontWeight: 700
---

# Design system

## Overview

The public site pairs real club imagery with solid blue headers and spacious, light sections. Preserve the club's existing identity. The homepage uses an image-led hero. Interior pages use a strong title band and direct access to information.

## Colors

Use the named Tailwind tokens in [app/globals.css](app/globals.css). Royal blue anchors the header and interior title bands. Charcoal carries body and heading text. Golden yellow marks primary actions against blue or imagery. Bridge orange accents links and outlined actions. Off-white and light sky blue tint separate content sections. Check contrast in the actual component and its interaction states.

## Typography

[app/layout.tsx](app/layout.tsx) loads Geist Sans. Keep the bold heading hierarchy in the homepage and [SitePageHeader](components/SitePageHeader.tsx). Keep supporting copy short enough to scan on a phone.

## Layout

Reuse [Container](components/Container.tsx) for the `max-w-7xl` content width and responsive gutters. Stack content on narrow screens and add columns when the content supports comparison. Main navigation switches to the mobile menu below the Tailwind `lg` breakpoint. Preserve clear focus, menu dismissal, and usable touch targets across sizes.

## Components

Reuse the public header and footer, the page header, the homepage carousel, and the existing Sanity-backed card patterns. Use the carousel's image overlay where needed for text legibility. The current site uses Tailwind 4 and local components. There is no `components.json` or configured shadcn theme in this checkout. Treat a future shadcn setup as a shared architecture decision.

## Do's and Don'ts

- Use named tokens and existing utilities. Hardcoded colors in new component styles are prohibited.
- Reserve icon cards for real destinations, such as coaches or the test schedule. Generic three-column icon grids are prohibited.
- Unprompted purple or blue gradients and filler marketing copy are prohibited.
- Keep club photos, labels, links, and alt text editable in Sanity.
