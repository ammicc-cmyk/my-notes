// Weather & atmospheric-condition data for astrophotography planning.
//
// Sources (both free, no API key required):
//  - Open-Meteo (https://open-meteo.com) — cloud cover by altitude layer,
//    humidity, dew point, wind, visibility. CORS-enabled for browser fetches.
//  - 7Timer! ASTRO product (http://www.7timer.info/doc.php?lang=en) — a
//    forecast product purpose-built for astronomers: seeing & transparency
//    indices on top of cloud cover. NOTE: 7Timer is an older service and may
//    not send CORS headers for every deployment; the fetch below fails soft
//    (seeing/transparency simply show as "N/A") rather than breaking the app.
'use strict';

const WeatherService = (() => {
  async function fetchOpenMeteo(lat, lon) {
    const params = new URLSearchParams({
      latitude: lat.toFixed(4),
      longitude: lon.toFixed(4),
      hourly: [
        'cloudcover_low', 'cloudcover_mid', 'cloudcover_high', 'cloudcover',
        'relative_humidity_2m', 'dew_point_2m', 'wind_speed_10m', 'visibility',
        'temperature_2m', 'precipitation_probability',
      ].join(','),
      forecast_days: '8',
      timezone: 'auto',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const json = await res.json();
    const h = json.hourly;
    const byTime = {};
    h.time.forEach((iso, i) => {
      byTime[iso] = {
        time: new Date(iso),
        cloudLow: h.cloudcover_low[i],
        cloudMid: h.cloudcover_mid[i],
        cloudHigh: h.cloudcover_high[i],
        cloudTotal: h.cloudcover[i],
        humidity: h.relative_humidity_2m[i],
        dewPoint: h.dew_point_2m[i],
        windSpeed: h.wind_speed_10m[i],
        visibility: h.visibility[i],
        temp: h.temperature_2m[i],
        precipProbability: h.precipitation_probability[i],
      };
    });
    return byTime;
  }

  // 7Timer astro indices are on a low-is-better ordinal scale. See
  // http://www.7timer.info/doc.php?lang=en#astro for the exact bin tables.
  function seeingLabel(idx) {
    const labels = ['—', 'Excellent', 'Excellent', 'Good', 'Good', 'Fair', 'Fair', 'Poor', 'Poor'];
    return labels[idx] || 'N/A';
  }
  function transparencyLabel(idx) {
    const labels = ['—', 'Excellent', 'Excellent', 'Good', 'Good', 'Fair', 'Fair', 'Poor', 'Poor'];
    return labels[idx] || 'N/A';
  }

  async function fetch7Timer(lat, lon) {
    const params = new URLSearchParams({
      lon: lon.toFixed(2), lat: lat.toFixed(2), ac: '0', unit: 'metric', output: 'json', tzshift: '0',
    });
    const res = await fetch(`https://www.7timer.info/bin/astro.php?${params}`);
    if (!res.ok) throw new Error(`7Timer HTTP ${res.status}`);
    const json = await res.json();
    const init = json.init; // "YYYYMMDDHH" UTC init time
    const initDate = new Date(Date.UTC(
      +init.slice(0, 4), +init.slice(4, 6) - 1, +init.slice(6, 8), +init.slice(8, 10),
    ));
    return json.dataseries.map((d) => ({
      time: new Date(initDate.getTime() + d.timepoint * 3600000),
      cloudcover: d.cloudcover,
      seeing: d.seeing,
      transparency: d.transparency,
      seeingLabel: seeingLabel(d.seeing),
      transparencyLabel: transparencyLabel(d.transparency),
    }));
  }

  function nearestByTime(records, targetDate) {
    let best = null;
    let bestDiff = Infinity;
    for (const r of records) {
      const diff = Math.abs(r.time.getTime() - targetDate.getTime());
      if (diff < bestDiff) { bestDiff = diff; best = r; }
    }
    return best;
  }

  async function load(lat, lon) {
    const result = { openMeteo: null, sevenTimer: null, errors: [] };
    try {
      result.openMeteo = await fetchOpenMeteo(lat, lon);
    } catch (e) {
      result.errors.push(`Open-Meteo unavailable: ${e.message}`);
    }
    try {
      result.sevenTimer = await fetch7Timer(lat, lon);
    } catch (e) {
      result.errors.push(`7Timer astro data unavailable: ${e.message}`);
    }
    return result;
  }

  return { load, nearestByTime };
})();
