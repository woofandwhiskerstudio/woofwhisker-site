# Woof & Whisker Studio website

Static site for [woofwhisker.nl](https://woofwhisker.nl): plain HTML, CSS and JavaScript, no build step.
All text, prices, links and photos live in `content/*.json`, which the control panel (`/admin`) edits.

## Structure

```
index.html            Home
commissions.html      Commissions (status, suit info, prices, timeline, form)
gallery.html          Gallery per year
thanks.html           Shown after sending the commission form
404.html              Page not found
netlify.toml          Hosting config (no build step, headers, clean URLs)
assets/css/           fonts, base (tokens, type, buttons, images), layout (header/footer), components (pages)
assets/fonts/         Self-hosted Young Serif + Nunito Sans (OFL)
assets/js/            content loader, sprinkle, scrollspy, lightbox
content/              settings.json, home.json, commissions.json, gallery.json
admin/                Decap CMS control panel (index.html + config.yml)
uploads/              Photos uploaded through the control panel
```

## Run locally

The pages load their content with `fetch`, so open them through a local server, not by double-clicking:

```
npx serve .
```

To try the control panel locally without logging in, run in a second terminal:

```
npx decap-server
```

then open `http://localhost:3000/admin/`.

## Commission status

`commissionsOpen` in `content/settings.json` (or the "Commissions open" switch in the control panel) controls:
the header pill, the status banner, the sidebar label and whether the commission form is shown.

## Still to do before going live

- [ ] Transfer the repo to the owner's GitHub account, then update `repo` in `admin/config.yml`
- [ ] Create the Netlify site from this repo (publish directory: `.`, no build command)
- [ ] Set up GitHub OAuth for the control panel on Netlify
- [ ] Turn on email notifications for the `commission` form in Netlify
- [ ] Confirm the commission form fields with the owner
- [ ] Add the real photos (`uploads/`) and fill in alt texts
- [ ] Add a share image at `uploads/og-image.jpg` (1200×630) for link previews
- [ ] Fill in the Instagram, Telegram, email, ToS and Trello links in `content/settings.json`
- [ ] Add the maker's name and line on the team card
- [ ] Point the woofwhisker.nl DNS to Netlify and check HTTPS
