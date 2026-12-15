# f1-type-website
This is a website i made in accordance to the motorsport Formula 1, and I wanted to add my own flair to it. It is not the cleanest website I have made, but I like to maximise the space given to me. 
An unofficial, analog telemetry and thermal-ticket styled Formula 1 fan archive built with static HTML, CSS, and vanilla JavaScript.

## Features
- index.html: Next-race countdown strip, featured dispatches, championship standings manifest, animated SVG circuit lap loop, and a local browser-cached Driver of the Day poll.
- schedule.html: Dynamic schedule powered by the Jolpica F1 API (with a local fallback calendar), automatic break/shutdown calculations, live clock, and timezone switching (Browser Local, UTC, and Track Local time).
- drivers.html, teams.html: Full 22-driver and 11-constructor manifests with live search filtering.
- video.html, grill-the-grid.html: Category-filtered video reel cards and a multi-question F1 trivia challenge.
- about.html, contact.html`: Project background, credits/sources, a Formspree-backed feedback form, and a first-visit fan disclaimer modal (reopenable from the footer).

## Tech Stack
- HTML5, CSS3 (`style.css` + page-specific styles), and vanilla JavaScript (`script.js`)
- Google Fonts (`Syne`, `Space Mono`, `Caveat`)
- Jolpica F1 API (`api.jolpi.ca`) for schedule data + Formspree for contact submissions

## Running Locally
Because the site uses `fetch()` for live schedule data, run it through a local web server (such as VS Code's Live Server extension or `python -m http.server`) rather than opening `index.html` directly via `file://`.

## Disclaimer
This is an independent, non-commercial fan project and is NOT affiliated with, endorsed by, or connected to Formula 1, the FIA, or any participating teams or drivers. All trademarks, team/driver names, and third-party media belong to their respective owners.
