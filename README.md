# Sreejan Dahal – Portfolio

Personal portfolio built by hand with plain HTML, CSS and JavaScript. No frameworks and no build step.
The theme is a dark PCB: violet traces that draw themselves in, glow under the cursor, and "power on" section pads as you scroll.

## Features
- Canvas-drawn PCB background with seeded, reproducible traces
- Intro animation, scroll-driven wire and pad lighting, probe-style custom cursor
- Live Nepal-time clock and copy-to-clipboard email button
- Responsive, keyboard-focus visible, respects `prefers-reduced-motion`

## Structure
```
index.html        page markup
css/style.css     theme tokens, layout, components
js/main.js        canvas background, scroll, clock, copy, cursor
assets/           favicon and future images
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
