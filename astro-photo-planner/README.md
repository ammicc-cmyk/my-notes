# Astro Site Planner

A personal, install-as-an-app (PWA) tool for planning astrophotography sessions.
It answers the three questions every night-sky shoot starts with: **where** will
the Sun, Moon, planets and the Milky Way core be, **when** is the sky actually
dark, and **will the weather cooperate**?

No accounts, no backend, no API keys — it's a static site that runs entirely
in your browser and talks directly to free public data sources.

## Core idea

A map of your shooting location with a **sky-dome compass** overlaid on it:
a circle where the center is straight up (zenith) and the edge is the
horizon. Sun, Moon, visible planets and the Milky Way core are each drawn as
a line from the center out to their position — azimuth sets the angle,
altitude sets how close to the center they are. Below-horizon objects show
as faint, dashed markers pinned to the edge in their compass direction, so
you can see at a glance *where* something will rise before it does.

A time slider scrubs that compass up to 7 days into the future, so you can
preview "what will the sky look like at 11pm next Thursday" before you drive
anywhere.

## Features

### Location
- GPS on load (asks immediately, no default city baked in)
- Manual search (OpenStreetMap/Nominatim geocoding)
- Click-to-select or drag the marker on the map
- Saved spots, stored locally in the browser (`localStorage`), no login

### Sky compass (the circle-with-arrows view)
- Sun and Moon: azimuth, altitude, and (for the Moon) phase + % illumination
- 5 naked-eye planets (Mercury–Saturn)
- Milky Way galactic core position (fixed RA/Dec target, converted to
  az/alt for your site and time — the thing that matters for framing the
  core over a foreground)
- 7-day time slider drives every position live

### Astronomical & twilight times
- Sunrise/sunset
- Civil / nautical / astronomical twilight, both dawn and dusk
- "Astronomical night" window (Sun below −18°) — the real imaging window
- Moonrise/moonset
- Galactic-core-above-horizon window
- A visual **tonight's timeline** bar: twilight phases as a gradient strip,
  with overlaid bands showing when the Moon and the galactic core are up —
  so you can see the true dark-sky, moon-free imaging window at a glance

### Weather & atmospheric conditions
- Cloud cover, split by low/mid/high layer, plus humidity, dew point,
  wind and visibility (Open-Meteo)
- Seeing and transparency indices — the two numbers that actually matter
  for astrophotography beyond "is it cloudy" (7Timer! ASTRO product)
- A 7-day outlook of best-to-worst nights, each card summarizing cloud
  cover, seeing, transparency and that night's moon illumination; click a
  card to jump the compass and timeline straight to that night

### Night mode
- Toggleable dark-red interface (the astrophotography-standard way to check
  your phone without blowing out your night vision) — also desaturates and
  red-shifts the map tiles, not just the UI chrome

## Data sources (all free, no API key)

| Data | Source | Notes |
|---|---|---|
| Sun/Moon/planet positions, rise/set, twilight | [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT) | Runs fully client-side, vendored in `vendor/astronomy.min.js` |
| Milky Way core position | Fixed J2000 RA/Dec (Sgr A*), converted with the same engine | Precession is ~0.02°/decade — irrelevant at these timescales |
| Base map | [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles | Standard raster tiles + attribution |
| Geocoding search | [Nominatim](https://nominatim.org) | Rate-limited to casual/manual use per its usage policy |
| Cloud cover, humidity, wind, visibility | [Open-Meteo](https://open-meteo.com) | CORS-enabled, no key |
| Seeing / transparency | [7Timer! ASTRO product](http://www.7timer.info/doc.php?lang=en) | Older service; if it doesn't send CORS headers in your deployment, the app fails soft and shows "N/A" instead of breaking |

## Known limitations / Phase 2 ideas

- **Light pollution overlay**: there's no free, key-less *tile API* for this
  worth hard-coding. The toggle exists in the UI and the layer wiring is in
  `js/map.js` (`LIGHT_POLLUTION_TILE_URL`) — point it at a self-hosted
  tileset (e.g. rendered from the VIIRS/World Atlas 2015 dataset) to light
  it up.
- **Frame planning** (aligning a foreground subject with where the Milky Way
  core or Moon will be at a specific time, à la PhotoPills) was flagged as
  "nice to have." The compass already gives you the azimuth/altitude math to
  build this — next step would be an AR camera overlay or a "tap a landmark
  on the map, get its bearing" tool.
- **7Timer CORS**: if seeing/transparency consistently show "N/A" in your
  browser, that's a CORS block from 7Timer's server, not a bug here. A tiny
  serverless proxy would fix it without needing an API key.
- Offline caching only covers the app shell (HTML/CSS/JS/vendor libs) via
  the service worker — weather/astro data is always fetched live, since it
  was explicitly not a requirement to plan offline in the field.

## Running it

No build step. From this directory:

```sh
python3 -m http.server 8080
# or: npx serve .
```

Then open `http://localhost:8080`. For GPS/geolocation to work, most
browsers require either `localhost` or HTTPS — both are fine, `file://`
is not.

To deploy, it's a static site: GitHub Pages, Netlify, Cloudflare Pages, or
any plain file host all work with zero configuration.

## Project layout

```
astro-photo-planner/
  index.html            App shell
  manifest.webmanifest  PWA metadata
  sw.js                 App-shell service worker (installable, not offline-data)
  css/style.css         Layout + themes (incl. red night mode)
  js/
    astro.js            Sun/Moon/planet/galactic-core math (Astronomy Engine wrapper)
    compass.js           SVG sky-dome renderer
    weather.js           Open-Meteo + 7Timer fetchers
    map.js                Leaflet map, GPS, search
    storage.js            localStorage settings + saved spots
    app.js                Wires it all together
  vendor/                Vendored MIT/BSD libraries (no CDN dependency)
```
