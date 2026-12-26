// All prices on the site live here: the calculator, /pricing/, service pages, city pages and FAQs.
// Change a number, run `node build.mjs`, and it updates everywhere.
export const pricesUpdated = 'December 2026';

const TONS = ['1.5', '2', '2.5', '3', '3.5', '4', '5'];
// Rough home size for each system size, to help people who don't know their tonnage.
const HOMES = ['under 1,000 sq ft', '1,000 – 1,300 sq ft', '1,300 – 1,600 sq ft', '1,600 – 1,900 sq ft', '1,900 – 2,200 sq ft', '2,200 – 2,600 sq ft', '2,600 – 3,200 sq ft'];
const tonSizes = TONS.map((t, i) => ({ label: `${t} ton`, home: HOMES[i] }));
const btuSizes = [{ label: '60K BTU', home: 'smaller homes' }, { label: '80K BTU', home: 'mid-size homes' }, { label: '100K BTU', home: 'larger homes' }];

const GBB = ['Good', 'Better', 'Best'], SP = ['Standard', 'Premium'];
const lv = (names, hints = []) => names.map((name, i) => ({ name, hint: hints[i] || '' }));

// RULES (from Air Climate): a new condenser always comes with a new coil. Packaged units show no SEER and start at 2 ton.
// prices: one row per size, one number per level. A null row means "not made in this size": the next size up is shown.
export const systems = [
  { key: 'ac-furnace', name: 'Furnace + AC + coil', full: 'new furnace, AC and coil', hint: 'Heating and cooling together', icon: 'unit', sizes: tonSizes, def: 3,
    levels: lv(GBB, ['15.2 SEER, 80% gas furnace', '16 SEER, 80% gas furnace', '17 SEER variable-speed inverter AC, 80% variable-speed gas furnace']),
    prices: [[12732, 13485, 15400], [13332, 14135, 16200], [13932, 14785, 17000], [14532, 15435, 17800], [15132, 16085, 18600], [15732, 16735, 19400], [16932, 18035, 21000]] },
  { key: 'heat-pump', name: 'Heat pump system', full: 'new heat pump system', hint: 'Heat pump and new indoor air handler', icon: 'cycle', sizes: tonSizes, def: 3,
    levels: lv(GBB, ['15.2 SEER', '16 SEER', '17 SEER variable-speed inverter']),
    prices: [[15800, 16850, 19250], [16500, 17600, 20200], [17200, 18350, 21150], [17900, 19100, 22100], [18600, 19850, 23050], [19300, 20600, 24000], [20700, 22100, 25900]] },
  { key: 'ac', name: 'AC + coil', full: 'new AC and coil', hint: 'Keep your existing furnace', icon: 'snow', sizes: tonSizes, def: 3,
    levels: lv(GBB, ['15.2 SEER', '16 SEER', '17 SEER variable-speed inverter']),
    prices: [[7700, 8350, 9900], [8100, 8800, 10500], [8500, 9250, 11100], [8900, 9700, 11700], [9300, 10150, 12300], [9700, 10700, 13000], [10700, 11800, 14300]] },
  { key: 'package-hp', name: 'Packaged heat pump', full: 'new packaged heat pump', hint: 'All-electric, one outdoor box', icon: 'house', packaged: true, sizes: tonSizes, def: 3,
    levels: lv(SP), prices: [null, [13400, 14600], [14000, 15250], [14600, 15900], [15200, 16550], [15800, 17200], [17000, 18500]] },
  { key: 'package-gas', name: 'Packaged gas system', full: 'new packaged gas system', hint: 'Gas heat and AC, one outdoor box', icon: 'building', packaged: true, sizes: tonSizes, def: 3,
    levels: lv(SP), prices: [null, [10900, 11900], [11400, 12450], [11900, 13000], [12400, 13550], [12900, 14100], [13900, 15200]] },
  { key: 'furnace', name: 'Furnace only', full: 'new 80% gas furnace', hint: '80% gas furnace', icon: 'flame', sizes: btuSizes, def: 1,
    levels: lv(SP), prices: [[5784, 6200], [6084, 6500], [6384, 6800]] },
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
export const smallPackageNote = 'Packaged systems start at 2 ton, so this is the 2 ton price. We’ll confirm the size at the visit.';

export const usd = (n) => `$${n.toLocaleString('en-US')}`;
