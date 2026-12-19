import Weather from './components/Weather.jsx';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Weather Report</h1>
        <p>Search a city to see live weather.</p>
      </header>

      <main className="main">
        <Weather />
      </main>
    </div>
  );
}

export default App;
