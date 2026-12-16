# Sreejan Dahal – Portfolio

Personal portfolio built by hand with plain HTML, CSS and JavaScript. No frameworks and no build step.
The theme is a green printed circuit board with gold traces and interactive components.

## Features
- SVG traces routed between board components on desktop
- Board power-on, profile reveal and panel transitions that respect reduced motion
- A pulse animation and a site-wide probe cursor for fine pointers
- Keyboard-accessible dialogs for work, projects, skills, certifications and contact
- Live Nepal-time clock and copy-to-clipboard email button

## Structure
```
index.html        page markup
css/style.css     theme tokens, layout, components
js/main.js        trace routing, pulse, dialogs, clock, copy
assets/           favicon and probe cursor
404.html          custom not-found page
CNAME             custom domain for GitHub Pages
```

## Run locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000

## Deploy on GitHub Pages
1. Create a repo (for example `portfolio`) and push these files to the `main` branch.
2. In the repo go to Settings > Pages, set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. With the `CNAME` file present, the site is served at `https://sreejandahal.com.np` once DNS is set up (below).

## Use your domain (sreejandahal.com.np, Cloudflare DNS)
1. The repo already contains a `CNAME` file. In Settings > Pages > Custom domain, enter `sreejandahal.com.np` and save.
2. In Cloudflare DNS, add four `A` records for the root domain pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
3. Add a `CNAME` record for `www` pointing to `hyperhighlander.github.io`.
4. Set the records to "DNS only" (grey cloud) until GitHub issues the HTTPS certificate, then tick "Enforce HTTPS".

## Customising
Colours and fonts are CSS variables at the top of `css/style.css`. Edit the text directly in `index.html`.

## How the board works
The navigation, LED circuit, section buttons and Get in touch button connect to the main chip. `js/main.js` routes the gold SVG traces from the chip pins to each component. Click or tap anywhere on the main chip to send a pulse, or focus it and press Enter or Space. At 1000 pixels and below, the components use a compact layout without traces. Activating the chip highlights the components directly in this layout and when reduced motion is enabled.
