import axios from "axios";

const API_KEY = process.env.WEATHER_API_KEY;

export async function getWeather(city) {
  try {
    const res = await axios.get(
      `http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`
    );

    const temp = res.data.current.temp_c;
    const desc = res.data.current.condition.text;

    const formattedCity =
      city.charAt(0).toUpperCase() + city.slice(1);

    return `Weather in ${formattedCity} is ${temp}°C with ${desc}`;
  } catch (err) {
    console.error("Weather API error:", err.response?.data || err.message);
    return `Could not fetch weather for ${city}`;
  }
}
