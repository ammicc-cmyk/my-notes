// Leaflet map: base tiles, location marker, GPS button, Nominatim search.
//
// Light-pollution overlay: there is no free, key-less tile API for this that
// we can point to reliably (the common source is the VIIRS/World Atlas 2015
// dataset, usually self-hosted as raster tiles). Set LIGHT_POLLUTION_TILE_URL
// below to a {z}/{x}/{y} tile URL you host to enable the overlay toggle.
'use strict';

const LIGHT_POLLUTION_TILE_URL = null; // e.g. 'https://your-host/lp-tiles/{z}/{x}/{y}.png'

const MapView = (() => {
  let map, marker, lpLayer;
  let compassOverlayEl, compassSvgEl;
  let onLocationChange = () => {};

  function init(containerId, initial, onChange) {
    onLocationChange = onChange;
    map = L.map(containerId, { zoomControl: true }).setView([initial.lat, initial.lon], 9);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    marker = L.marker([initial.lat, initial.lon], { draggable: true }).addTo(map);
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLatLng();
      onLocationChange({ lat, lon: lng, label: 'Dropped pin' });
    });
    marker.on('drag', positionCompassOverlay);

    map.on('click', (e) => {
      setLocation(e.latlng.lat, e.latlng.lng, 'Selected on map');
    });

    if (LIGHT_POLLUTION_TILE_URL) {
      lpLayer = L.tileLayer(LIGHT_POLLUTION_TILE_URL, { opacity: 0.55, maxZoom: 18 });
    }

    initCompassOverlay();

    return map;
  }

  // The sky-dome compass is a fixed-pixel-size widget glued to the marker's
  // screen position — it doesn't scale with zoom like a geographic overlay
  // would, since azimuth/altitude aren't map coordinates.
  function initCompassOverlay() {
    compassOverlayEl = document.createElement('div');
    compassOverlayEl.className = 'map-compass-overlay';
    compassSvgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    compassSvgEl.setAttribute('class', 'map-compass-svg');
    compassOverlayEl.appendChild(compassSvgEl);
    map.getContainer().appendChild(compassOverlayEl);

    sizeCompassOverlay();
    positionCompassOverlay();

    map.on('move zoom', positionCompassOverlay);
    map.on('resize', () => { sizeCompassOverlay(); positionCompassOverlay(); });
  }

  function sizeCompassOverlay() {
    if (!compassOverlayEl) return;
    const el = map.getContainer();
    const dim = Math.max(150, Math.min(340, Math.min(el.clientWidth, el.clientHeight) * 0.8));
    compassOverlayEl.style.width = `${dim}px`;
    compassOverlayEl.style.height = `${dim}px`;
  }

  function positionCompassOverlay() {
    if (!compassOverlayEl || !marker) return;
    const pt = map.latLngToContainerPoint(marker.getLatLng());
    compassOverlayEl.style.left = `${pt.x}px`;
    compassOverlayEl.style.top = `${pt.y}px`;
  }

  function getCompassSvgElement() {
    return compassSvgEl;
  }

  function setLocation(lat, lon, label) {
    marker.setLatLng([lat, lon]);
    map.panTo([lat, lon]);
    positionCompassOverlay();
    onLocationChange({ lat, lon, label: label || 'Selected location' });
  }

  function toggleLightPollution(show) {
    if (!lpLayer) return false; // not configured
    if (show) lpLayer.addTo(map); else map.removeLayer(lpLayer);
    return true;
  }

  function locateWithGPS() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Geolocation not supported by this browser'));
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation(latitude, longitude, 'Current GPS location');
          resolve({ lat: latitude, lon: longitude });
        },
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 10000 },
      );
    });
  }

  // OpenStreetMap Nominatim geocoding — public, free, no key. Usage policy
  // requires a descriptive UA/referrer and <=1 req/sec (fine for interactive
  // manual search); see https://operations.osmfoundation.org/policies/nominatim/
  async function search(query) {
    const params = new URLSearchParams({ q: query, format: 'json', limit: '5' });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Search failed: HTTP ${res.status}`);
    const results = await res.json();
    return results.map((r) => ({
      label: r.display_name,
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
    }));
  }

  return { init, setLocation, toggleLightPollution, locateWithGPS, search, getCompassSvgElement };
})();
