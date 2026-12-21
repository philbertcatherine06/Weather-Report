import { useEffect, useState } from 'react';
import axios from 'axios';
import './Weather.css';

const TEXT = {
  en: {
    app: 'Weather Report',
    tagline: "Today's weather at a glance",
    today: 'Today',
    hourly: 'Hourly',
    week: 'Week',
    compare: 'Compare',
    saved: 'Saved',
    search: 'Type a city',
    go: 'Find',
    near: 'My GPS',
    save: 'Bookmark city',
    unsave: 'Remove bookmark',
    recent: 'Recent',
    tip: 'What to do',
    rain: 'Rain chance',
    vs: 'City to compare',
    emptySave: 'No bookmarks yet.',
    updated: 'Updated just now',
    humidity: 'Humidity',
    wind: 'Wind Speed',
    visibility: 'Visibility',
    pressure: 'Pressure',
    sunrise: 'Sunrise',
    feels: 'Feels like',
    high: 'H',
    low: 'L',
    lightBreeze: 'Light breeze',
    moderateBreeze: 'Moderate breeze',
    strongWind: 'Strong wind',
    clearView: 'Clear view',
    hazy: 'Hazy',
    lowPressure: 'Low pressure',
    highPressure: 'High pressure',
    clear: 'Clear sky',
    mainlyClear: 'Mainly clear',
    partlyCloudy: 'Partly cloudy',
    overcast: 'Overcast',
    fog: 'Fog',
    drizzle: 'Drizzle',
    rainy: 'Rainy',
    snow: 'Snow',
    thunder: 'Thunderstorm',
    walk: 'Good time for a short walk outside.',
    umbrella: 'Carry an umbrella and avoid long bike rides.',
    snowTip: 'Wear warm layers and walk carefully.',
    fogTip: 'Drive slow. Keep headlights on.',
    heatTip: 'Drink water. Avoid noon sun.',
    jacket: 'Take a jacket before you go out.',
    emptyCity: 'Please enter a city name',
    notFound: 'City not found. Please try another city',
    loadFail: 'Could not load weather. Check your internet and try again.',
    compareNotFound: 'Compare city not found.',
    compareFail: 'Compare request failed.',
    noGps: 'GPS is not available.',
    gpsFail: 'Could not use GPS.',
    gpsDenied: 'GPS permission denied.',
  },
  ta: {
    app: 'வானிலை அறிக்கை',
    tagline: 'இன்றைய வானிலை ஒரு பார்வையில்',
    today: 'இன்று',
    hourly: 'மணிநேரம்',
    week: 'வாரம்',
    compare: 'ஒப்பீடு',
    saved: 'சேமிப்பு',
    search: 'நகரம் எழுதுங்கள்',
    go: 'தேடு',
    near: 'என் இடம்',
    save: 'நகரத்தை சேமி',
    unsave: 'நீக்கு',
    recent: 'சமீபத்தியவை',
    tip: 'என்ன செய்வது',
    rain: 'மழை வாய்ப்பு',
    vs: 'ஒப்பிடும் நகரம்',
    emptySave: 'இன்னும் சேமிப்பு இல்லை.',
    updated: 'இப்போது புதுப்பிக்கப்பட்டது',
    humidity: 'ஈரப்பதம்',
    wind: 'காற்றின் வேகம்',
    visibility: 'தெரிவுநிலை',
    pressure: 'அழுத்தம்',
    sunrise: 'சூரிய உதயம்',
    feels: 'உணர்வு',
    high: 'அதிக',
    low: 'குறைவு',
    lightBreeze: 'மெதுவான காற்று',
    moderateBreeze: 'மிதமான காற்று',
    strongWind: 'கடும் காற்று',
    clearView: 'தெளிவான பார்வை',
    hazy: 'மூடுபனி',
    lowPressure: 'குறைந்த அழுத்தம்',
    highPressure: 'அதிக அழுத்தம்',
    clear: 'தெளிவான வானம்',
    mainlyClear: 'பெரும்பாலும் தெளிவு',
    partlyCloudy: 'சிறிது மேகமூட்டம்',
    overcast: 'முழு மேகம்',
    fog: 'மூடுபனி',
    drizzle: 'தூறல்',
    rainy: 'மழை',
    snow: 'பனி',
    thunder: 'இடி மின்னல்',
    walk: 'வெளியே சிறிது நடக்க நல்ல நேரம்.',
    umbrella: 'குடை எடுத்துச் செல்லுங்கள். நீண்ட பைக் பயணத்தை தவிர்க்கவும்.',
    snowTip: 'சூடான ஆடை அணியுங்கள். கவனமாக நடவுங்கள்.',
    fogTip: 'மெதுவாக ஓட்டுங்கள். ஹெட்லைட் போடுங்கள்.',
    heatTip: 'தண்ணீர் குடியுங்கள். நண்பகல் வெயிலை தவிர்க்கவும்.',
    jacket: 'வெளியே செல்வதற்கு முன் ஜாக்கெட் எடுங்கள்.',
    emptyCity: 'நகரத்தின் பெயரை எழுதுங்கள்',
    notFound: 'நகரம் கிடைக்கவில்லை. வேறு நகரம் முயற்சிக்கவும்',
    loadFail: 'வானிலை ஏற்ற முடியவில்லை. இணையத்தை பார்த்து மீண்டும் முயற்சிக்கவும்.',
    compareNotFound: 'ஒப்பிடும் நகரம் கிடைக்கவில்லை.',
    compareFail: 'ஒப்பீடு கோரிக்கை தோல்வி.',
    noGps: 'GPS கிடைக்கவில்லை.',
    gpsFail: 'GPS பயன்படுத்த முடியவில்லை.',
    gpsDenied: 'GPS அனுமதி மறுக்கப்பட்டது.',
  },
};

