const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const cityChips = document.querySelectorAll('.city-chip');
const statusMsg = document.getElementById('status-msg');
const weatherContent = document.getElementById('weather-content');

const cityNameEl = document.getElementById('city-name');
const weatherDescEl = document.getElementById('weather-desc');
const currentTempEl = document.getElementById('current-temp');
const windSpeedEl = document.getElementById('wind-speed');
const humidityEl = document.getElementById('humidity');
const feelsLikeEl = document.getElementById('feels-like');
const forecastGrid = document.getElementById('forecast-grid');

function getWeatherLabel(code) {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 67) return 'Rainy';
  if (code <= 77) return 'Snowfall';
  if (code <= 82) return 'Rain Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Cloudy';
}

async function fetchWeather(city) {
  statusMsg.textContent = `Loading weather for ${city}...`;
  weatherContent.classList.add('hidden');

  try {
    const geoParams = new URLSearchParams({
      name: city,
      count: '1',
      language: 'en',
      format: 'json'
    });

    const geoRes = await fetch(`https://open-meteo.com{geoParams.toString()}`);
    if (!geoRes.ok) {
      throw new Error(`Geocoding error (${geoRes.status})`);
    }
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      statusMsg.textContent = `Could not find "${city}". Try another city name.`;
      return;
    }

    const place = geoData.results[0];

    const weatherParams = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      timezone: 'auto',
      forecast_days: '5'
    });

    const weatherRes = await fetch(`https://open-meteo.com{weatherParams.toString()}`);
    if (!weatherRes.ok) {
      throw new Error(`Forecast error (${weatherRes.status})`);
    }
    const weatherData = await weatherRes.json();

    renderWeather(place, weatherData);
  } catch (error) {
    statusMsg.textContent = `Error: ${error.message}`;
  }
}

function renderWeather(place, data) {
  const current = data.current;
  const daily = data.daily;

  cityNameEl.textContent = `${place.name}, ${place.country}`;
  weatherDescEl.textContent = getWeatherLabel(current.weather_code);
  currentTempEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

  forecastGrid.innerHTML = '';
  for (let i = 0; i < daily.time.length; i++) {
    const dateObj = new Date(daily.time[i] + 'T00:00:00');
    const dayName = i === 0 ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);
    const desc = getWeatherLabel(daily.weather_code[i]);

    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <div class="day">${dayName}</div>
      <div class="desc">${desc}</div>
      <div class="temps">${maxTemp}° / ${minTemp}°</div>
    `;
    forecastGrid.appendChild(card);
  }

  statusMsg.textContent = '';
  weatherContent.classList.remove('hidden');
}

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    fetchWeather(city);
    cityInput.value = '';
  }
});

cityChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    fetchWeather(chip.dataset.city);
  });
});

fetchWeather('Durban');
