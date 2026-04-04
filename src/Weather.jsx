/**
 * WeatherApp.jsx
 *
 * A clean, responsive weather dashboard built with React.
 * No extra npm packages needed — only React.
 *
 * Setup:
 *  1. Copy this file into your React project (src/WeatherApp.jsx)
 *  2. Import it in App.jsx:  import WeatherApp from "./WeatherApp";
 *  3. Render it:             <WeatherApp />
 *  4. Add Google Fonts to your public/index.html <head>:
 *     <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
 *
 * API: WeatherAPI.com (free tier — 1 million calls/month)
 *  - Key is embedded below for demo. In production, proxy through your backend.
 */

import { useState, useEffect, useCallback } from "react";

// ─── Config ────────────────────────────────────────────────────────────────────
const API_KEY = "a1b881ba0d9a49f18c3101943262903";
const API_BASE = "https://api.weatherapi.com/v1/forecast.json";

// ─── Constants ─────────────────────────────────────────────────────────────────
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TABS = ["Hourly", "10 Day", "Details"];

const WEATHER_ICONS = {
  sunny: "☀️", clear: "🌙", "partly cloudy": "⛅", cloudy: "☁️",
  overcast: "☁️", mist: "🌫️", fog: "🌫️", rain: "🌧️",
  drizzle: "🌦️", thunder: "⛈️", snow: "❄️", sleet: "🌨️", blizzard: "🌨️",
};

