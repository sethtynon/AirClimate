// All prices on the site live here: the calculator, /pricing/, service pages, city pages and FAQs.
// Change a number, run `node build.mjs`, and it updates everywhere.
export const pricesUpdated = 'December 2026';

const TONS = ['1.5', '2', '2.5', '3', '3.5', '4', '5'];
// Rough home size for each system size, to help people who don't know their tonnage.
const HOMES = ['under 1,000 sq ft', '1,000 – 1,300 sq ft', '1,300 – 1,600 sq ft', '1,600 – 1,900 sq ft', '1,900 – 2,200 sq ft', '2,200 – 2,600 sq ft', '2,600 – 3,200 sq ft'];
const tonSizes = TONS.map((t, i) => ({ label: `${t} ton`, home: HOMES[i] }));
const btuSizes = [{ label: '40K BTU', home: 'the smallest homes' }, { label: '60K BTU', home: 'smaller homes' }, { label: '80K BTU', home: 'mid-size homes' }, { label: '100K BTU', home: 'larger homes' }];

const GBB = ['Good', 'Better', 'Best'], SP = ['Standard', 'Premium'];
const lv = (names, hints = []) => names.map((name, i) => ({ name, hint: hints[i] || '' }));

// Gas and AC tiers (wording from Air Climate).
const TIERS = ['Bryant Legacy single-stage AC, 14.3 SEER2', 'Bryant Preferred single-stage AC, 16 SEER, quieter', 'Bryant Preferred two-stage AC, up to 18 SEER2'];
const FURNACE = '80% ultra-low NOx gas furnace';

// RULES (from Air Climate): a new condenser always comes with a new coil.
// One level means one option: the calculator hides the level choice and the table shows a single price column.
// prices: one row per size, one number per level. A null row means "not made in this size": the next size up is shown.
export const systems = [
  { key: 'ac-furnace', name: 'Furnace + AC + coil', full: 'new furnace, AC and coil', hint: 'Heating and cooling together', icon: 'unit', sizes: tonSizes, def: 3,
    levels: lv(GBB, TIERS.map((t) => `${t}. Includes an ${FURNACE}`)), smallAs2: true,
    prices: [null, [13332, 14900, 17250], [13932, 15800, 18100], [14800, 16850, 18950], [15350, 17650, 19800], [16700, 18850, 20650], [18200, 20600, 22350]] },
  { key: 'heat-pump', name: 'Heat pump system', full: 'new heat pump system', hint: 'Heat pump and new indoor air handler', icon: 'cycle', sizes: tonSizes, def: 3,
    levels: lv(GBB, ['15.2 SEER', '16 SEER', '17 SEER variable-speed inverter']),
    prices: [[15800, 16850, 19250], [16500, 17600, 20200], [17200, 18350, 21150], [17900, 19100, 22100], [18600, 19850, 23050], [19300, 20600, 24000], [20700, 22100, 25900]] },
  { key: 'ac', name: 'AC + coil', full: 'new AC and coil', hint: 'Keep your existing furnace', icon: 'snow', sizes: tonSizes, def: 3,
    levels: lv(GBB, TIERS), smallAs2: true,
    prices: [null, [9150, 10750, 13200], [9700, 11650, 13950], [10650, 12700, 14700], [11150, 13450, 15450], [12350, 14550, 16300], [13600, 16000, 17950]] },
  { key: 'package-hp', name: 'Packaged heat pump', full: 'new packaged heat pump', hint: 'All-electric, one outdoor box', icon: 'house', packaged: true, sizes: tonSizes, def: 3,
    levels: lv(SP), prices: [null, [16400, 17600], [17000, 18250], [17600, 18900], [18200, 19550], [18800, 20200], [20000, 21500]] },
  { key: 'package-gas', name: 'Packaged gas system', full: 'new packaged gas system', hint: 'Gas heat and AC, one outdoor box', icon: 'building', packaged: true, sizes: tonSizes, def: 3,
    levels: lv([''], ['14 SEER']), smallAs2: true, prices: [null, [13900], [14400], [15100], [16400], [16800], [17950]] },
  { key: 'furnace', name: 'Furnace only', full: 'new 80% gas furnace', hint: '80% ultra-low NOx', icon: 'flame', sizes: btuSizes, def: 2,
    levels: lv([''], [FURNACE]), prices: [[6100], [6250], [6550], [6800]] },
];
export const systemByKey = Object.fromEntries(systems.map((s) => [s.key, s]));

// Service pages that show prices (and the calculator, preset to that system).
export const servicePricing = {
  'ac-installation': 'ac', 'ac-replacement': 'ac',
  'furnace-installation': 'furnace', 'furnace-replacement': 'furnace', 'heating-installation': 'ac-furnace',
  'heat-pumps': 'heat-pump', 'heat-pump-installation': 'heat-pump', 'heat-pump-replacement': 'heat-pump',
};

// DISCLAIMERS: the matching one must appear anywhere a price is shown, printed or emailed. Wording set by Air Climate.
export const disclaimers = {
  split: 'Prices are estimates for a standard swap-out of your existing equipment. They do not include running new electrical wiring or installing a new line set. If your home needs either of these, or any other additional work, it will be an added cost. We’ll confirm your final price, system size and equipment after an in-home visit.',
  packaged: 'Prices are estimates for a standard swap-out of your existing equipment. They do not include running new electrical wiring or crane service. If your package unit requires a crane, or your home needs any other additional work, it will be an added cost. We’ll confirm your final price, system size and equipment after an in-home visit.',
  heatPump: 'Switching from gas to a heat pump? You may need electrical work, which is an added cost.',
  panel: 'If your electrical panel is undersized or out of date, it may need an upgrade or other electrical work to pass permitting. That is not included in the price.',
};
// Paragraphs to show for a system, in order.
export const disclaimerFor = (s) => [
  s.packaged ? disclaimers.packaged : disclaimers.split,
  ...(s.key === 'heat-pump' ? [disclaimers.heatPump] : []),
  disclaimers.panel,
];
// 1.5 ton: shown at the 2 ton price.
export const smallNote = '1.5 ton shows the 2 ton price, size confirmed at the visit.';
export const smallPackageNote = 'Packaged systems start at 2 ton, so this is the 2 ton price. We’ll confirm the size at the visit.';

export const usd = (n) => `$${n.toLocaleString('en-US')}`;
