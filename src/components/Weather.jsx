import { useEffect, useState } from 'react';
import axios from 'axios';
import './Weather.css';

// English and Tamil language words
const TEXT = {
  en: {
    app: 'Weather Report',
    tagline: "Today's weather at a glance",
    today: 'Today',
    hourly: 'Hourly',
    week: 'Week',
    search: 'Type a city',
    go: 'Find',
    near: 'My GPS',
    rain: 'Rain chance',
    humidity: 'Humidity',
    wind: 'Wind Speed',
    visibility: 'Visibility',
    pressure: 'Pressure',
    sunrise: 'Sunrise',
    feels: 'Feels like',
    updated: 'Updated just now',
    emptyCity: 'Please enter a city name',
    notFound: 'City not found. Please try another city',
    loadFail: 'Could not load weather. Check your internet and try again.',
    gpsDenied: 'GPS permission denied.',
  },
  ta: {
    app: 'வானிலை அறிக்கை',
    tagline: 'இன்றைய வானிலை ஒரு பார்வையில்',
    today: 'இன்று',
    hourly: 'மணிநேரம்',
    week: 'வாரம்',
    search: 'நகரம் எழுதுங்கள்',
    go: 'தேடு',
    near: 'என் இடம்',
    rain: 'மழை வாய்ப்பு',
    humidity: 'ஈரப்பதம்',
    wind: 'காற்றின் வேகம்',
    visibility: 'தெரிவுநிலை',
    pressure: 'அழுத்தம்',
    sunrise: 'சூரிய உதயம்',
    feels: 'உணர்வு',
    updated: 'இப்போது புதுப்பிக்கப்பட்டது',
    emptyCity: 'நகரத்தின் பெயரை எழுதுங்கள்',
    notFound: 'நகரம் கிடைக்கவில்லை. வேறு நகரம் முயற்சிக்கவும்',
    loadFail: 'வானிலை ஏற்ற முடியவில்லை. இணையத்தை பார்த்து மீண்டும் முயற்சிக்கவும்.',
    gpsDenied: 'GPS அனுமதி மறுக்கப்பட்டது.',
  },
};

// Open-Meteo weather_code -> icon + English label
function getCondition(code) {
  if (code === 0) return { text: 'Clear sky', icon: '☀️' };
  if (code === 1) return { text: 'Mainly clear', icon: '🌤️' };
  if (code === 2) return { text: 'Partly cloudy', icon: '⛅' };
  if (code === 3) return { text: 'Overcast', icon: '☁️' };
  if (code <= 48) return { text: 'Fog', icon: '🌫️' };
  if (code <= 57) return { text: 'Drizzle', icon: '🌦️' };
  if (code <= 67) return { text: 'Rainy', icon: '🌧️' };
  if (code <= 77) return { text: 'Snow', icon: '❄️' };
  if (code <= 82) return { text: 'Rainy', icon: '🌦️' };
  return { text: 'Thunderstorm', icon: '⛈️' };
}