const MOON_ICONS = {
  "new moon": "🌑", "waxing crescent": "🌒", "first quarter": "🌓",
  "waxing gibbous": "🌔", "full moon": "🌕", "waning gibbous": "🌖",
  "last quarter": "🌗", "waning crescent": "🌘",
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const getWeatherIcon = (condition = "") => {
  const lower = condition.toLowerCase();
  for (const [key, icon] of Object.entries(WEATHER_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return "🌤️";
};

const getMoonIcon = (phase = "") => {
  const lower = phase.toLowerCase();
  for (const [key, icon] of Object.entries(MOON_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return "🌙";
};

const getSkyClass = (condition = "") => {
  const l = condition.toLowerCase();
  if (l.includes("sunny") || (l.includes("clear") && !l.includes("cloud"))) return "sunny";
  if (l.includes("rain") || l.includes("drizzle") || l.includes("thunder")) return "rainy";
  if (l.includes("cloud") || l.includes("overcast") || l.includes("mist") || l.includes("fog")) return "cloudy";
  return "sunny";
};

const toF = (c) => Math.round(c * 9 / 5 + 32);
const formatTemp = (c, unit) => unit === "C" ? `${Math.round(c)}°` : `${toF(c)}°`;
const formatWind = (kph, unit) => unit === "C" ? `${Math.round(kph)} km/h` : `${Math.round(kph * 0.621)} mph`;
const formatVis = (km, unit) => unit === "C" ? `${km} km` : `${Math.round(km * 0.621)} mi`;

const formatHour = (timeStr) => {
  const h = new Date(timeStr).getHours();
  return h === 0 ? "12am" : h === 12 ? "12pm" : h > 12 ? `${h - 12}pm` : `${h}am`;
};

// ─── Styles ────────────────────────────────────────────────────────────────────
const SKY_GRADIENTS = {
  sunny: "linear-gradient(160deg, #0a1f45 0%, #1254a0 45%, #2d82c8 80%, #5ab3e6 100%)",
  rainy: "linear-gradient(160deg, #0d1117 0%, #161e2e 45%, #1e2d42 80%, #2a3d56 100%)",
  cloudy: "linear-gradient(160deg, #1a1f2e 0%, #2d3548 45%, #3e4f65 80%, #5a6e82 100%)",
};

const styles = {
  // Layout
  app: (isMobile) => ({
    display: "grid",
    gridTemplateColumns: isMobile ? "1fr" : "380px 1fr",
    gridTemplateRows: isMobile ? "auto 1fr" : "1fr",
    height: isMobile ? "auto" : "100vh",
    minHeight: "100vh",
    fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    WebkitFontSmoothing: "antialiased",
  }),

  // Sky panel
  sky: (condition) => ({
    background: SKY_GRADIENTS[getSkyClass(condition)] || SKY_GRADIENTS.sunny,
    display: "flex",
    flexDirection: "column",
    transition: "background 1s ease",
    overflow: "hidden",
  }),

  skyTop: {
    padding: "22px 20px 0",
    display: "flex",
    gap: 10,
    alignItems: "center",
  },

  searchWrap: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 9,
    background: "rgba(255,255,255,0.13)",
    border: "0.5px solid rgba(255,255,255,0.2)",
    borderRadius: 12,
    padding: "9px 13px",
  },

  searchInput: {
    background: "none",
    border: "none",
    outline: "none",
    color: "#fff",
    fontFamily: "inherit",
    fontSize: 13,
    width: "100%",
  },

  unitToggle: {
    display: "flex",
    background: "rgba(255,255,255,0.13)",
    borderRadius: 9,
    padding: 3,
    gap: 2,
    flexShrink: 0,
  },

  unitBtn: (active) => ({
    border: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 12,
    fontWeight: 500,
    padding: "5px 10px",
    borderRadius: 7,
    background: active ? "rgba(255,255,255,0.28)" : "none",
    color: active ? "#fff" : "rgba(255,255,255,0.5)",
    transition: "all 0.2s",
  }),

  skyHero: {
    flex: 1,
    padding: "18px 20px 14px",
  },

  locLine: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    color: "rgba(255,255,255,0.85)",
    fontSize: 13.5,
    fontWeight: 500,
    marginBottom: 8,
  },

  tempRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  },

  bigTemp: {
    fontSize: 92,
    fontWeight: 300,
    color: "#fff",
    letterSpacing: -5,
    lineHeight: 1,
  },

  bigIcon: {
    fontSize: 58,
    lineHeight: 1,
    marginTop: 16,
  },

  condition: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 18,
    fontWeight: 400,
    marginTop: 4,
  },

  hiLo: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 13,
    marginTop: 3,
  },

  feelsLike: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 12,
    marginTop: 2,
  },

  alertBar: {
    marginTop: 14,
    background: "rgba(255,165,0,0.15)",
    border: "0.5px solid rgba(255,165,0,0.4)",
    borderRadius: 10,
    padding: "9px 13px",
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    color: "rgba(255,255,255,0.9)",
  },

  statsStrip: {
    display: "flex",
    background: "rgba(0,0,0,0.18)",
    borderTop: "0.5px solid rgba(255,255,255,0.1)",
  },

  stat: (last) => ({
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    padding: "11px 2px",
    borderRight: last ? "none" : "0.5px solid rgba(255,255,255,0.1)",
  }),

  statVal: {
    color: "#fff",
    fontSize: 11,
    fontWeight: 500,
  },

  statLabel: {
    color: "rgba(255,255,255,0.42)",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },

  // Content panel
  content: {
    background: "var(--surface, #f8f8f5)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minHeight: 0,
  },

  tabBar: {
    display: "flex",
    gap: 3,
    background: "rgba(0,0,0,0.05)",
    borderRadius: 12,
    padding: 4,
    margin: "18px 18px 14px",
    flexShrink: 0,
  },

  tabBtn: (active) => ({
    flex: 1,
    border: "none",
    fontFamily: "inherit",
    fontSize: 12,
    fontWeight: 500,
    padding: "7px 6px",
    borderRadius: 9,
    cursor: "pointer",
    background: active ? "#fff" : "none",
    color: active ? "#111" : "#888",
    boxShadow: active ? "0 1px 4px rgba(0,0,0,0.1)" : "none",
    transition: "all 0.2s",
  }),

  tabContent: {
    flex: 1,
    padding: "0 18px 24px",
    overflowY: "auto",
    minHeight: 0,
  },

  sectionLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    color: "#aaa",
    marginBottom: 12,
    fontWeight: 500,
  },

  // Hourly
  hourlyScroll: {
    display: "flex",
    gap: 6,
    overflowX: "auto",
    paddingBottom: 4,
    scrollbarWidth: "none",
  },

  hourCard: (isNow) => ({
    flexShrink: 0,
    background: isNow ? "#1a5fa0" : "rgba(0,0,0,0.04)",
    border: isNow ? "none" : "0.5px solid rgba(0,0,0,0.08)",
    borderRadius: 16,
    padding: "12px 10px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 5,
    minWidth: 58,
  }),

  hcTime: (isNow) => ({
    fontSize: 11,
    color: isNow ? "rgba(255,255,255,0.75)" : "#999",
    fontWeight: 500,
  }),

  hcTemp: (isNow) => ({
    fontSize: 13,
    fontWeight: 600,
    color: isNow ? "#fff" : "#111",
  }),

  hcRain: (isNow) => ({
    fontSize: 10,
    color: isNow ? "rgba(255,255,255,0.7)" : "#4a9fd4",
  }),

  // Daily
  dayRow: {
    display: "flex",
    alignItems: "center",
    padding: "11px 6px",
    borderBottom: "0.5px solid rgba(0,0,0,0.07)",
  },

  // Detail cards
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
  },

  detailCard: {
    background: "rgba(0,0,0,0.03)",
    border: "0.5px solid rgba(0,0,0,0.07)",
    borderRadius: 16,
    padding: "14px 15px",
  },

  dcLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    color: "#aaa",
    marginBottom: 8,
    fontWeight: 500,
  },

  dcVal: {
    fontSize: 26,
    fontWeight: 300,
    color: "#111",
    lineHeight: 1.1,
  },

  dcSub: {
    fontSize: 11,
    color: "#999",
    marginTop: 3,
  },

  progBar: {
    height: 4,
    background: "rgba(0,0,0,0.07)",
    borderRadius: 2,
    marginTop: 10,
    overflow: "hidden",
  },

  // Misc
  loadingMsg: {
    padding: "60px 0",
    textAlign: "center",
    color: "rgba(255,255,255,0.5)",
    fontSize: 14,
  },

  errorMsg: {
    padding: "40px 0",
    textAlign: "center",
    color: "rgba(255,120,120,0.85)",
    fontSize: 13,
  },

  contentLoading: {
    height: 200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#bbb",
    fontSize: 13,
  },
};

