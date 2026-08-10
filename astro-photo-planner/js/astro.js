// Astronomy calculations, built on the vendored Astronomy Engine (vendor/astronomy.min.js).
// All calculations run entirely client-side — no API key, no server round-trip.
'use strict';

const AstroCalc = (() => {
  const A = window.Astronomy;

  // Galactic center, J2000 equatorial coordinates (Sagittarius A*).
  // Precession over a few decades is ~0.02deg, negligible for framing/visibility purposes.
  const GALACTIC_CENTER_RA = 17 + 45 / 60 + 40.04 / 3600; // hours
  const GALACTIC_CENTER_DEC = -(29 + 0 / 60 + 28.1 / 3600); // degrees

  const PLANETS = [
    { key: 'mercury', name: 'Mercury', body: A.Body.Mercury, color: '#9aa0a6' },
    { key: 'venus', name: 'Venus', body: A.Body.Venus, color: '#f5e6a8' },
    { key: 'mars', name: 'Mars', body: A.Body.Mars, color: '#e06b4f' },
    { key: 'jupiter', name: 'Jupiter', body: A.Body.Jupiter, color: '#d9b98a' },
    { key: 'saturn', name: 'Saturn', body: A.Body.Saturn, color: '#e8d9a0' },
  ];

  function makeObserver(lat, lon, elevationM = 0) {
    return new A.Observer(lat, lon, elevationM);
  }

  function bodyHorizon(body, date, observer) {
    const eq = A.Equator(body, date, observer, true, true);
    const hor = A.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    return { azimuth: hor.azimuth, altitude: hor.altitude };
  }

  function galacticCenterHorizon(date, observer) {
    const hor = A.Horizon(date, observer, GALACTIC_CENTER_RA, GALACTIC_CENTER_DEC, 'normal');
    return { azimuth: hor.azimuth, altitude: hor.altitude };
  }

  function moonPhaseName(phaseAngle) {
    const a = ((phaseAngle % 360) + 360) % 360;
    if (a < 11.25 || a >= 348.75) return 'New Moon';
    if (a < 78.75) return 'Waxing Crescent';
    if (a < 101.25) return 'First Quarter';
    if (a < 168.75) return 'Waxing Gibbous';
    if (a < 191.25) return 'Full Moon';
    if (a < 258.75) return 'Waning Gibbous';
    if (a < 281.25) return 'Last Quarter';
    return 'Waning Crescent';
  }

  // Positions of all tracked bodies at a given instant.
  function getPositions(date, observer) {
    const time = new A.AstroTime(date);
    const sun = bodyHorizon(A.Body.Sun, time, observer);
    const moon = bodyHorizon(A.Body.Moon, time, observer);
    const illum = A.Illumination(A.Body.Moon, time);
    const phaseAngle = A.MoonPhase(time);
    const galacticCenter = galacticCenterHorizon(time, observer);

    const planets = PLANETS.map((p) => {
      const pos = bodyHorizon(p.body, time, observer);
      return { ...p, ...pos };
    });

    return {
      time: date,
      sun,
      moon: {
        ...moon,
        illumination: illum.phase_fraction,
        phaseAngle,
        phaseName: moonPhaseName(phaseAngle),
      },
      galacticCenter,
      planets,
    };
  }

  // Rise/set + civil/nautical/astronomical twilight boundaries for the Sun,
  // searched across the given local calendar day.
  function getSunEvents(dayStart, observer) {
    const start = new A.AstroTime(dayStart);
    const limitDays = 1.2;
    // Dawn (+1/rising) searches starting at midnight land on *this* morning's
    // event, which already happened before the evening. For "tonight's"
    // session — dusk this evening through dawn the *next* morning — the
    // rising search has to start after local noon so it can't find a crossing
    // that's already in the past relative to tonight's dusk.
    const nextMorningStart = new A.AstroTime(new Date(dayStart.getTime() + 12 * 3600000));

    const search = (direction, altitude, from = start) => {
      try {
        const t = altitude === undefined
          ? A.SearchRiseSet(A.Body.Sun, observer, direction, from, limitDays)
          : A.SearchAltitude(A.Body.Sun, observer, direction, from, limitDays, altitude);
        return t ? t.date : null;
      } catch (e) {
        return null;
      }
    };

    return {
      sunrise: search(+1),
      sunset: search(-1),
      civilDawn: search(+1, -6),
      civilDusk: search(-1, -6),
      nauticalDawn: search(+1, -12),
      nauticalDusk: search(-1, -12),
      astroDawn: search(+1, -18),
      astroDusk: search(-1, -18),
      // The dawn that actually ends tonight's astronomical-night window.
      sunriseTonight: search(+1, undefined, nextMorningStart),
      astroDawnTonight: search(+1, -18, nextMorningStart),
    };
  }

  function getMoonEvents(dayStart, observer) {
    const start = new A.AstroTime(dayStart);
    const limitDays = 1.2;
    const search = (direction) => {
      try {
        const t = A.SearchRiseSet(A.Body.Moon, observer, direction, start, limitDays);
        return t ? t.date : null;
      } catch (e) {
        return null;
      }
    };
    return { moonrise: search(+1), moonset: search(-1) };
  }

  // Generic altitude-crossing finder for bodies the library doesn't natively
  // search rise/set for (e.g. our fixed-RA/Dec galactic center).
  function findCrossings(altitudeFn, rangeStart, rangeEnd, stepMinutes = 10) {
    const crossings = [];
    let prevT = rangeStart;
    let prevAlt = altitudeFn(prevT);
    let t = new Date(rangeStart.getTime());
    while (t < rangeEnd) {
      t = new Date(t.getTime() + stepMinutes * 60000);
      const alt = altitudeFn(t);
      if ((prevAlt < 0 && alt >= 0) || (prevAlt >= 0 && alt < 0)) {
        // bisection refine
        let lo = prevT, hi = t, loAlt = prevAlt;
        for (let i = 0; i < 20; i++) {
          const mid = new Date((lo.getTime() + hi.getTime()) / 2);
          const midAlt = altitudeFn(mid);
          if ((loAlt < 0) === (midAlt < 0)) { lo = mid; loAlt = midAlt; } else { hi = mid; }
        }
        crossings.push({ time: hi, rising: prevAlt < 0 });
      }
      prevT = t;
      prevAlt = alt;
    }
    return crossings;
  }

  function getGalacticCenterEvents(dayStart, observer) {
    const rangeEnd = new Date(dayStart.getTime() + 24 * 3600000);
    const altFn = (d) => galacticCenterHorizon(new A.AstroTime(d), observer).altitude;
    const crossings = findCrossings(altFn, dayStart, rangeEnd, 10);
    const rise = crossings.find((c) => c.rising);
    const set = crossings.find((c) => !c.rising);
    return { rise: rise ? rise.time : null, set: set ? set.time : null };
  }

  // Hourly sky-state samples across a night window, used for the timeline bar.
  function getNightTimeline(windowStart, windowEnd, observer, stepMinutes = 15) {
    const samples = [];
    for (let t = new Date(windowStart); t <= windowEnd; t = new Date(t.getTime() + stepMinutes * 60000)) {
      const time = new A.AstroTime(t);
      const sunAlt = bodyHorizon(A.Body.Sun, time, observer).altitude;
      const moonPos = bodyHorizon(A.Body.Moon, time, observer);
      const gcAlt = galacticCenterHorizon(time, observer).altitude;
      samples.push({
        time: t,
        sunAlt,
        moonUp: moonPos.altitude > 0,
        moonAlt: moonPos.altitude,
        galacticCenterUp: gcAlt > 0,
      });
    }
    return samples;
  }

  return {
    makeObserver,
    getPositions,
    getSunEvents,
    getMoonEvents,
    getGalacticCenterEvents,
    getNightTimeline,
    PLANETS,
  };
})();
