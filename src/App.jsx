import axios from "axios";
import { useState } from "react";
import SearchBox from "./components/SearchBox";
import WeatherCard from "./components/WeatherCard";
import ForecastList from "./components/ForecastList";

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);

  const apiKey = "74294e014ba7a4e2e2b8d58f37eac826";

  // Fetch by city
  const fetchWeather = async (city) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
      );
      handleWeatherData(res.data);
    } catch {
      alert("City not found!");
    } finally {
      setLoading(false);
    }
  };

  // Fetch by location
  const fetchWeatherByLocation = async (lat, lon) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );
      handleWeatherData(res.data);
    } catch {
      alert("Unable to fetch location weather");
    } finally {
      setLoading(false);
    }
  };

  // Handle weather data
  const handleWeatherData = (data) => {
    const today = data.list[0];

    setWeather({
      city: data.city.name,
      temp: Math.round(today.main.temp),
      desc: today.weather[0].description,
      humidity: today.main.humidity,
      wind: today.wind.speed,
    });

    const daily = data.list
      .filter((item) => item.dt_txt.includes("12:00:00"))
      .map((day) => ({
        date: new Date(day.dt_txt).toLocaleDateString("en-US", {
          weekday: "short",
        }),
        temp: Math.round(day.main.temp),
        desc: day.weather[0].description,
        icon: day.weather[0].icon,
      }));

    setForecast(daily);
  };

  // Use my location
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeatherByLocation(latitude, longitude);
      },
      () => {
        alert("Location permission denied");
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#f2f2f2] px-6">
      {/* Header */}
      <div className="flex items-center justify-between py-6">
        <h1 className="text-blue-600 text-2xl font-bold flex items-center gap-2">
          🌦️ Weather Forecast
        </h1>

        <div className="flex items-center gap-2">
          <SearchBox onSearch={fetchWeather} />

          <button
            onClick={handleUseMyLocation}
            className="bg-blue-500 text-white px-6 h-11 rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
          >
             Use My Location
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <p className="text-center mt-10 text-gray-600">Loading...</p>
      ) : (
        <>
          <WeatherCard weather={weather} />
          <ForecastList forecast={forecast} />
        </>
      )}
    </div>
  );
}

export default App;