// ─── Sub-components ─────────────────────────────────────────────────────────────

function SearchInput({ onSearch }) {
  const [value, setValue] = useState("");
  return (
    <div style={styles.searchWrap}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        style={styles.searchInput}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim()) {
            onSearch(value.trim());
            setValue("");
          }
        }}
        placeholder="Search city…"
        autoComplete="off"
      />
    </div>
  );
}

function TempBar({ low, high, gMin, gMax }) {
  const total = gMax - gMin || 1;
  const left = ((low - gMin) / total) * 100;
  const width = Math.max(((high - low) / total) * 100, 8);
  return (
    <div style={{ width: 60, height: 3, background: "rgba(0,0,0,0.08)", borderRadius: 2, position: "relative", margin: "0 8px", flexShrink: 0 }}>
      <div style={{ position: "absolute", left: `${left}%`, width: `${width}%`, height: "100%", borderRadius: 2, background: "linear-gradient(90deg,#4a9fd4,#f0a03a)" }} />
    </div>
  );
}

function HourlyTab({ forecast, unit }) {
  const hours = forecast[0].hour;
  const nowHour = new Date().getHours();
  return (
    <div>
      <div style={styles.sectionLabel}>Hourly forecast</div>
      <div style={styles.hourlyScroll}>
        {hours.map((h, i) => {
          const hr = new Date(h.time).getHours();
          const isNow = hr === nowHour;
          return (
            <div key={i} style={styles.hourCard(isNow)}>
              <span style={styles.hcTime(isNow)}>{isNow ? "Now" : formatHour(h.time)}</span>
              <span style={{ fontSize: 20 }}>{getWeatherIcon(h.condition.text)}</span>
              <span style={styles.hcTemp(isNow)}>{formatTemp(h.temp_c, unit)}</span>
              {h.chance_of_rain > 0 && (
                <span style={styles.hcRain(isNow)}>💧{h.chance_of_rain}%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DailyTab({ forecast, unit }) {
  const allTemps = forecast.flatMap((d) => [d.day.maxtemp_c, d.day.mintemp_c]);
  const gMin = Math.min(...allTemps);
  const gMax = Math.max(...allTemps);
  return (
    <div>
      <div style={styles.sectionLabel}>10-day forecast</div>
      {forecast.map((d, i) => (
        <div key={i} style={{ ...styles.dayRow, borderBottom: i < forecast.length - 1 ? "0.5px solid rgba(0,0,0,0.07)" : "none" }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: "#111", width: 62, flexShrink: 0 }}>
            {i === 0 ? "Today" : DAYS[new Date(d.date).getDay()]}
          </span>
          <span style={{ fontSize: 18, marginRight: 8, flexShrink: 0 }}>{getWeatherIcon(d.day.condition.text)}</span>
          <span style={{ fontSize: 12, color: "#999", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {d.day.condition.text}
          </span>
          <span style={{ fontSize: 12, color: "#bbb", flexShrink: 0 }}>{formatTemp(d.day.mintemp_c, unit)}</span>
          <TempBar low={d.day.mintemp_c} high={d.day.maxtemp_c} gMin={gMin} gMax={gMax} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "#111", flexShrink: 0 }}>{formatTemp(d.day.maxtemp_c, unit)}</span>
        </div>
      ))}
    </div>
  );
}

function DetailsTab({ current, astro, unit }) {
  const aqi = current.air_quality;
  const aqiIdx = aqi?.["us-epa-index"] ?? null;
  const aqiInfo = !aqiIdx ? null
    : aqiIdx <= 1 ? ["Good", "#e8f5e9", "#2e7d32"]
    : aqiIdx <= 2 ? ["Moderate", "#fff8e1", "#f57f17"]
    : ["Unhealthy", "#fbe9e7", "#bf360c"];

  const uvPct = Math.min((current.uv / 11) * 100, 100);
  const uvLabel = current.uv < 3 ? "Low" : current.uv < 6 ? "Moderate" : current.uv < 8 ? "High" : "Very High";

  return (
    <div>
      <div style={styles.sectionLabel}>Air conditions</div>
      <div style={styles.detailGrid}>

        {/* UV Index */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>UV Index</div>
          <div style={styles.dcVal}>{Math.round(current.uv)}</div>
          <div style={styles.dcSub}>{uvLabel}</div>
          <div style={styles.progBar}>
            <div style={{ width: `${uvPct}%`, height: "100%", background: "linear-gradient(90deg,#4caf50,#ffeb3b,#ff9800,#f44336)" }} />
          </div>
        </div>

        {/* Sunrise / Sunset */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Sunrise / Sunset</div>
          {[["🌅", astro.sunrise], ["🌇", astro.sunset]].map(([emoji, time]) => (
            <div key={time} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
              <span style={{ fontSize: 16 }}>{emoji}</span>
              <span style={{ fontSize: 15, fontWeight: 500, color: "#111" }}>{time}</span>
            </div>
          ))}
        </div>

        {/* Humidity */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Humidity</div>
          <div style={styles.dcVal}>{current.humidity}<span style={{ fontSize: 14 }}>%</span></div>
          <div style={styles.dcSub}>Dew pt {formatTemp(current.dewpoint_c, unit)}</div>
          <div style={styles.progBar}>
            <div style={{ width: `${current.humidity}%`, height: "100%", background: "#4a9fd4", borderRadius: 2 }} />
          </div>
        </div>

        {/* Wind */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Wind</div>
          <div style={{ ...styles.dcVal, fontSize: 20 }}>{formatWind(current.wind_kph, unit)}</div>
          <div style={styles.dcSub}>{current.wind_dir} · Gust {formatWind(current.gust_kph, unit)}</div>
        </div>

        {/* Visibility */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Visibility</div>
          <div style={styles.dcVal}>{formatVis(current.vis_km, unit)}</div>
        </div>

        {/* Pressure */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Pressure</div>
          <div style={styles.dcVal}>{Math.round(current.pressure_mb)}<span style={{ fontSize: 13 }}> mb</span></div>
          <div style={{ ...styles.dcSub, color: current.pressure_mb > 1013 ? "#4caf50" : "#e24b4a", fontWeight: 500 }}>
            {current.pressure_mb > 1013 ? "↑ Rising" : "↓ Falling"}
          </div>
        </div>

        {/* Air Quality */}
        {aqi && (
          <div style={styles.detailCard}>
            <div style={styles.dcLabel}>Air Quality</div>
            <div style={styles.dcVal}>{Math.round(aqi.pm2_5)}</div>
            <div style={styles.dcSub}>PM2.5 µg/m³</div>
            {aqiInfo && (
              <span style={{ display: "inline-block", marginTop: 8, fontSize: 11, padding: "3px 9px", borderRadius: 6, fontWeight: 500, background: aqiInfo[1], color: aqiInfo[2] }}>
                {aqiInfo[0]}
              </span>
            )}
          </div>
        )}

        {/* Moon Phase */}
        <div style={styles.detailCard}>
          <div style={styles.dcLabel}>Moon Phase</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
            <span style={{ fontSize: 30 }}>{getMoonIcon(astro.moon_phase)}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#111" }}>{astro.moon_phase}</div>
              <div style={{ fontSize: 11, color: "#999", marginTop: 2 }}>Rise {astro.moonrise}</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────────
export default function WeatherApp() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [unit, setUnit]       = useState("C");
  const [tab, setTab]         = useState("Hourly");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Responsive breakpoint listener
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  // Fetch weather from WeatherAPI
  const fetchWeather = useCallback(async (query) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `${API_BASE}?key=${API_KEY}&q=${encodeURIComponent(query)}&days=10&aqi=yes&alerts=yes`
      );
      if (!res.ok) throw new Error("City not found. Try another name.");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-detect location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(`${pos.coords.latitude},${pos.coords.longitude}`),
        ()    => fetchWeather("New Delhi")
      );
    } else {
      fetchWeather("New Delhi");
    }
  }, [fetchWeather]);

  const cur     = data?.current;
  const loc     = data?.location;
  const today   = data?.forecast?.forecastday?.[0];
  const alerts  = data?.alerts?.alert || [];
  const conditionText = cur?.condition?.text || "";

  // ── Sky Panel ─────────────────────────────────────────────────────────────────
  const SkyPanel = () => (
    <div style={styles.sky(conditionText)}>
      {/* Top bar: search + unit toggle */}
      <div style={styles.skyTop}>
        <SearchInput onSearch={fetchWeather} />
        <div style={styles.unitToggle}>
          {["C", "F"].map((u) => (
            <button key={u} style={styles.unitBtn(unit === u)} onClick={() => setUnit(u)}>
              °{u}
            </button>
          ))}
        </div>
      </div>

      {/* Hero weather display */}
      <div style={styles.skyHero}>
        {loading && <div style={styles.loadingMsg}>Loading…</div>}
        {error   && <div style={styles.errorMsg}>{error}</div>}

        {!loading && !error && data && (
          <>
            <div style={styles.locLine}>
              <svg width="10" height="13" viewBox="0 0 10 13" fill="rgba(255,255,255,0.8)">
                <path d="M5 0C2.24 0 0 2.24 0 5c0 3.75 5 8 5 8s5-4.25 5-8c0-2.76-2.24-5-5-5zm0 6.5A1.5 1.5 0 1 1 5 3.5a1.5 1.5 0 0 1 0 3z" />
              </svg>
              {loc.name}, {loc.country}
            </div>

            <div style={styles.tempRow}>
              <div style={styles.bigTemp}>{formatTemp(cur.temp_c, unit)}</div>
              <div style={styles.bigIcon}>{getWeatherIcon(conditionText)}</div>
            </div>

            <div style={styles.condition}>{conditionText}</div>
            <div style={styles.hiLo}>H: {formatTemp(today.day.maxtemp_c, unit)} · L: {formatTemp(today.day.mintemp_c, unit)}</div>
            <div style={styles.feelsLike}>Feels like {formatTemp(cur.feelslike_c, unit)}</div>

            {alerts.length > 0 && (
              <div style={styles.alertBar}>
                <span style={{ fontSize: 14 }}>⚠️</span>
                <span>{alerts[0].headline}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Stats strip */}
      {!loading && !error && data && (
        <div style={styles.statsStrip}>
          {[
            { emoji: "💧", value: `${cur.humidity}%`,           label: "Humidity"   },
            { emoji: "💨", value: formatWind(cur.wind_kph, unit), label: "Wind"      },
            { emoji: "👁",  value: formatVis(cur.vis_km, unit),   label: "Visibility" },
            { emoji: "🌡", value: `${Math.round(cur.pressure_mb)}mb`, label: "Pressure" },
            { emoji: "☁️", value: `${cur.cloud}%`,               label: "Cloud"      },
          ].map(({ emoji, value, label }, i, arr) => (
            <div key={label} style={styles.stat(i === arr.length - 1)}>
              <span style={{ fontSize: 13 }}>{emoji}</span>
              <span style={styles.statVal}>{value}</span>
              <span style={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ── Content Panel ─────────────────────────────────────────────────────────────
  const ContentPanel = () => (
    <div style={styles.content}>
      {/* Tab bar */}
      <div style={styles.tabBar}>
        {TABS.map((t) => (
          <button key={t} style={styles.tabBtn(tab === t)} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={styles.tabContent}>
        {loading && (
          <div style={styles.contentLoading}>Fetching forecast…</div>
        )}

        {!loading && !error && data && (
          <>
            {tab === "Hourly" && (
              <HourlyTab forecast={data.forecast.forecastday} unit={unit} />
            )}
            {tab === "10 Day" && (
              <DailyTab forecast={data.forecast.forecastday} unit={unit} />
            )}
            {tab === "Details" && (
              <DetailsTab current={cur} astro={today.astro} unit={unit} />
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div style={styles.app(isMobile)}>
      <SkyPanel />
      <ContentPanel />
    </div>
  );
}