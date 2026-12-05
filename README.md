# UniFrames 📸

A university image-sharing web app for students in Dubai. Users can register, upload photos, follow other students, and see a personalised feed. It also includes user/content search, a university-events panel, and an interactive map that gives directions between Dubai universities.

**Tech stack:** JavaScript · HTML · CSS · Leaflet 1.9.4 · OSRM · OpenStreetMap · REST API

---

## Features

- **Authentication** — register and sign in.
- **Image upload** — choose an image, preview it, and post it to the feed.
- **Personalised feed** — shows images from accounts you follow.
- **Follow system** — follow/unfollow other students.
- **Profiles** — view your profile and activity.
- **Search** — find users and content by keyword.
- **University events** — browse events for nearby universities.
- **Directions map** — interactive Leaflet map with OSRM routing from Middlesex University Dubai to:
  - Heriot-Watt University Dubai
  - University of Wollongong Dubai
  - Amity University Dubai
  - Murdoch University Dubai
- **Client-side routing** — section navigation with browser history (`popstate`).

## Architecture

This repository contains the **front end** (static HTML/CSS/JavaScript). It talks to a separate REST API for authentication, uploads, feed, search, follow, profile, and events. The API base URL is configured in `public/js/app.js`:

```js
const API_BASE = "http://localhost:8080/M00984919";
```

> The backend service is not included in this repository. Point `API_BASE` at your own API instance to run the full app.

## Project structure

```
UniFrames/
├── public/
│   ├── index.html          # Single-page app shell (all sections)
│   ├── css/
│   │   └── styles.css      # Styling
│   └── js/
│       └── app.js          # App logic: auth, feed, upload, search, follow, map
├── uploads/                # Sample uploaded images
├── LICENSE
└── README.md
```

## Getting started

1. Clone the repository:
   ```bash
   git clone https://github.com/AamirK191105/UniFrames.git
   cd UniFrames
   ```

2. Start the backend API (served at `http://localhost:8080/M00984919`), or update `API_BASE` in `public/js/app.js` to your API URL.

3. Serve the front end with any static server, for example:
   ```bash
   npx serve public
   ```
   Then open the URL shown in your browser.

   > Opening `public/index.html` directly may work for the UI, but API calls will fail unless the app is served over HTTP and the backend is running.

## Notes

- The map uses **Leaflet** with **OpenStreetMap** tiles and **OSRM** for routing, so an internet connection is required for the map and directions.
- The `uploads/` folder contains sample images used during development.
- The API base URL is currently `localhost`, so it must be updated before deploying.

## What I learned

- Structuring a multi-section single-page app in vanilla JavaScript.
- Integrating a REST API for auth, file upload, feed, search, and social features.
- Working with mapping libraries (Leaflet) and a routing service (OSRM).
- Handling client-side routing and UI state across sections.

## Possible improvements

- Add likes and comments to posts.
- Move the API base URL into a config/env file.
- Add image compression and upload progress feedback.
- Add pagination or infinite scroll to the feed.
- Add automated tests for auth and feed logic.

## Licence

MIT — see `LICENSE`.
