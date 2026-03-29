/**
 * WeatherApp.jsx — Simplified version
 * 
 * Dependencies: only React (no extra npm packages needed)
 * City search: Type city name and press Enter
 */

import { useState, useEffect, useCallback } from "react";

// ─── API Keys ──────────────────────────────────────────────────────────────────
const WEATHER_KEY = "a1b881ba0d9a49f18c3101943262903";

// ─── Data ──────────────────────────────────────────────────────────────────────
const WX_ICONS = {
  sunny: "☀️", clear: "🌙", "partly cloudy": "⛅", cloudy: "☁️",
  overcast: "☁️", mist: "🌫️", fog: "🌫️", rain: "🌧️",
  drizzle: "🌦️", thunder: "⛈️", snow: "❄️", sleet: "🌨️", blizzard: "🌨️",
};
const MOON_ICONS = {
  "new moon": "🌑", "waxing crescent": "🌒", "first quarter": "🌓",
  "waxing gibbous": "🌔", "full moon": "🌕", "waning gibbous": "🌖",
  "last quarter": "🌗", "third quarter": "🌗", "waning crescent": "🌘",
};
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TABS = ["Hourly", "10 Day", "Details", "Radar"];

// ─── Helpers ───────────────────────────────────────────────────────────────────
const icon = (c = "") => { 
  const l = c.toLowerCase(); 
  for (const [k, v] of Object.entries(WX_ICONS)) 
    if (l.includes(k)) return v; 
  return "🌤️"; 
};

const moonIcon = (p = "") => { 
  const l = p.toLowerCase(); 
  for (const [k, v] of Object.entries(MOON_ICONS)) 
    if (l.includes(k)) return v; 
  return "🌙"; 
};

const skyGrad = (c = "") => {
  const l = c.toLowerCase();
  if (l.includes("sunny") || (l.includes("clear") && !l.includes("cloud")))
    return "linear-gradient(175deg,#0a2255 0%,#1a5299 35%,#3a8fd0 70%,#72c4e8 100%)";
  if (l.includes("rain") || l.includes("drizzle") || l.includes("thunder"))
    return "linear-gradient(175deg,#111520 0%,#1c2840 35%,#2e3f60 70%,#4a5a80 100%)";
  if (l.includes("cloud") || l.includes("overcast") || l.includes("mist") || l.includes("fog"))
    return "linear-gradient(175deg,#1e2230 0%,#363d52 35%,#556070 70%,#7a8898 100%)";
  return "linear-gradient(175deg,#112045 0%,#1a5590 35%,#2899cc 70%,#60bbde 100%)";
};

const toF = (c) => Math.round(c * 9 / 5 + 32);
const T = (c, u) => u === "C" ? `${Math.round(c)}°` : `${toF(c)}°`;
const Wind = (kph, u) => u === "C" ? `${Math.round(kph)} km/h` : `${Math.round(kph * 0.621)} mph`;
const Vis = (km, u) => u === "C" ? `${km} km` : `${Math.round(km * 0.621)} mi`;
const fmtH = (t) => { 
  const h = new Date(t).getHours(); 
  return h === 0 ? "12am" : h === 12 ? "12pm" : h > 12 ? `${h-12}pm` : `${h}am`; 
};

// ─── Search Input (simplified) ────────────────────────────────────────────────
function SearchInput({ onSearch }) {
  const [value, setValue] = useState("");

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim()) {
      onSearch(value.trim());
      setValue("");
    }
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      background: "rgba(255,255,255,0.14)", borderRadius: 14,
      padding: "9px 14px", border: "0.5px solid rgba(255,255,255,0.2)", flex: 1
    }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.5">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search city…"
        style={{
          background: "none", border: "none", outline: "none", color: "#fff",
          fontSize: 14, width: "100%", fontFamily: "inherit"
        }}
      />
    </div>
  );
}

