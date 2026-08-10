// App orchestration: wires storage, map, astro calculations, weather and the
// compass widget together, and owns the small bit of page state.
'use strict';

(function () {
  const state = {
    location: { lat: 20, lon: 0, label: 'No location selected yet' },
    hasRealLocation: false,
    offsetMinutes: 0, // minutes from "now" (page-load time), drives the time slider
    baseTime: new Date(),
    weather: null,
    observer: null,
  };

  const $ = (sel) => document.querySelector(sel);

  function fmtTime(d) {
    if (!d) return '—';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  function fmtDate(d) {
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function selectedTime() {
    return new Date(state.baseTime.getTime() + state.offsetMinutes * 60000);
  }

  // ---- Compass + tables -----------------------------------------------

  function renderCompass() {
    const t = selectedTime();
    const pos = AstroCalc.getPositions(t, state.observer);
    const bodies = [
      { name: 'Sun', symbol: '☀', color: 'var(--sun)', azimuth: pos.sun.azimuth, altitude: pos.sun.altitude, big: true },
      { name: 'Moon', symbol: '☽', color: 'var(--moon)', azimuth: pos.moon.azimuth, altitude: pos.moon.altitude, big: true },
      {
        name: 'Galactic Center', symbol: 'MW', color: 'var(--mw)',
        azimuth: pos.galacticCenter.azimuth, altitude: pos.galacticCenter.altitude,
      },
      ...pos.planets.map((p) => ({
        name: p.name, symbol: p.name.slice(0, 2), color: p.color, azimuth: p.azimuth, altitude: p.altitude,
      })),
    ];
    SkyCompass.render(MapView.getCompassSvgElement(), { bodies, size: 340 });

    $('#time-label').textContent = `${fmtDate(t)} • ${fmtTime(t)}`;
    $('#moon-phase').textContent = `${pos.moon.phaseName} (${Math.round(pos.moon.illumination * 100)}% illuminated)`;
  }

  function renderSunMoonTable() {
    const t = selectedTime();
    const dayStart = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const sun = AstroCalc.getSunEvents(dayStart, state.observer);
    const moon = AstroCalc.getMoonEvents(dayStart, state.observer);
    const gc = AstroCalc.getGalacticCenterEvents(dayStart, state.observer);

    const rows = [
      ['Sunrise / Sunset', `${fmtTime(sun.sunrise)} / ${fmtTime(sun.sunset)}`],
      ['Civil twilight', `${fmtTime(sun.civilDawn)} / ${fmtTime(sun.civilDusk)}`],
      ['Nautical twilight', `${fmtTime(sun.nauticalDawn)} / ${fmtTime(sun.nauticalDusk)}`],
      ['Astronomical night', `${fmtTime(sun.astroDusk)} → ${fmtTime(sun.astroDawnTonight)}`],
      ['Moonrise / Moonset', `${fmtTime(moon.moonrise)} / ${fmtTime(moon.moonset)}`],
      ['Galactic core up', gc.rise || gc.set ? `${fmtTime(gc.rise)} → ${fmtTime(gc.set)}` : 'Not above horizon today'],
    ];
    $('#sun-moon-times').innerHTML = rows
      .map(([label, value]) => `<div class="row"><span class="label">${label}</span><span class="value">${value}</span></div>`)
      .join('');

    renderTimeline(sun, moon, gc, dayStart);
  }

  function renderTimeline(sun, moon, gc, dayStart) {
    const windowStart = sun.sunset || new Date(dayStart.getTime() + 18 * 3600000);
    const windowEnd = sun.astroDawnTonight
      ? new Date(sun.astroDawnTonight.getTime() + 3 * 3600000)
      : new Date(dayStart.getTime() + 32 * 3600000);
    const samples = AstroCalc.getNightTimeline(windowStart, windowEnd, state.observer, 15);

    const phaseOf = (sunAlt) => {
      if (sunAlt >= 0) return 'day';
      if (sunAlt >= -6) return 'civil';
      if (sunAlt >= -12) return 'nautical';
      if (sunAlt >= -18) return 'astro-twilight';
      return 'night';
    };

    const track = $('#timeline-sky');
    track.innerHTML = samples
      .map((s) => `<div class="tl-seg tl-${phaseOf(s.sunAlt)}" title="${fmtTime(s.time)}"></div>`)
      .join('');

    const moonTrack = $('#timeline-moon');
    moonTrack.innerHTML = samples
      .map((s) => `<div class="tl-seg ${s.moonUp ? 'tl-moon-up' : 'tl-empty'}"></div>`)
      .join('');

    const gcTrack = $('#timeline-gc');
    gcTrack.innerHTML = samples
      .map((s) => `<div class="tl-seg ${s.galacticCenterUp ? 'tl-gc-up' : 'tl-empty'}"></div>`)
      .join('');

    const now = selectedTime();
    const total = windowEnd - windowStart;
    const frac = (now - windowStart) / total;
    const marker = $('#timeline-now');
    if (frac >= 0 && frac <= 1) {
      marker.style.left = `${frac * 100}%`;
      marker.style.display = 'block';
    } else {
      marker.style.display = 'none';
    }
  }

  function recompute() {
    if (!state.hasRealLocation) return;
    renderCompass();
    renderSunMoonTable();
  }

  // ---- Weather / forecast -----------------------------------------------

  function nightWindowFor(dateOnly) {
    const sun = AstroCalc.getSunEvents(dateOnly, state.observer);
    const start = sun.astroDusk || sun.sunset;
    const end = sun.astroDawnTonight || new Date(dateOnly.getTime() + 30 * 3600000);
    return { start, end };
  }

  function avgCloudDuring(openMeteoByTime, start, end) {
    if (!openMeteoByTime || !start || !end) return null;
    const vals = Object.values(openMeteoByTime).filter((r) => r.time >= start && r.time <= end);
    if (!vals.length) return null;
    const sum = vals.reduce((a, r) => a + (r.cloudTotal ?? 0), 0);
    return Math.round(sum / vals.length);
  }

  // Rough at-a-glance heuristic, not a precision forecast: lower cloud cover
  // and better (lower) seeing/transparency indices score higher.
  function quality(cloudAvg, sevenTimerSample) {
    if (cloudAvg === null) return { label: 'N/A', cls: 'q-na' };
    let score = 100 - cloudAvg;
    if (sevenTimerSample) {
      score -= (sevenTimerSample.seeing - 1) * 5;
      score -= (sevenTimerSample.transparency - 1) * 5;
    }
    if (score > 70) return { label: 'Good', cls: 'q-good' };
    if (score > 40) return { label: 'Fair', cls: 'q-fair' };
    return { label: 'Poor', cls: 'q-poor' };
  }

  function renderForecast() {
    const container = $('#forecast-cards');
    const errBox = $('#forecast-errors');
    errBox.textContent = state.weather?.errors?.length ? state.weather.errors.join(' • ') : '';

    const cards = [];
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(state.baseTime);
      dayStart.setHours(0, 0, 0, 0);
      dayStart.setDate(dayStart.getDate() + i);
      const { start, end } = nightWindowFor(dayStart);
      const mid = start && end ? new Date((start.getTime() + end.getTime()) / 2) : dayStart;
      const pos = AstroCalc.getPositions(mid, state.observer);

      const cloudAvg = avgCloudDuring(state.weather?.openMeteo, start, end);
      const stSample = state.weather?.sevenTimer
        ? WeatherService.nearestByTime(state.weather.sevenTimer, mid)
        : null;
      const q = quality(cloudAvg, stSample);

      cards.push({ dayStart, i, cloudAvg, stSample, q, moonIllum: Math.round(pos.moon.illumination * 100) });
    }

    container.innerHTML = cards
      .map((c) => `
        <button class="forecast-card ${c.q.cls}" data-day-index="${c.i}">
          <div class="fc-date">${fmtDate(c.dayStart)}</div>
          <div class="fc-quality">${c.q.label}</div>
          <div class="fc-detail">Cloud: ${c.cloudAvg === null ? 'N/A' : c.cloudAvg + '%'}</div>
          <div class="fc-detail">Seeing: ${c.stSample ? c.stSample.seeingLabel : 'N/A'}</div>
          <div class="fc-detail">Transparency: ${c.stSample ? c.stSample.transparencyLabel : 'N/A'}</div>
          <div class="fc-detail">Moon: ${c.moonIllum}%</div>
        </button>
      `)
      .join('');

    container.querySelectorAll('.forecast-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.dayIndex, 10);
        const dayStart = new Date(state.baseTime);
        dayStart.setHours(0, 0, 0, 0);
        dayStart.setDate(dayStart.getDate() + i);
        const { start, end } = nightWindowFor(dayStart);
        const mid = start && end ? new Date((start.getTime() + end.getTime()) / 2) : dayStart;
        state.offsetMinutes = Math.round((mid - state.baseTime) / 60000);
        $('#time-slider').value = state.offsetMinutes;
        recompute();
      });
    });
  }

  async function loadWeatherAndForecast() {
    $('#forecast-errors').textContent = 'Loading forecast…';
    state.weather = await WeatherService.load(state.location.lat, state.location.lon);
    renderForecast();
  }

  // ---- Saved spots -----------------------------------------------

  function renderSpots() {
    const spots = Store.getSpots();
    $('#saved-list').innerHTML = spots
      .map((s) => `
        <li>
          <button class="spot-goto" data-id="${s.id}">${s.name}</button>
          <button class="spot-remove" data-id="${s.id}" aria-label="Remove">✕</button>
        </li>
      `)
      .join('') || '<li class="muted">No saved spots yet.</li>';

    $('#saved-list').querySelectorAll('.spot-goto').forEach((btn) => {
      btn.addEventListener('click', () => {
        const spot = spots.find((s) => s.id === Number(btn.dataset.id));
        if (spot) MapView.setLocation(spot.lat, spot.lon, spot.name);
      });
    });
    $('#saved-list').querySelectorAll('.spot-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.removeSpot(Number(btn.dataset.id));
        renderSpots();
      });
    });
  }

  // ---- Location handling -----------------------------------------------

  function onLocationChange(loc) {
    state.location = loc;
    state.hasRealLocation = true;
    state.observer = AstroCalc.makeObserver(loc.lat, loc.lon, 0);
    $('#current-location').textContent = `${loc.label} (${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)})`;
    recompute();
    loadWeatherAndForecast();
  }

  // ---- Night mode -----------------------------------------------

  function applyNightMode(on) {
    document.body.classList.toggle('night-mode', on);
    $('#night-toggle').setAttribute('aria-pressed', String(on));
    $('#night-toggle').textContent = on ? '● Night mode: ON' : '○ Night mode: OFF';
  }

  // ---- Wiring -----------------------------------------------

  function wireControls() {
    const settings = Store.getSettings();
    applyNightMode(!!settings.nightMode);
    $('#night-toggle').addEventListener('click', () => {
      const next = !document.body.classList.contains('night-mode');
      applyNightMode(next);
      Store.saveSettings({ ...Store.getSettings(), nightMode: next });
    });

    $('#gps-btn').addEventListener('click', async () => {
      $('#location-status').textContent = 'Requesting GPS…';
      try {
        await MapView.locateWithGPS();
        $('#location-status').textContent = '';
      } catch (e) {
        $('#location-status').textContent = `GPS unavailable: ${e.message}. Use search or click the map.`;
      }
    });

    $('#search-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = $('#search-input').value.trim();
      if (!q) return;
      $('#location-status').textContent = 'Searching…';
      try {
        const results = await MapView.search(q);
        if (!results.length) {
          $('#location-status').textContent = 'No results found.';
          return;
        }
        const top = results[0];
        MapView.setLocation(top.lat, top.lon, top.label.split(',')[0]);
        $('#location-status').textContent = '';
      } catch (err) {
        $('#location-status').textContent = `Search failed: ${err.message}`;
      }
    });

    $('#save-spot-btn').addEventListener('click', () => {
      if (!state.hasRealLocation) return;
      const name = prompt('Name this spot:', state.location.label);
      if (!name) return;
      Store.addSpot({ name, lat: state.location.lat, lon: state.location.lon });
      renderSpots();
    });

    $('#lp-toggle').addEventListener('change', (e) => {
      const ok = MapView.toggleLightPollution(e.target.checked);
      if (!ok) {
        $('#lp-note').textContent = 'No light-pollution tile source configured (see js/map.js).';
        e.target.checked = false;
      } else {
        $('#lp-note').textContent = '';
      }
    });

    const slider = $('#time-slider');
    slider.addEventListener('input', () => {
      state.offsetMinutes = Number(slider.value);
      recompute();
    });
    $('#now-btn').addEventListener('click', () => {
      state.baseTime = new Date();
      state.offsetMinutes = 0;
      slider.value = 0;
      recompute();
    });
  }

  async function init() {
    wireControls();
    renderSpots();

    MapView.init('map', { lat: state.location.lat, lon: state.location.lon }, onLocationChange);

    try {
      await MapView.locateWithGPS();
    } catch (e) {
      $('#location-status').textContent = `Location access unavailable (${e.message}). Search for a spot or click the map to begin.`;
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
