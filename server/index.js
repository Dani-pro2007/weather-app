// server/index.js
const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
require('dotenv').config();

const app = express();
app.use(cors()); // Allows Vercel to talk to Render

const PORT = process.env.PORT || 5000;
const API_KEY = process.env.WEATHER_API_KEY; // Stored safely in .env

app.get('/api/weather', async (req, res) => {
  const { city } = req.query;
  try {
    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=10&aqi=yes&alerts=yes`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Backend failed to fetch weather" });
  }
});

app.get('/', async(req , res)=>{
  res.send('<h1> Running Successful </h1>')
})

app.listen(PORT, () => console.log(`Server running on ${PORT}`));