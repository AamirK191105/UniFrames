# UniFrames

A professional image sharing network built for university communities. UniFrames lets students and staff share photos, follow each other, discover content, explore university events, and get directions to nearby universities in Dubai.

## Features

- **Authentication** – Register and sign in with username and password
- **Image Feed** – View posts from users you follow in a scrollable grid
- **Upload** – Post images with captions and tags
- **Search** – Find users by name or discover images by keyword/tag
- **University Events** – Browse upcoming events at Heriot-Watt, University of Wollongong Dubai, and Amity University
- **Directions** – Interactive map with turn-by-turn routes from Middlesex University Dubai to nearby universities (Heriot-Watt, Wollongong, Amity, BITS Pilani, Murdoch)
- **Profiles** – View follower/following counts and post history for any user

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | HTML5, CSS3, Vanilla JavaScript         |
| Maps     | [Leaflet.js](https://leafletjs.com/) 1.9.4 |
| Backend  | REST API served at `localhost:8080`     |

## Getting Started

### Prerequisites

- A running instance of the UniFrames backend API on port `8080`

### Running the Frontend

Serve the `public/` directory with any static file server. For example, using Python:

```bash
cd public
python3 -m http.server 3000
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note:** The frontend expects the API to be available at `http://localhost:8080/M00984919`. Update the `API_BASE` constant in `public/js/app.js` if your backend runs on a different host or port.

## Project Structure

```
UniFrames/
├── public/
│   ├── index.html       # Single-page application shell
│   ├── css/
│   │   └── styles.css   # Application styles
│   └── js/
│       └── app.js       # Frontend logic (auth, feed, upload, search, map)
├── uploads/             # User-uploaded images (served by the backend)
├── LICENSE
└── README.md
```

## License

This project is licensed under the [MIT License](LICENSE).
