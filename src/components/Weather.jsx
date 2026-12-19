import { useState } from 'react';
import axios from 'axios';
import './Weather.css';

// Turn the API weather code into a simple label and icon
function getCondition(code) {
  if (code === 0) return { text: 'Clear sky', icon: '☀️' };
  if (code === 1) return { text: 'Mainly clear', icon: '🌤️' };
  if (code === 2) return { text: 'Partly cloudy', icon: '⛅' };
  if (code === 3) return { text: 'Overcast', icon: '☁️' };
  if (code <= 48) return { text: 'Fog', icon: '🌫️' };
  if (code <= 67) return { text: 'Rain', icon: '🌧️' };
  if (code <= 77) return { text: 'Snow', icon: '❄️' };
  if (code <= 82) return { text: 'Rain showers', icon: '🌦️' };
  return { text: 'Thunderstorm', icon: '⛈️' };
}

function Weather() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getWeather = async () => {
    if (!city.trim()) {
      setError('Please Enter a city name');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setWeather(null);

      const locationUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
      const locationResponse = await axios.get(locationUrl);
      console.log('Location API:', locationResponse.data);
      const place = locationResponse.data.results && locationResponse.data.results[0];

      if (!place) {
        setError('City not found. Please try another city');
        return;
      }

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure`;
      const weatherResponse = await axios.get(weatherUrl);
      console.log('Weather API:', weatherResponse.data);
      const current = weatherResponse.data.current;
      const condition = getCondition(current.weather_code);

      setWeather({
        name: place.name,
        country: place.country_code,
        text: condition.text,
        icon: condition.icon,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        pressure: Math.round(current.surface_pressure),
      });
    } catch (err) {
      console.log('API error:', err);
      setError('Could not load weather. Check your internet and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2>Weather App</h2>
      <p className="hint">Check the current weather of any city</p>

      <div className="search-form">
        <div className="search-row">
          <input
            type="text"
            placeholder="Enter City Name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={loading}
          />
          <button type="button" onClick={getWeather} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="message">Loading weather...</p>}

      {weather && (
        <article className="card">
          <div className="card-top">
            <div>
              <h3>
                {weather.name}, {weather.country}
              </h3>
              <p>{weather.text}</p>
            </div>
            <span className="icon">{weather.icon}</span>
          </div>

          <p className="temp">
            {weather.temp}
            <span>°C</span>
          </p>

          <div className="stats">
            <div>
              <p>Feels like</p>
              <strong>{weather.feelsLike}°C</strong>
            </div>
            <div>
              <p>Humidity</p>
              <strong>{weather.humidity}%</strong>
            </div>
            <div>
              <p>Wind</p>
              <strong>{weather.wind} km/h</strong>
            </div>
            <div>
              <p>Pressure</p>
              <strong>{weather.pressure} hPa</strong>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}

export default Weather;