function getCondition(code) {
  if (code === 0) return { key: 'clear', icon: '☀️' };
  if (code === 1) return { key: 'mainlyClear', icon: '🌤️' };
  if (code === 2) return { key: 'partlyCloudy', icon: '⛅' };
  if (code === 3) return { key: 'overcast', icon: '☁️' };
  if (code <= 48) return { key: 'fog', icon: '🌫️' };
  if (code <= 57) return { key: 'drizzle', icon: '🌦️' };
  if (code <= 67) return { key: 'rainy', icon: '🌧️' };
  if (code <= 77) return { key: 'snow', icon: '❄️' };
  if (code <= 82) return { key: 'rainy', icon: '🌦️' };
  return { key: 'thunder', icon: '⛈️' };
}

function advice(data, t) {
  if (!data) return '';
  if (data.key === 'rainy' || data.key === 'drizzle' || data.rain >= 50) return t.umbrella;
  if (data.key === 'snow') return t.snowTip;
  if (data.key === 'fog') return t.fogTip;
  if (data.temp >= 33) return t.heatTip;
  if (data.temp <= 14) return t.jacket;
  return t.walk;
}

function windLabel(speed, t) {
  if (speed < 12) return t.lightBreeze;
  if (speed < 29) return t.moderateBreeze;
  return t.strongWind;
}

function readList(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch (err) {
    return [];
  }
}

