# Atomic Horizon website

Source for [www.atomichorizon.net](https://www.atomichorizon.net/). It is a static site built with [Hugo](https://gohugo.io/) and deployed to GitHub Pages.

## Run it locally

You need Hugo 0.152 or newer (`brew install hugo` on macOS). On versions before 0.171 that has to be the extended edition; from 0.171 every edition works. The site is tested on 0.152, which the deploy uses, and on 0.172.

```sh
hugo server
```

Open <http://localhost:1313/>. The page reloads when you save a file.

The first build downloads numbers and images from Roblox, so it needs a network connection. If Roblox can't be reached, the local site still builds: it prints a warning and shows the fallback numbers and a placeholder image.

## Where things live

| What | Where |
| --- | --- |
| Home page copy (hero, services, studio, process) | `content/_index.md` |
| Projects, one file each | `content/projects/` |
| Studio page | `content/about/_index.md` |
| Contact page | `content/contact.md` |
| Team members | `data/team.yaml` |
| Contact email, social links, menu | `hugo.yaml` |
| Page templates | `layouts/` |
| Styles | `assets/css/main.css` |
| Logo files | `assets/brand/` |
| Fonts, glass textures, favicons, share image | `static/` |

## Add or edit a project

Each project is a Markdown file in `content/projects/`. The front matter drives the card, the page header, and the numbers. The body is the write-up.

```toml
+++
title = 'The Block'
description = 'One or two sentences. Shown on cards, under the page title, and in search results.'
weight = 10                 # order on the site, lowest first. The lowest one is featured on the home page.
badge = 'Client work'       # small tag on the card
universeId = '8292068736'   # Roblox universe ID. Turns on live numbers and images.

[action]                    # main button on the project page
  label = 'Visit The Block'
  url = 'https://www.roblox.com/games/95047916580305/The-Block'

[[facts]]                   # short label and value pairs under the title
  label = 'Client'
  value = 'Roblox'

[[stats]]                   # big numbers. Live ones come from Roblox.
  live = 'visits'           # visits, favorites, rating, playing, or members
  fallback = '168M+'        # shown if Roblox can't be reached
  label = 'Visits'
[[stats]]
  value = '50'              # or a fixed value
  label = 'Players per server'

[pitch]                     # "Work with us" box beside the write-up
  title = 'Planning a live event on Roblox?'
  text = 'Tell us about the show, the audience, and the date.'
+++
```

To find a universe ID, open `https://apis.roblox.com/universes/v1/places/<placeId>/universe`, using the place ID from the game's URL.

A project that isn't on Roblox can set `cover` to an image URL instead of `universeId`. See `content/projects/order.md`.

## Live Roblox data

Nothing from Roblox is typed in by hand. On every build the site asks Roblox's public APIs for:

- visits, favorites, and like ratio for every project with a `universeId`
- the experience thumbnails, used as the cover and gallery
- the member count of the Roblox community (`params.roblox.groupId` in `hugo.yaml`)
- avatar headshots for the team

Images are downloaded, resized, and published with the site, so visitors never load anything from Roblox directly.

Project cards use the cover and up to four more gallery images. The featured card cycles through them while it is in view. Other cards preview them on hover or keyboard focus. Visitors who prefer reduced motion see the covers only.

Two things to know:

- **Deploys are strict.** If Roblox can't be reached during a production build, the build fails and the live site stays as it is. Set `params.roblox.strict: false` in `hugo.yaml` to deploy with fallback numbers and placeholder art instead.
- **Numbers are as fresh as the last deploy.** They update every time the site is published. To refresh them without a code change, run the deploy workflow by hand from the Actions tab. Locally, responses are cached for 12 hours. Run `hugo server --ignoreCache` to refresh sooner.

In templates, `{{ partial "stat-value.html" ... }}` resolves a stat. In Markdown, use the shortcode: `{{< stat live="visits" of="combat-arena" fallback="400M+" >}}`.

## Brand

The site follows the Atomic Horizon Brand Guidelines (Winter 2026). The rules that matter when editing:

- **Color.** Deep Black `#181818` to Bright White `#FFFFFF`, with greys between. The black is never pure black. Atomic Orange `#FC3E21` is the one accent. Use it for buttons and small highlights, not for large blocks of text.
- **Type.** Space Grotesk for headlines and copy. Space Mono for labels and for italics, since Space Grotesk has no italic. Both are self-hosted from `static/fonts/`.
- **Logo.** The one-color lockup (mark plus the Atomic wordmark) is the default. The mark on its own stays black or white. Orange only ever appears on the mark, and only when the wordmark is next to it.
- **Texture.** Shattered glass on a dark background, from `static/brand/`. Keep it away from body text.

All colors and fonts are variables at the top of `assets/css/main.css`.

## Deploy

Pushing to `main` builds and publishes the site with GitHub Actions (`.github/workflows/hugo.yml`). The workflow can also be started by hand from the Actions tab, which is the way to refresh the Roblox numbers when nothing else has changed.
