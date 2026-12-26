// Site photography. `work` = Air Climate's own job photos (web copies in src/static/img/work, location data removed).
// `stock` = Unsplash (free license), used where we don't have our own photo yet.
const u = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;

const work = new Set([
  'package-roof', 'package-roof-wide', 'package-ridge', 'condenser-blue', 'condenser-pad',
  'furnace-attic', 'furnace-closet', 'air-handler', 'mini-splits', 'thermostat',
]);
const stock = {
  techAc: '1792799888905-8696bd32a11a',     // technician servicing an outdoor AC unit
  techHands: '1792799881226-e841c0f9c125',  // technician connecting gauges
  cozy: '1770751188018-794ed229204a',       // warm living room
  minisplit: '1759772238012-9d5ad59ae637',  // wall-mounted ductless head
  humidifier: '1768471569643-717e823b5f9a', // clean air
  ducts: '1786840671711-bdabee8634cf',      // ductwork
  rooftop: '1774290331891-5d759056c68d',    // commercial rooftop units
  framing: '1777105939822-21228c81916d',    // new construction
  family: '1762500824959-ad78b31b4161',     // family at home
  house: '1598228723793-52759bba239c',      // home exterior
};

// Own photos come in three files: tall-900, wide-800, wide-1600.
export const photo = (key, w = 1200, h = 800) => (work.has(key)
  ? `/assets/img/work/${key}-${h > w ? 'tall-900' : w > 900 ? 'wide-1600' : 'wide-800'}.webp`
  : u(stock[key], w, h));

// "Recent work" gallery (home + about)
export const gallery = [
  { key: 'package-roof-wide', cap: 'Rooftop package unit, set and flashed' },
  { key: 'condenser-blue', cap: 'New outdoor condenser on a level pad' },
  { key: 'furnace-attic', cap: 'High-efficiency furnace in the attic' },
  { key: 'mini-splits', cap: 'Two ductless systems, one home' },
  { key: 'air-handler', cap: 'Air handler in a sealed closet' },
];

// Default photo for each service category / specific service
export const categoryPhoto = { cooling: 'condenser-blue', heating: 'furnace-attic', heatpump: 'condenser-pad', ductless: 'mini-splits', air: 'ducts', build: 'rooftop', urgent: 'techAc' };
const servicePhotoOverride = {
  'ac-repair': 'techAc', 'ac-tune-up': 'techHands', 'ac-maintenance': 'techHands', 'ac-replacement': 'package-roof',
  'furnace-repair': 'furnace-closet', 'furnace-replacement': 'furnace-closet', 'heating-installation': 'package-ridge', 'heating-maintenance': 'cozy',
  'heat-pump-installation': 'air-handler', 'heat-pump-maintenance': 'techHands', 'heat-pump-replacement': 'package-roof-wide',
  'mini-split-repair': 'minisplit', 'mini-split-maintenance': 'minisplit',
  'thermostats': 'thermostat', 'zoning-systems': 'thermostat',
  'indoor-air-quality': 'humidifier', 'air-purification': 'humidifier', 'new-construction': 'framing', 'remodels-additions': 'framing',
  'whole-house-fans': 'house', 'ventilation': 'house',
};
export const servicePhotoKey = (s) => servicePhotoOverride[s.slug] || categoryPhoto[s.category] || 'techAc';
