// Weather app — barebones version.
// Data comes from Open-Meteo (https://open-meteo.com), which is free and needs no API key.
//
// Flow:
//   1. User types a city and submits the form.
//   2. We look up matching places (geocoding API).
//   3. One match  -> fetch its weather right away.
//      Many matches -> show a list so the user can pick the right one.
//   4. Fetch current weather (forecast API) and show it.

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const matchesEl = document.getElementById("matches");
const matchList = document.getElementById("match-list");
const weatherEl = document.getElementById("weather");

// WMO weather codes -> plain-language descriptions.
// Full list: https://open-meteo.com/en/docs (see "WMO Weather interpretation codes")
const WEATHER_CODES = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Freezing fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Light freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Light snow showers",
  86: "Snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  hide(matchesEl);
  hide(weatherEl);
  setStatus(`Searching for "${query}"…`);

  try {
    const places = await findPlaces(query);

    if (places.length === 0) {
      setStatus(`No city found for "${query}". Check the spelling or try a nearby larger city.`);
    } else if (places.length === 1) {
      await showWeather(places[0]);
    } else {
      showMatches(places);
    }
  } catch (error) {
    console.error(error);
    setStatus("Couldn't reach the weather service. Check your connection and try again.");
  }
});

// Step 2: city name -> list of matching places
async function findPlaces(name) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=5&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Geocoding failed: ${response.status}`);
  const data = await response.json();
  return data.results ?? [];
}

// Step 3b: let the user pick between places with the same name
function showMatches(places) {
  matchList.innerHTML = "";
  for (const place of places) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = describePlace(place);
    button.addEventListener("click", () => {
      hide(matchesEl);
      showWeather(place).catch((error) => {
        console.error(error);
        setStatus("Couldn't reach the weather service. Check your connection and try again.");
      });
    });
    item.append(button);
    matchList.append(item);
  }
  setStatus(`${places.length} places match. Pick one.`);
  show(matchesEl);
}

// Step 4: place -> current weather on screen
async function showWeather(place) {
  setStatus(`Loading weather for ${place.name}…`);

  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    timezone: "auto",
  });

  const response = await fetch(`${FORECAST_URL}?${params}`);
  if (!response.ok) throw new Error(`Forecast failed: ${response.status}`);
  const data = await response.json();
  const now = data.current;

  document.getElementById("place-name").textContent = describePlace(place);
  document.getElementById("temperature").textContent = `${Math.round(now.temperature_2m)}°F`;
  document.getElementById("condition").textContent = WEATHER_CODES[now.weather_code] ?? "Unknown conditions";
  document.getElementById("feels-like").textContent = `${Math.round(now.apparent_temperature)}°F`;
  document.getElementById("humidity").textContent = `${now.relative_humidity_2m}%`;
  document.getElementById("wind").textContent = `${Math.round(now.wind_speed_10m)} mph`;
  document.getElementById("updated").textContent = `Local time of reading: ${formatLocalTime(now.time)}`;

  setStatus("");
  show(weatherEl);
}

// "Springfield, Illinois, United States"
function describePlace(place) {
  return [place.name, place.admin1, place.country].filter(Boolean).join(", ");
}

// Open-Meteo returns local time like "2026-12-12T10:45" (already in the city's timezone)
function formatLocalTime(isoLocal) {
  const [date, time] = isoLocal.split("T");
  return `${date} ${time}`;
}

function setStatus(message) {
  statusEl.textContent = message;
}

function show(el) {
  el.hidden = false;
}

function hide(el) {
  el.hidden = true;
}