// ─── Sparkline ─────────────────────────────────────────────────────────────────
function Sparkline({ hours, unit }) {
  const d = hours.filter((_,i)=>i%2===0);
  const temps = d.map(h => unit==="C"?h.temp_c:toF(h.temp_c));
  const mn=Math.min(...temps), mx=Math.max(...temps);
  const W=500,H=72,px=10,py=18;
  const cx=(i)=>px+(i/(d.length-1))*(W-px*2);
  const cy=(t)=>H-py-((t-mn)/(mx-mn+0.01))*(H-py*2);
  const pts=temps.map((t,i)=>`${cx(i)},${cy(t)}`).join(" ");
  const area=`M${cx(0)},${H} `+temps.map((t,i)=>`L${cx(i)},${cy(t)}`).join(" ")+` L${cx(temps.length-1)},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:72,display:"block",marginTop:8}}>
      <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5ab5e8" stopOpacity="0.28"/>
        <stop offset="100%" stopColor="#5ab5e8" stopOpacity="0"/>
      </linearGradient></defs>
      <path d={area} fill="url(#sg)"/>
      <polyline points={pts} fill="none" stroke="#5ab5e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {temps.map((t,i)=>(
        <g key={i}>
          <circle cx={cx(i)} cy={cy(t)} r="3" fill="#5ab5e8"/>
          {i%3===0&&<text x={cx(i)} y={H-2} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.45)">{fmtH(d[i].time)}</text>}
        </g>
      ))}
    </svg>
  );
}

// ─── Small components ──────────────────────────────────────────────────────────
const SLabel = ({children}) => (
  <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:"0.8px",color:"var(--color-text-tertiary)",marginBottom:12,fontWeight:500}}>
    {children}
  </div>
);

function TempBar({low,high,gMin,gMax}) {
  const tot=gMax-gMin||1, left=((low-gMin)/tot)*100, w=((high-low)/tot)*100;
  return (
    <div style={{flex:1,height:4,background:"rgba(120,120,120,0.18)",borderRadius:2,margin:"0 10px",position:"relative"}}>
      <div style={{position:"absolute",left:`${left}%`,width:`${Math.max(w,10)}%`,height:"100%",borderRadius:2,background:"linear-gradient(90deg,#4a9fd4,#f0a03a)"}}/>
    </div>
  );
}

function DetailCard({label,children,col2}) {
  return (
    <div style={{background:"var(--color-background-secondary)",borderRadius:20,padding:"16px 18px",
      border:"0.5px solid var(--color-border-tertiary)",gridColumn:col2?"span 2":undefined}}>
      <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:"0.7px",color:"var(--color-text-tertiary)",marginBottom:8,fontWeight:500}}>{label}</div>
      {children}
    </div>
  );
}

const BigNum = ({n,unit:u,sub}) => (
  <div>
    <div style={{fontSize:28,fontWeight:300,color:"var(--color-text-primary)",lineHeight:1.1}}>{n}{u&&<span style={{fontSize:16}}>{u}</span>}</div>
    {sub&&<div style={{fontSize:12,color:"var(--color-text-secondary)",marginTop:3}}>{sub}</div>}
  </div>
);

// ─── Tab: Hourly ───────────────────────────────────────────────────────────────
function HourlyTab({forecast,unit}) {
  const hours=forecast[0].hour, now=new Date().getHours();
  return (
    <div>
      <SLabel>Hourly forecast</SLabel>
      <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4,scrollbarWidth:"none"}}>
        {hours.map((h,i)=>{
          const hr=new Date(h.time).getHours(), isNow=hr===now;
          return (
            <div key={i} style={{flexShrink:0,background:isNow?"#2d6ab1":"var(--color-background-secondary)",
              borderRadius:18,padding:"13px 10px",display:"flex",flexDirection:"column",
              alignItems:"center",gap:6,minWidth:60,
              border:isNow?"none":"0.5px solid var(--color-border-tertiary)"}}>
              <span style={{fontSize:12,color:isNow?"rgba(255,255,255,0.8)":"var(--color-text-secondary)",fontWeight:500}}>
                {isNow?"Now":fmtH(h.time)}
              </span>
              <span style={{fontSize:22}}>{icon(h.condition.text)}</span>
              <span style={{fontSize:14,fontWeight:600,color:isNow?"#fff":"var(--color-text-primary)"}}>{T(h.temp_c,unit)}</span>
              {h.chance_of_rain>0&&<span style={{fontSize:10,color:isNow?"rgba(255,255,255,0.75)":"#4a9fd4"}}>💧{h.chance_of_rain}%</span>}
            </div>
          );
        })}
      </div>
      <Sparkline hours={hours} unit={unit}/>
    </div>
  );
}

// ─── Tab: 10 Day ───────────────────────────────────────────────────────────────
function DailyTab({forecast,unit}) {
  const allT=forecast.flatMap(d=>[d.day.maxtemp_c,d.day.mintemp_c]);
  const gMin=Math.min(...allT), gMax=Math.max(...allT);
  return (
    <div>
      <SLabel>10-day forecast</SLabel>
      {forecast.map((d,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",padding:"11px 8px",
          borderBottom:i<forecast.length-1?"0.5px solid var(--color-border-tertiary)":"none",borderRadius:8}}>
          <span style={{fontSize:14,fontWeight:500,color:"var(--color-text-primary)",width:70,flexShrink:0}}>
            {i===0?"Today":DAYS[new Date(d.date).getDay()]}
          </span>
          <span style={{fontSize:20,marginRight:8,flexShrink:0}}>{icon(d.day.condition.text)}</span>
          <span style={{fontSize:12,color:"var(--color-text-secondary)",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
            {d.day.condition.text}
          </span>
          <span style={{fontSize:13,color:"var(--color-text-tertiary)",marginRight:4,flexShrink:0}}>{T(d.day.mintemp_c,unit)}</span>
          <TempBar low={d.day.mintemp_c} high={d.day.maxtemp_c} gMin={gMin} gMax={gMax}/>
          <span style={{fontSize:13,fontWeight:600,color:"var(--color-text-primary)",flexShrink:0}}>{T(d.day.maxtemp_c,unit)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Tab: Details ──────────────────────────────────────────────────────────────
function DetailsTab({cur,astro,unit}) {
  const aqi=cur.air_quality, aqiIdx=aqi?.["us-epa-index"]??null;
  const aqiInfo=aqiIdx<=1?["Good","#e8f5e9","#2e7d32"]:aqiIdx<=2?["Moderate","#fff8e1","#f57f17"]:["Unhealthy","#fbe9e7","#bf360c"];
  const uvLabel=cur.uv<3?"Low":cur.uv<6?"Moderate":cur.uv<8?"High":"Very High";
  const uvPct=Math.min((cur.uv/11)*100,100);
  return (
    <div>
      <SLabel>Air conditions</SLabel>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <DetailCard label="UV Index">
          <BigNum n={Math.round(cur.uv)} sub={uvLabel}/>
          <div style={{height:6,borderRadius:3,marginTop:10,background:"linear-gradient(90deg,#4caf50,#ffeb3b,#ff9800,#f44336)",position:"relative"}}>
            <div style={{position:"absolute",top:-3,left:`${uvPct}%`,transform:"translateX(-50%)",width:12,height:12,borderRadius:"50%",background:"#fff",border:"2px solid #555"}}/>
          </div>
        </DetailCard>

        <DetailCard label="Sunrise / Sunset">
          <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:4}}>
            {[["🌅",astro.sunrise],["🌇",astro.sunset]].map(([e,t])=>(
              <div key={t} style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:18}}>{e}</span>
                <span style={{fontSize:16,fontWeight:500,color:"var(--color-text-primary)"}}>{t}</span>
              </div>
            ))}
          </div>
        </DetailCard>

        <DetailCard label="Wind">
          <BigNum n={Math.round(cur.wind_kph)} sub={`${unit==="C"?"km/h":"mph"} · Gust ${Wind(cur.gust_kph,unit)}`}/>
          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:8}}>
            <div style={{width:36,height:36,borderRadius:"50%",border:"1.5px solid var(--color-border-secondary)",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",flexShrink:0}}>
              <div style={{position:"absolute",width:2,height:16,borderRadius:1,background:"linear-gradient(180deg,#e24b4a 50%,#aaa 50%)",transformOrigin:"center",transform:`rotate(${cur.wind_degree}deg)`}}/>
            </div>
            <span style={{fontSize:13,fontWeight:500,color:"var(--color-text-primary)"}}>{cur.wind_dir}</span>
          </div>
        </DetailCard>

        <DetailCard label="Air Quality">
          <BigNum n={aqi?Math.round(aqi.pm2_5):"—"} sub="PM2.5 µg/m³"/>
          {aqiIdx&&<span style={{display:"inline-block",marginTop:8,fontSize:12,padding:"3px 10px",borderRadius:8,fontWeight:500,background:aqiInfo[1],color:aqiInfo[2]}}>{aqiInfo[0]}</span>}
        </DetailCard>

        <DetailCard label="Humidity">
          <BigNum n={cur.humidity} unit="%" sub={`Dew pt ${T(cur.dewpoint_c,unit)}`}/>
          <div style={{height:4,background:"var(--color-background-primary)",borderRadius:2,marginTop:10}}>
            <div style={{width:`${cur.humidity}%`,height:"100%",background:"#4a9fd4",borderRadius:2}}/>
          </div>
        </DetailCard>

        <DetailCard label="Pressure">
          <BigNum n={Math.round(cur.pressure_mb)} sub="mb"/>
          <div style={{fontSize:13,marginTop:8,color:cur.pressure_mb>1013?"#4caf50":"#e24b4a",fontWeight:500}}>
            {cur.pressure_mb>1013?"↑ Rising":"↓ Falling"}
          </div>
        </DetailCard>

        <DetailCard label="Visibility">
          <BigNum n={cur.vis_km} sub={unit==="C"?"km":"mi"}/>
        </DetailCard>

        <DetailCard label="Cloud Cover">
          <BigNum n={cur.cloud} unit="%"/>
          <div style={{height:4,background:"var(--color-background-primary)",borderRadius:2,marginTop:10}}>
            <div style={{width:`${cur.cloud}%`,height:"100%",background:"#94a3b8",borderRadius:2}}/>
          </div>
        </DetailCard>
      </div>
    </div>
  );
}

// ─── Tab: Radar ────────────────────────────────────────────────────────────────
function RadarTab({forecast}) {
  const hours=forecast[0].hour, astro=forecast[0].astro;
  const maxR=Math.max(...hours.map(h=>h.precip_mm),0.1);
  const totalR=hours.reduce((a,h)=>a+h.precip_mm,0);
  const maxC=Math.max(...hours.map(h=>h.chance_of_rain));
  return (
    <div>
      <SLabel>Precipitation</SLabel>
      <div style={{display:"flex",gap:10,marginBottom:14}}>
        {[["Total today",`${totalR.toFixed(1)} mm`],["Max chance",`${maxC}%`]].map(([l,v])=>(
          <div key={l} style={{flex:1,background:"var(--color-background-secondary)",borderRadius:14,padding:14,border:"0.5px solid var(--color-border-tertiary)"}}>
            <div style={{fontSize:11,textTransform:"uppercase",letterSpacing:".7px",color:"var(--color-text-tertiary)"}}>{l}</div>
            <div style={{fontSize:24,fontWeight:300,color:"var(--color-text-primary)",marginTop:4}}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"flex-end",gap:2,height:70}}>
        {hours.map((h,i)=>(
          <div key={i} style={{flex:1,borderRadius:"3px 3px 0 0",minHeight:2,
            height:`${Math.max((h.precip_mm/maxR)*100,2)}%`,
            background:h.chance_of_rain>50?"#2d6ab1":"#7ec8e3",opacity:0.85}}
            title={`${h.precip_mm}mm`}/>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
        {hours.filter((_,i)=>i%6===0).map((h,i)=>(
          <span key={i} style={{fontSize:10,color:"var(--color-text-tertiary)"}}>{fmtH(h.time)}</span>
        ))}
      </div>
      <div style={{marginTop:20}}><SLabel>Moon phase</SLabel></div>
      <div style={{background:"var(--color-background-secondary)",borderRadius:16,padding:14,
        border:"0.5px solid var(--color-border-tertiary)",display:"flex",alignItems:"center",gap:14}}>
        <span style={{fontSize:40}}>{moonIcon(astro.moon_phase)}</span>
        <div>
          <div style={{fontSize:15,fontWeight:500,color:"var(--color-text-primary)"}}>{astro.moon_phase}</div>
          <div style={{fontSize:12,color:"var(--color-text-secondary)",marginTop:3}}>Rise {astro.moonrise} · Set {astro.moonset}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function WeatherApp() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C");
  const [tab, setTab] = useState("Hourly");
  const [mobile, setMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const r = () => setMobile(window.innerWidth < 768);
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
  }, []);

  const fetchWeather = useCallback(async (q) => {
    setLoading(true); setError("");
    try {
      const res = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${WEATHER_KEY}&q=${encodeURIComponent(q)}&days=10&aqi=yes&alerts=yes`);
      if (!res.ok) throw new Error("City not found.");
      setData(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(
          p => fetchWeather(`${p.coords.latitude},${p.coords.longitude}`),
          () => fetchWeather("New Delhi"))
      : fetchWeather("New Delhi");
  }, [fetchWeather]);

  const cur = data?.current, loc = data?.location, today = data?.forecast.forecastday[0];
  const alerts = data?.alerts?.alert || [];
  const gradient = skyGrad(data?.current.condition.text || "");

  // ── Sky panel ──────────────────────────────────────────────────────────────
  const Sky = () => (
    <div style={{background:gradient,transition:"background 1.2s",display:"flex",flexDirection:"column",height:"100%"}}>
      {/* Top bar */}
      <div style={{padding:mobile?"18px 18px 0":"26px 26px 0",display:"flex",alignItems:"center",gap:10}}>
        <SearchInput onSearch={fetchWeather}/>
        <div style={{display:"flex",background:"rgba(255,255,255,0.16)",borderRadius:12,padding:3,gap:2,flexShrink:0}}>
          {["C","F"].map(u=>(
            <button key={u} onClick={()=>setUnit(u)} style={{
              border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:13,
              padding:"4px 10px",borderRadius:10,transition:"all .2s",
              background:unit===u?"rgba(255,255,255,0.32)":"none",
              color:unit===u?"#fff":"rgba(255,255,255,0.6)",
              fontWeight:unit===u?500:400,
            }}>°{u}</button>
          ))}
        </div>
      </div>

      {/* Hero */}
      <div style={{flex:1,padding:mobile?"16px 18px 0":"20px 26px 0"}}>
        {loading&&<div style={{color:"rgba(255,255,255,0.65)",fontSize:15,padding:"60px 0",textAlign:"center"}}>Loading…</div>}
        {error&&<div style={{color:"rgba(255,120,120,0.9)",fontSize:14,padding:"60px 0",textAlign:"center"}}>{error}</div>}
        {!loading&&!error&&data&&(
          <>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:4}}>
              <svg width="10" height="13" viewBox="0 0 10 13" fill="rgba(255,255,255,0.8)">
                <path d="M5 0C2.24 0 0 2.24 0 5c0 3.75 5 8 5 8s5-4.25 5-8c0-2.76-2.24-5-5-5zm0 6.5A1.5 1.5 0 1 1 5 3.5a1.5 1.5 0 0 1 0 3z"/>
              </svg>
              <span style={{color:"rgba(255,255,255,0.9)",fontSize:mobile?14:16,fontWeight:500}}>{loc.name}, {loc.country}</span>
            </div>

            <div style={{display:"flex",alignItems:"flex-start"}}>
              <div style={{color:"#fff",fontSize:mobile?86:108,fontWeight:100,letterSpacing:-6,lineHeight:1}}>
                {T(cur.temp_c,unit)}
              </div>
              <div style={{marginLeft:12,paddingTop:mobile?18:24}}>
                <div style={{fontSize:mobile?54:68,lineHeight:1,filter:"drop-shadow(0 4px 16px rgba(0,0,0,0.25))"}}>
                  {icon(cur.condition.text)}
                </div>
              </div>
            </div>

            <div style={{color:"rgba(255,255,255,0.88)",fontSize:mobile?17:20,fontWeight:300,marginBottom:6}}>{cur.condition.text}</div>
            <div style={{color:"rgba(255,255,255,0.7)",fontSize:14,marginBottom:3}}>H: {T(today.day.maxtemp_c,unit)} · L: {T(today.day.mintemp_c,unit)}</div>
            <div style={{color:"rgba(255,255,255,0.55)",fontSize:13}}>Feels like {T(cur.feelslike_c,unit)}</div>
            <div style={{color:"rgba(255,255,255,0.4)",fontSize:12,marginTop:8}}>{loc.localtime?.split(" ")[1]} · {loc.tz_id}</div>

            {alerts.length>0&&(
              <div style={{marginTop:14,background:"rgba(255,165,0,0.2)",border:"0.5px solid rgba(255,165,0,0.45)",borderRadius:12,padding:"10px 14px",display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:16}}>⚠️</span>
                <span style={{fontSize:13,color:"#fff"}}>{alerts[0].headline}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Stats strip */}
      {!loading&&!error&&data&&(
        <div style={{display:"flex",borderTop:"0.5px solid rgba(255,255,255,0.14)",background:"rgba(255,255,255,0.09)"}}>
          {[
            {e:"💧",v:`${cur.humidity}%`,l:"Humidity"},
            {e:"💨",v:Wind(cur.wind_kph,unit),l:"Wind"},
            {e:"👁",v:Vis(cur.vis_km,unit),l:"Visibility"},
            {e:"🌡",v:`${Math.round(cur.pressure_mb)}mb`,l:"Pressure"},
            {e:"☁️",v:`${cur.cloud}%`,l:"Cloud"},
          ].map(({e,v,l},i,a)=>(
            <div key={l} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"12px 2px",
              borderRight:i<a.length-1?"0.5px solid rgba(255,255,255,0.1)":"none"}}>
              <span style={{fontSize:14}}>{e}</span>
              <span style={{color:"#fff",fontSize:11,fontWeight:500}}>{v}</span>
              <span style={{color:"rgba(255,255,255,0.5)",fontSize:9,textTransform:"uppercase",letterSpacing:"0.4px"}}>{l}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ── Content panel ──────────────────────────────────────────────────────────
  const Content = () => (
    <div style={{background:"var(--color-background-primary)",padding:mobile?"18px 16px 32px":"26px 26px 36px",overflowY:"auto",height:"100%"}}>
      {!loading&&!error&&data&&(
        <>
          {/* Tab bar */}
          <div style={{display:"flex",gap:4,background:"var(--color-background-secondary)",borderRadius:12,padding:4,marginBottom:18}}>
            {TABS.map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{
                flex:1,border:"none",fontFamily:"inherit",fontSize:12,padding:"7px 4px",
                borderRadius:9,cursor:"pointer",fontWeight:500,transition:"all .2s",
                background:tab===t?"var(--color-background-primary)":"none",
                color:tab===t?"var(--color-text-primary)":"var(--color-text-secondary)",
                boxShadow:tab===t?"0 1px 4px rgba(0,0,0,0.08)":"none",
              }}>{t}</button>
            ))}
          </div>
          {tab==="Hourly"&&<HourlyTab forecast={data.forecast.forecastday} unit={unit}/>}
          {tab==="10 Day"&&<DailyTab forecast={data.forecast.forecastday} unit={unit}/>}
          {tab==="Details"&&<DetailsTab cur={cur} astro={today.astro} unit={unit}/>}
          {tab==="Radar"&&<RadarTab forecast={data.forecast.forecastday}/>}
        </>
      )}
      {loading&&(
        <div style={{height:200,display:"flex",alignItems:"center",justifyContent:"center",color:"var(--color-text-tertiary)",fontSize:14}}>
          Fetching forecast…
        </div>
      )}
    </div>
  );

  // ── Desktop: two-column full viewport ─────────────────────────────────────
  if (!mobile) return (
    <div style={{display:"grid",gridTemplateColumns:"400px 1fr",height:"100vh",width:"100vw",
      fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text',sans-serif",overflow:"hidden"}}>
      <div style={{overflow:"hidden",display:"flex",flexDirection:"column"}}><Sky/></div>
      <div style={{overflow:"hidden",display:"flex",flexDirection:"column",borderLeft:"0.5px solid var(--color-border-tertiary)"}}><Content/></div>
    </div>
  );

  // ── Mobile: stacked full-page ──────────────────────────────────────────────
  return (
    <div style={{minHeight:"100vh",fontFamily:"-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text',sans-serif",display:"flex",flexDirection:"column"}}>
      <div style={{flexShrink:0}}><Sky/></div>
      <div style={{flex:1}}><Content/></div>
    </div>
  );
}