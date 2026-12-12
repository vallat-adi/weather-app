# weather-app

Check the current weather for any city in the world.

Type a city name, pick the right place if several share the name, and see the temperature, conditions, feels-like temperature, humidity and wind.

## How it works

- `index.html` holds the page structure
- `style.css` holds the styles
- `app.js` holds the logic: it looks up the city with the Open-Meteo geocoding API, then fetches its current weather from the Open-Meteo forecast API

There's no framework and no build step. Weather data comes from [Open-Meteo](https://open-meteo.com/), which is free and needs no API key.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Deploy

The site is hosted on Vercel and deploys automatically on every push to `main`.

## Status

Barebones v1: it works, but the UX is still unpolished. The UX gets designed in later iterations.
