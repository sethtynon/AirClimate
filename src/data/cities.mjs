// Service-area cities. Each becomes /service-areas/<slug>/
// Coordinates are approximate city centers; distance from Stockton is computed at build time
// and any city beyond the radius in business.mjs is dropped automatically.
// The words on each page live in city-pages.mjs, the local numbers in city-facts.mjs.

export const cities = [
  // San Joaquin County
  { name: 'Stockton', county: 'San Joaquin', lat: 37.9577, lng: -121.2908, home: true },
  { name: 'Lodi', county: 'San Joaquin', lat: 38.1302, lng: -121.2724 },
  { name: 'Manteca', county: 'San Joaquin', lat: 37.7974, lng: -121.2161 },
  { name: 'Tracy', county: 'San Joaquin', lat: 37.7397, lng: -121.4252 },
  { name: 'Lathrop', county: 'San Joaquin', lat: 37.8227, lng: -121.2766 },
  { name: 'Ripon', county: 'San Joaquin', lat: 37.7416, lng: -121.1244 },
  { name: 'Escalon', county: 'San Joaquin', lat: 37.7977, lng: -120.9969 },
  { name: 'Mountain House', county: 'San Joaquin', lat: 37.7833, lng: -121.5427 },
  { name: 'French Camp', county: 'San Joaquin', lat: 37.8844, lng: -121.2716 },
  { name: 'Lockeford', county: 'San Joaquin', lat: 38.1635, lng: -121.1497 },
  { name: 'Linden', county: 'San Joaquin', lat: 38.0213, lng: -121.0838 },
  { name: 'Woodbridge', county: 'San Joaquin', lat: 38.1541, lng: -121.3008 },
  { name: 'Farmington', county: 'San Joaquin', lat: 37.9302, lng: -120.9997 },
  // Stanislaus County
  { name: 'Modesto', county: 'Stanislaus', lat: 37.6391, lng: -120.9969 },
  { name: 'Salida', county: 'Stanislaus', lat: 37.7058, lng: -121.0849 },
  { name: 'Riverbank', county: 'Stanislaus', lat: 37.7360, lng: -120.9354 },
  { name: 'Oakdale', county: 'Stanislaus', lat: 37.7666, lng: -120.8471 },
  { name: 'Ceres', county: 'Stanislaus', lat: 37.5949, lng: -120.9577 },
  { name: 'Hughson', county: 'Stanislaus', lat: 37.5966, lng: -120.8663 },
  { name: 'Waterford', county: 'Stanislaus', lat: 37.6413, lng: -120.7605 },
  { name: 'Patterson', county: 'Stanislaus', lat: 37.4716, lng: -121.1297 },
  // Sacramento County
  { name: 'Galt', county: 'Sacramento', lat: 38.2546, lng: -121.2999 },
  { name: 'Elk Grove', county: 'Sacramento', lat: 38.4088, lng: -121.3716 },
  { name: 'Wilton', county: 'Sacramento', lat: 38.4119, lng: -121.2722 },
  // Contra Costa County
  { name: 'Discovery Bay', county: 'Contra Costa', lat: 37.9085, lng: -121.6002 },
  { name: 'Brentwood', county: 'Contra Costa', lat: 37.9319, lng: -121.6958 },
  { name: 'Oakley', county: 'Contra Costa', lat: 37.9974, lng: -121.7125 },
  { name: 'Antioch', county: 'Contra Costa', lat: 38.0049, lng: -121.8058 },
  { name: 'Byron', county: 'Contra Costa', lat: 37.8672, lng: -121.6380 },
  // Solano County
  { name: 'Rio Vista', county: 'Solano', lat: 38.1557, lng: -121.6913 },
  // Amador County
  { name: 'Ione', county: 'Amador', lat: 38.3527, lng: -120.9327 },
  { name: 'Jackson', county: 'Amador', lat: 38.3488, lng: -120.7741 },
  // Calaveras County
  { name: 'Valley Springs', county: 'Calaveras', lat: 38.1916, lng: -120.8291 },
  { name: 'San Andreas', county: 'Calaveras', lat: 38.1960, lng: -120.6805 },
  { name: 'Copperopolis', county: 'Calaveras', lat: 37.9811, lng: -120.6416 },
];
