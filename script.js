const apiKey = "390c3e46603e8181844cc54547f60223";
let chart;

async function fetchWeather(city) {

  const current = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
  ).then(res => res.json());

  const forecast = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`
  ).then(res => res.json());

  displayCurrent(current);
  displayForecast(forecast);
  fetchAQI(current.coord.lat, current.coord.lon);
}

function searchWeather() {
  const city = document.getElementById("cityInput").value;
  fetchWeather(city);
}

function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(pos => {
    fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
  });
}

async function fetchWeatherByCoords(lat, lon) {

  const current = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  ).then(res => res.json());

  const forecast = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
  ).then(res => res.json());

  displayCurrent(current);
  displayForecast(forecast);
  fetchAQI(lat, lon);
}

function displayCurrent(data) {
  document.getElementById("cityName").innerText = data.name;
  document.getElementById("temperature").innerText = data.main.temp + "°C";
  document.getElementById("description").innerText = data.weather[0].description;
  document.getElementById("humidity").innerText = data.main.humidity;
  document.getElementById("pressure").innerText = data.main.pressure;
  document.getElementById("wind").innerText = data.wind.speed;
  document.getElementById("visibility").innerText = data.visibility;
  document.getElementById("sunrise").innerText =
    new Date(data.sys.sunrise * 1000).toLocaleTimeString();
  document.getElementById("sunset").innerText =
    new Date(data.sys.sunset * 1000).toLocaleTimeString();

  document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

function displayForecast(data) {
  const container = document.getElementById("forecastContainer");
  container.innerHTML = "";

  const temps = [];
  const labels = [];

  data.list.slice(0, 8).forEach(item => {

    temps.push(item.main.temp);
    labels.push(new Date(item.dt * 1000).getHours() + ":00");

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <h4>${new Date(item.dt * 1000).toLocaleDateString()}</h4>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
      <p>${item.main.temp}°C</p>
    `;

    container.appendChild(card);
  });

  renderChart(labels, temps);
}

function renderChart(labels, temps) {
  const ctx = document.getElementById("tempChart").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature °C",
        data: temps,
        borderColor: "white",
        backgroundColor: "rgba(255,255,255,0.3)",
        tension: 0.4
      }]
    },
    options: {
      plugins: { legend: { labels: { color: "white" } } },
      scales: {
        x: { ticks: { color: "white" } },
        y: { ticks: { color: "white" } }
      }
    }
  });
}

async function fetchAQI(lat, lon) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`
  );
  const data = await res.json();
  document.getElementById("aqiValue").innerText =
    "AQI Level: " + data.list[0].main.aqi;
}
