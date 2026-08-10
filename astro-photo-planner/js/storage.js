// Small localStorage-backed persistence layer. Personal-use tool: no
// accounts, no sync — everything lives in this browser only.
'use strict';

const Store = (() => {
  const KEY_SETTINGS = 'app.settings.v1';
  const KEY_SPOTS = 'app.spots.v1';

  function getSettings() {
    try {
      return { nightMode: false, ...JSON.parse(localStorage.getItem(KEY_SETTINGS) || '{}') };
    } catch (e) {
      return { nightMode: false };
    }
  }
  function saveSettings(settings) {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  }

  function getSpots() {
    try {
      return JSON.parse(localStorage.getItem(KEY_SPOTS) || '[]');
    } catch (e) {
      return [];
    }
  }
  function addSpot(spot) {
    const spots = getSpots();
    spots.push({ id: Date.now(), ...spot });
    localStorage.setItem(KEY_SPOTS, JSON.stringify(spots));
    return spots;
  }
  function removeSpot(id) {
    const spots = getSpots().filter((s) => s.id !== id);
    localStorage.setItem(KEY_SPOTS, JSON.stringify(spots));
    return spots;
  }

  return { getSettings, saveSettings, getSpots, addSpot, removeSpot };
})();
