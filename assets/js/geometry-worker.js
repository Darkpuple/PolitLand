'use strict';
self.onmessage = event => {
  const features = Array.isArray(event.data) ? event.data : [];
  const bounds = Object.create(null);
  const walk = (value, box) => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === 'number' && typeof value[1] === 'number') {
      const lon = value[0], lat = value[1];
      if (Number.isFinite(lon) && Number.isFinite(lat)) {
        box.minX = Math.min(box.minX, lon);
        box.minY = Math.min(box.minY, lat);
        box.maxX = Math.max(box.maxX, lon);
        box.maxY = Math.max(box.maxY, lat);
      }
      return;
    }
    for (const child of value) walk(child, box);
  };
  for (const feature of features) {
    const p = feature && feature.properties || {};
    const key = p.ISO_A3 || p.ADM0_A3 || p.ADMIN || p.name || p.NAME;
    if (!key || !feature.geometry || !feature.geometry.coordinates) continue;
    const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    walk(feature.geometry.coordinates, box);
    if (Number.isFinite(box.minX)) bounds[key] = [[box.minY, box.minX], [box.maxY, box.maxX]];
  }
  self.postMessage({ bounds, count: Object.keys(bounds).length });
};