function Weather() {
  const [lang, setLang] = useState('en');
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('C');
  const [page, setPage] = useState('today');
  const t = TEXT[lang];

  const showTemp = (value) => {
    if (value == null) return '--';
    if (unit === 'F') return Math.round((value * 9) / 5 + 32);
    return Math.round(value);
  };

  // Search button uses this. Mentor pattern: async + try/catch + await + axios GET
  const getWeather = async (query = city) => {
    const name = (query || '').trim();
    if (!name) {
      setError(t.emptyCity);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const locationUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`;
      const locationResponse = await axios.get(locationUrl);
      const place = locationResponse.data.results && locationResponse.data.results[0];

      if (!place) {
        setWeather(null);
        setError(t.notFound);
        return;
      }

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure&hourly=temperature_2m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise&forecast_days=5&timezone=auto`;
      const weatherResponse = await axios.get(weatherUrl);
      const current = weatherResponse.data.current;
      const hourly = weatherResponse.data.hourly;
      const daily = weatherResponse.data.daily;

      const hours = [];
      const now = Date.now();
      for (let i = 0; i < hourly.time.length && hours.length < 8; i += 1) {
        if (new Date(hourly.time[i]).getTime() >= now - 30 * 60 * 1000) {
          hours.push({
            time: hourly.time[i],
            temp: hourly.temperature_2m[i],
            ...getCondition(hourly.weather_code[i]),
          });
        }
      }

      setWeather({
        name: place.name,
        country: place.country_code || '',
        temp: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        pressure: current.surface_pressure,
        visibility: hourly.visibility ? hourly.visibility[0] / 1000 : 10,
        sunrise: daily.sunrise[0],
        high: daily.temperature_2m_max[0],
        low: daily.temperature_2m_min[0],
        rain: daily.precipitation_probability_max[0],
        ...getCondition(current.weather_code),
        hours,
        days: daily.time.map((time, i) => ({
          time,
          high: daily.temperature_2m_max[i],
          low: daily.temperature_2m_min[i],
          rain: daily.precipitation_probability_max[i],
          ...getCondition(daily.weather_code[i]),
        })),
      });
      setCity(place.name);
      setPage('today');
    } catch (err) {
      console.log('API error:', err);
      setError(t.loadFail);
    } finally {
      setLoading(false);
    }
  };

  const useGps = () => {
    if (!navigator.geolocation) {
      setError(t.gpsDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        axios
          .get(
            `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}`
          )
          .then((res) => {
            const place = res.data.results && res.data.results[0];
            getWeather(place ? place.name : 'Chennai');
          })
          .catch(() => setError(t.gpsDenied));
      },
      () => setError(t.gpsDenied)
    );
  };

  useEffect(() => {
    getWeather('Madurai');
  }, []);

  return (
    <div className="shell">
      <nav className="navbar">
        <div className="brand">
          <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="33" cy="16" r="9" fill="#ffb14a" />
            <circle cx="33" cy="16" r="6.2" fill="#ffd36a" />
            <path
              d="M14 32.5c-4.2 0-7.5-3-7.5-6.6 0-3.4 2.7-6.2 6.2-6.6 1.2-4 4.9-6.8 9.2-6.8 4.6 0 8.5 3.1 9.4 7.4 3.6.4 6.4 3.3 6.4 6.9 0 3.8-3.3 6.7-7.4 6.7H14z"
              fill="#eef4f8"
              stroke="#c5d4e0"
              strokeWidth="1.2"
            />
            <path d="M17 37.2c0 1.5-1.1 2.4-2.1 2.4s-2.1-.9-2.1-2.4 1.1-2.8 2.1-2.8 2.1 1.3 2.1 2.8z" fill="#5ec4ef" />
            <path d="M24.4 38.6c0 1.6-1.2 2.6-2.3 2.6s-2.2-1-2.2-2.6 1.1-3 2.2-3 2.3 1.4 2.3 3z" fill="#3db4e6" />
            <path d="M31.8 37.2c0 1.5-1.1 2.4-2.1 2.4s-2.1-.9-2.1-2.4 1.1-2.8 2.1-2.8 2.1 1.3 2.1 2.8z" fill="#5ec4ef" />
          </svg>
          <div>
            <b>{t.app}</b>
            <span>{t.tagline}</span>
          </div>
        </div>

        <div className="nav-links">
          <button type="button" className={page === 'today' ? 'on' : ''} onClick={() => setPage('today')}>
            {t.today}
          </button>
          <button type="button" className={page === 'hourly' ? 'on' : ''} onClick={() => setPage('hourly')}>
            {t.hourly}
          </button>
          <button type="button" className={page === 'week' ? 'on' : ''} onClick={() => setPage('week')}>
            {t.week}
          </button>
        </div>

        <div className="nav-search">
          <input
            value={city}
            placeholder={t.search}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && getWeather(city)}
          />
          <button type="button" onClick={() => getWeather(city)} disabled={loading}>
            {t.go}
          </button>
          <button type="button" className="alt" onClick={useGps}>
            {t.near}
          </button>
          <button type="button" className="alt" onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}>
            °{unit}
          </button>
          <button type="button" className="alt" onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}>
            {lang === 'en' ? 'தமிழ்' : 'EN'}
          </button>
        </div>
      </nav>

      <main className="stage">
        {error && <p className="error">{error}</p>}

        {weather && page === 'today' && (
          <section className="hero-row">
            <article className="spotlight">
              <h1>
                {weather.name}, {weather.country}
              </h1>
              <p className="kicker">{t.updated}</p>
              <div className="hero-main">
                <p className="huge">
                  {showTemp(weather.temp)}°{unit}
                </p>
                <span className="hero-icon">{weather.icon}</span>
              </div>
              <p className="condition">{weather.text}</p>
              <p className="meta">
                {t.feels} {showTemp(weather.feelsLike)}°{unit} | H: {showTemp(weather.high)}° L: {showTemp(weather.low)}°
              </p>
            </article>

            <div className="metrics">
              <article className="tile">
                <h3>💧 {t.humidity}</h3>
                <p className="value">{weather.humidity}%</p>
                <div className="bar hum">
                  <span style={{ width: `${weather.humidity}%` }} />
                </div>
              </article>
              <article className="tile">
                <h3>💨 {t.wind}</h3>
                <p className="value">{weather.wind} km/h</p>
              </article>
              <article className="tile">
                <h3>🌧️ {t.rain}</h3>
                <p className="value">{weather.rain}%</p>
                <div className="bar rain">
                  <span style={{ width: `${weather.rain}%` }} />
                </div>
              </article>
              <article className="tile">
                <h3>👁️ {t.visibility}</h3>
                <p className="value">{weather.visibility.toFixed(1)} km</p>
              </article>
              <article className="tile">
                <h3>🟢 {t.pressure}</h3>
                <p className="value">{Math.round(weather.pressure)} hPa</p>
              </article>
              <article className="tile">
                <h3>🌅 {t.sunrise}</h3>
                <p className="value">
                  {new Date(weather.sunrise).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </article>
            </div>
          </section>
        )}

        {weather && page === 'hourly' && (
          <section>
            <h2>{t.hourly}</h2>
            <div className="strip">
              {weather.hours.map((hour) => (
                <article key={hour.time}>
                  <p>{new Date(hour.time).toLocaleTimeString('en-US', { hour: 'numeric' })}</p>
                  <p>{hour.icon}</p>
                  <strong>{showTemp(hour.temp)}°</strong>
                </article>
              ))}
            </div>
          </section>
        )}

        {weather && page === 'week' && (
          <section>
            <h2>{t.week}</h2>
            <div className="week">
              {weather.days.map((day) => (
                <article key={day.time}>
                  <h3>{new Date(day.time).toLocaleDateString('en-US', { weekday: 'long' })}</h3>
                  <p>
                    {day.icon} {day.text}
                  </p>
                  <p>
                    {showTemp(day.high)}° / {showTemp(day.low)}°
                  </p>
                  <p>
                    {t.rain} {day.rain}%
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Weather;
