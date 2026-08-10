// Sky-dome compass: an SVG polar plot. Center = zenith, edge = horizon.
// Each body is drawn as a line ("arrow") from the center out to its
// azimuth/altitude position — azimuth sets the angle, altitude sets how far
// out from the center it sits (closer to center = higher in the sky).
'use strict';

const SkyCompass = (() => {
  function polar(azimuthDeg, radiusFrac, R, cx, cy) {
    const rad = (azimuthDeg * Math.PI) / 180;
    const r = radiusFrac * R;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  }

  function radiusFracForAltitude(altitude) {
    // 90deg (zenith) -> 0 (center), 0deg (horizon) -> 1 (edge), negative -> clamped to edge
    return Math.max(0, Math.min(1, 1 - altitude / 90));
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function render(svg, { bodies, size = 320 }) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const R = size / 2 - 34;
    const cx = size / 2;
    const cy = size / 2;
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');

    // Translucent backdrop so the compass stays legible over map tiles of any color.
    svg.appendChild(svgEl('circle', { cx, cy, r: R * 1.22, class: 'compass-backdrop' }));

    // Altitude rings (0/30/60/90)
    [0, 30, 60, 90].forEach((alt) => {
      const rf = radiusFracForAltitude(alt);
      svg.appendChild(svgEl('circle', {
        cx, cy, r: rf * R, class: alt === 0 ? 'ring ring-horizon' : 'ring',
      }));
      if (alt < 90) {
        svg.appendChild(svgEl('text', {
          x: cx + 3, y: cy - rf * R - 2, class: 'ring-label',
        })).textContent = `${alt}°`;
      }
    });

    // Cardinal + azimuth ticks every 30deg
    for (let az = 0; az < 360; az += 30) {
      const p1 = polar(az, 1, R, cx, cy);
      const p2 = polar(az, 1.05, R, cx, cy);
      svg.appendChild(svgEl('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, class: 'tick' }));
      const labels = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
      const lp = polar(az, 1.14, R, cx, cy);
      const label = svgEl('text', { x: lp.x, y: lp.y, class: labels[az] ? 'cardinal' : 'az-label' });
      label.textContent = labels[az] || String(az);
      svg.appendChild(label);
    }

    // Zenith marker
    svg.appendChild(svgEl('circle', { cx, cy, r: 2.5, class: 'zenith-dot' }));

    // Bodies
    bodies.forEach((b) => {
      if (b.altitude === undefined || b.altitude === null || Number.isNaN(b.altitude)) return;
      const rf = radiusFracForAltitude(b.altitude);
      const tip = polar(b.azimuth, rf, R, cx, cy);
      const below = b.altitude < 0;

      const line = svgEl('line', {
        x1: cx, y1: cy, x2: tip.x, y2: tip.y,
        class: `body-line${below ? ' below' : ''}`,
        style: `stroke:${b.color}`,
      });
      svg.appendChild(line);

      const dot = svgEl('circle', {
        cx: tip.x, cy: tip.y, r: b.big ? 7 : 5,
        class: `body-dot${below ? ' below' : ''}`,
        style: `fill:${below ? 'none' : b.color};stroke:${b.color}`,
      });
      svg.appendChild(dot);

      const lbl = svgEl('text', {
        x: tip.x, y: tip.y - 10, class: 'body-label', style: `fill:${b.color}`,
      });
      lbl.textContent = `${b.symbol || ''} ${Math.round(b.altitude)}°`;
      svg.appendChild(lbl);
    });
  }

  return { render };
})();
