# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

"期货气象图" — a static frontend dashboard for monitoring weather conditions across China's major commodity production regions. No build tools, no frameworks, no package.json. Served directly from the filesystem or any static server.

## File architecture

- **`index.html`** — Three-panel layout: left sidebar (commodity list + search), center (Leaflet map), right sidebar (weather detail + Chart.js charts + region comparison). Loads Leaflet, Chart.js, and Font Awesome from CDN.
- **`data.js`** — All static data: `COMMODITY_DATA` (regions grouped by commodity/category), `ALERT_THRESHOLDS`, `WMO_WEATHER_CODES`. The single source of truth for what commodities and regions exist.
- **`app.js`** — All application logic. Global `STATE` object drives everything. Key subsystems: map rendering with DivIcon markers colored by temperature, Open-Meteo API fetching with mock fallback on failure, 7-day temperature (line) and precipitation (bar) Chart.js charts, weather alert classification, side-by-side region comparison (up to 4), collapsible panels, keyboard shortcuts.
- **`style.css`** — Dark theme via CSS custom properties on `:root`. Collapsible side panels, responsive breakpoints at 1200px and 900px. Leaflet popup/marker overrides.

## How to run

Open `index.html` directly in a browser, or serve with any static server:

```sh
npx serve .          # Node
python -m http.server 8080   # Python
```

## Key architectural patterns

- **State is centralized** in the `STATE` object (`app.js:1`). No framework — all UI updates are imperative DOM manipulation driven by state changes.
- **Weather cache** keyed by `lat_lng` (`STATE.weatherCache`). Multiple commodities sharing the same region coordinate reuse cached data. Deduplication happens in `fetchAllWeatherData()`.
- **Open-Meteo API** (`api.open-meteo.com/v1/forecast`) — free, no API key. One request per coordinate. Falls back to `generateMockWeather()` (latitude-based synthetic data) on network failure.
- **Auto-refresh** every 30 minutes via `setInterval` in the `DOMContentLoaded` handler.
- **Weather alerts** triaged into `danger` / `warning` / `normal` by `checkWeatherAlerts()` using `ALERT_THRESHOLDS`. Each commodity's aggregate alert state determines the dot color in the sidebar.
- **Region comparison** accumulates clicked regions (max 4, oldest evicted) into `STATE.comparedRegions`. Multiple commodities can be compared side by side.

## Adding a new commodity or region

Edit `data.js` — add an entry to the appropriate category in `COMMODITY_DATA`. Each region needs `name`, `lat`, `lng`, `production` (description string), `area`. No other files need changes; the rendering is data-driven.

## CSS conventions

- All color/spacing/sizing tokens are CSS custom properties on `:root` (see `style.css:8-25`).
- Side panels use `--panel-width` (default 320px); collapsible via `.collapsed` class.
- Dark theme throughout; backgrounds are slate/blue-gray tones (`#0f172a`, `#1e293b`).