async function loadCityWeather(query) {
  const locationUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`;
  const locationResponse = await axios.get(locationUrl);
  const place = locationResponse.data.results && locationResponse.data.results[0];
  if (!place) return null;

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure&hourly=temperature_2m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&forecast_days=5&timezone=auto`;
  const weatherResponse = await axios.get(weatherUrl);
  const current = weatherResponse.data.current;
  const hourly = weatherResponse.data.hourly;
  const daily = weatherResponse.data.daily;
  const now = Date.now();
  const hours = [];
  let visibility = 10;

  for (let i = 0; i < hourly.time.length; i += 1) {
    const stamp = new Date(hourly.time[i]).getTime();
    if (stamp >= now - 30 * 60 * 1000) {
      if (hours.length === 0 && hourly.visibility) {
        visibility = hourly.visibility[i] / 1000;
      }
      hours.push({
        time: hourly.time[i],
        temp: hourly.temperature_2m[i],
        ...getCondition(hourly.weather_code[i]),
      });
    }
    if (hours.length === 8) break;
  }

  return {
    name: place.name,
    country: place.country_code || '',
    temp: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    pressure: current.surface_pressure,
    visibility,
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
  };
}

function BrandMark() {
  return (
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
  );
}

function Weather() {
  const [lang, setLang] = useState('en');
  const [city, setCity] = useState('');
  const [otherCity, setOtherCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [other, setOther] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('C');
  const [page, setPage] = useState('today');
  const [saved, setSaved] = useState(() => readList('wr-saved'));
  const [recent, setRecent] = useState(() => readList('wr-recent'));
  const t = TEXT[lang];
  const locale = lang === 'ta' ? 'ta-IN' : 'en-US';

  const temp = (value) => {
    if (value == null) return '--';
    return unit === 'F' ? Math.round((value * 9) / 5 + 32) : Math.round(value);
  };

  const remember = (name) => {
    const next = [name, ...recent.filter((item) => item !== name)].slice(0, 5);
    setRecent(next);
    localStorage.setItem('wr-recent', JSON.stringify(next));
  };

  const getWeather = async (query = city) => {
    const name = (query || '').trim();
    if (!name) {
      setError('emptyCity');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const data = await loadCityWeather(name);
      if (!data) {
        setWeather(null);
        setError('notFound');
        return;
      }
      setWeather(data);
      setCity(data.name);
      remember(data.name);
      setPage('today');
    } catch (err) {
      console.log('API error:', err);
      setError('loadFail');
    } finally {
      setLoading(false);
    }
  };

  const compareWeather = async () => {
    const name = otherCity.trim();
    if (!name) return;
    try {
      setLoading(true);
      const data = await loadCityWeather(name);
      if (!data) {
        setError('compareNotFound');
        return;
      }
      setOther(data);
      setPage('compare');
    } catch (err) {
      setError('compareFail');
    } finally {
      setLoading(false);
    }
  };

  const useGps = () => {
    if (!navigator.geolocation) {
      setError('noGps');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const reverseUrl = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}`;
          const reverse = await axios.get(reverseUrl);
          const place = reverse.data.results && reverse.data.results[0];
          await getWeather(place ? place.name : 'Chennai');
        } catch (err) {
          setError('gpsFail');
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError('gpsDenied');
      }
    );
  };

  const bookmarked = weather && saved.includes(weather.name);

  const toggleSave = () => {
    if (!weather) return;
    const next = bookmarked
      ? saved.filter((item) => item !== weather.name)
      : [...saved, weather.name];
    setSaved(next);
    localStorage.setItem('wr-saved', JSON.stringify(next));
  };

  useEffect(() => {
    getWeather('Madurai');
  }, []);

  const CityBox = ({ data, title }) => (
    <article className="box">
      <p className="kicker">{title}</p>
      <h2>
        {data.name}, {data.country}
      </h2>
      <p className="huge">
        {temp(data.temp)}°{unit}
      </p>
      <p>
        {data.icon} {t[data.key]}
      </p>
      <p>
        {t.rain}: {data.rain}%
      </p>
    </article>
  );

  return (
    <div className="shell">
      <nav className={`navbar ${lang === 'ta' ? 'ta' : 'en'}`}>
        <div className="brand">
          <BrandMark />
          <div>
            <b>{t.app}</b>
            <span>{t.tagline}</span>
          </div>
        </div>
        <div className="nav-links">
          {['today', 'hourly', 'week', 'compare', 'saved'].map((key) => (
            <button
              key={key}
              type="button"
              className={page === key ? 'on' : ''}
              onClick={() => setPage(key)}
            >
              {t[key]}
            </button>
          ))}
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
        {error && <p className="error">{t[error] || error}</p>}

        {weather && page === 'today' && (
          <section>
            <div className="pills">
              {recent.map((name) => (
                <button key={name} type="button" onClick={() => getWeather(name)}>
                  {name}
                </button>
              ))}
            </div>

            <div className="hero-row">
              <article className="spotlight">
                <h1>
                  {weather.name}, {weather.country}
                </h1>
                <p className="kicker">{t.updated}</p>
                <div className="hero-main">
                  <p className="huge">
                    {temp(weather.temp)}°{unit}
                  </p>
                  <span className="hero-icon">{weather.icon}</span>
                </div>
                <p className="condition">{t[weather.key]}</p>
                <p className="meta">
                  {t.feels} {temp(weather.feelsLike)}°{unit} | {t.high}: {temp(weather.high)}° {t.low}: {temp(weather.low)}°
                </p>
                <button type="button" className="gold" onClick={toggleSave}>
                  {bookmarked ? t.unsave : t.save}
                </button>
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
                  <p>{windLabel(weather.wind, t)}</p>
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
                  <p>{weather.visibility >= 8 ? t.clearView : t.hazy}</p>
                </article>
                <article className="tile">
                  <h3>🟢 {t.pressure}</h3>
                  <p className="value">{Math.round(weather.pressure)} hPa</p>
                  <p>{weather.pressure < 1013 ? t.lowPressure : t.highPressure}</p>
                </article>
                <article className="tile">
                  <h3>🌅 {t.sunrise}</h3>
                  <p className="value">
                    {new Date(weather.sunrise).toLocaleTimeString(locale, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </article>
              </div>
            </div>

            <div className="side-grid">
              <article className="panel">
                <h3>{t.tip}</h3>
                <p>{advice(weather, t)}</p>
              </article>
              <article className="panel">
                <h3>{t.week}</h3>
                <div className="bars">
                  {weather.days.map((day) => (
                    <div key={day.time}>
                      <span>{new Date(day.time).toLocaleDateString(locale, { weekday: 'short' })}</span>
                      <i style={{ height: `${Math.max(18, Math.abs(day.high) * 2)}px` }} />
                      <b>{temp(day.high)}°</b>
                    </div>
                  ))}
                </div>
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
                  <p>{new Date(hour.time).toLocaleTimeString(locale, { hour: 'numeric' })}</p>
                  <p>{hour.icon}</p>
                  <strong>{temp(hour.temp)}°</strong>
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
                  <h3>{new Date(day.time).toLocaleDateString(locale, { weekday: 'long' })}</h3>
                  <p>
                    {day.icon} {t[day.key]}
                  </p>
                  <p>
                    {temp(day.high)}° / {temp(day.low)}°
                  </p>
                  <p>
                    {t.rain} {day.rain}%
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'compare' && (
          <section>
            <h2>{t.compare}</h2>
            <div className="compare-form">
              <input
                value={otherCity}
                placeholder={t.vs}
                onChange={(e) => setOtherCity(e.target.value)}
              />
              <button type="button" onClick={compareWeather}>
                {t.go}
              </button>
            </div>
            <div className="compare-grid">
              {weather && <CityBox data={weather} title={weather.name} />}
              {other && <CityBox data={other} title={other.name} />}
            </div>
          </section>
        )}

        {page === 'saved' && (
          <section>
            <h2>{t.saved}</h2>
            {saved.length === 0 ? (
              <p className="empty">{t.emptySave}</p>
            ) : (
              <div className="pills">
                {saved.map((name) => (
                  <button key={name} type="button" onClick={() => getWeather(name)}>
                    {name}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Weather;
