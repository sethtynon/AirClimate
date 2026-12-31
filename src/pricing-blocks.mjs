// Pricing blocks: the instant price calculator, price tables, cost FAQs and price schema.
import { systems, systemByKey, servicePricing, disclaimers, disclaimerFor, smallNote, smallPackageNote, pricesUpdated, usd } from './data/pricing.mjs';
import { esc, url, icon, sectionHead, netlifyAttrs, netlifyHidden, B } from './layout.mjs';

const rows = (s) => s.prices.filter(Boolean);
const span = (s) => [rows(s)[0][0], rows(s).at(-1).at(-1)]; // lowest and highest price for a system
export const priceSpan = (key) => span(systemByKey[key]).map(usd).join(' to ');
const noteFor = (s) => (s.smallAs2 ? smallNote : s.packaged ? smallPackageNote : '');
// "Good (Bryant ...)" or, for one-option systems, just the description.
const levelText = (l) => (l.name ? `${l.name}${l.hint ? ` (${l.hint})` : ''}` : l.hint);
const paras = (list) => list.map((x) => `<p>${esc(x)}</p>`).join('');

// ───────────── CALCULATOR ─────────────
let n = 0;
export function priceCalc({ system = 'ac-furnace' } = {}) {
  const id = `pc${++n}`;
  const s0 = systemByKey[system];
  const z0 = s0.sizes[s0.def];
  const data = {
    systems: systems.map((s) => ({ key: s.key, name: s.name, sizes: s.sizes, def: s.def, levels: s.levels, prices: s.prices, note: noteFor(s), disc: disclaimerFor(s) })),
  };
  return `
<div class="pc" data-price-calc>
  <script type="application/json" data-pc-data>${JSON.stringify(data)}</script>
  <div class="pc-form">
    <fieldset class="pc-set"><legend>What are you looking to replace?</legend>
      <div class="pc-opts pc-opts-sys">${systems.map((s) => `
        <label class="pc-opt"><input type="radio" name="${id}-system" value="${s.key}"${s === s0 ? ' checked' : ''} data-pc="system"><span>${icon(s.icon)}<span class="pc-opt-t"><b>${esc(s.name)}</b><small>${esc(s.hint)}</small></span></span></label>`).join('')}
      </div>
      <details class="pc-help"><summary>Not sure what you have?</summary>
        <ul>
          <li><b>A unit outside plus a gas furnace in a closet, garage or attic:</b> furnace + AC + coil.</li>
          <li><b>A unit outside plus an indoor unit, and no gas heat:</b> heat pump system.</li>
          <li><b>One big box on the roof or beside the house, with gas:</b> packaged gas system.</li>
          <li><b>One big box on the roof or beside the house, all electric:</b> packaged heat pump.</li>
        </ul>
      </details>
    </fieldset>
    <div class="pc-set">
      <label class="pc-label" for="${id}-size">What size is it?</label>
      <output class="pc-size" for="${id}-size"><b data-pc-size>${esc(z0.label)}</b> <span data-pc-home>${esc(z0.home)}</span></output>
      <input class="pc-range" id="${id}-size" type="range" min="0" max="${s0.sizes.length - 1}" step="1" value="${s0.def}" data-pc="size" aria-valuetext="${esc(`${z0.label}, ${z0.home}`)}">
      <p class="pc-hint">Not sure? Go by the size of your home. We measure at the visit.</p>
    </div>
    <fieldset class="pc-set" data-pc-levels${s0.levels.length > 1 ? '' : ' hidden'}><legend>Which level of equipment?</legend>
      <div class="pc-opts pc-opts-3">${[0, 1, 2].map((i) => `
        <label class="pc-opt" data-pc-level${s0.levels[i] ? '' : ' hidden'}><input type="radio" name="${id}-level" value="${i}"${i ? '' : ' checked'} data-pc="level"><span><span class="pc-opt-t"><b>${esc(s0.levels[i]?.name || '')}</b><small>${esc(s0.levels[i]?.hint || '')}</small></span></span></label>`).join('')}
      </div>
    </fieldset>
    <a class="pc-mini" href="#${id}-result"><span>Estimated price<small>See what’s not included</small></span><b data-pc-mini>${usd(s0.prices[s0.def][0])}</b></a>
  </div>
  <div class="pc-result" id="${id}-result">
    <div aria-live="polite" aria-atomic="true">
      <p class="pc-k">Estimated price</p>
      <p class="pc-price" data-pc-price>${usd(s0.prices[s0.def][0])}</p>
      <div class="pc-disc" data-pc-disc>${paras(disclaimerFor(s0))}</div>
      <p class="pc-what" data-pc-what>${esc(`${s0.name}, ${z0.label}, ${levelText(s0.levels[0])}`)}</p>
      <p class="pc-note" data-pc-note hidden></p>
    </div>
    <button class="btn btn-primary btn-block" type="button" data-pc-open aria-expanded="false" aria-controls="${id}-lead">Book a free in-home visit</button>
    <a class="pc-call" href="${B.phoneHref}">${icon('phone', 'ico ico-sm')}Or call ${B.phone}</a>
    <form class="pc-lead" id="${id}-lead" ${netlifyAttrs('price-estimate')} data-lead-form data-label="Request my visit" hidden>
      ${netlifyHidden('price-estimate')}
      <p class="pc-lead-h">We’ll call to set up your visit.</p>
      <div class="field"><label for="${id}-name">Name</label><input id="${id}-name" name="name" autocomplete="name" required></div>
      <div class="field-row">
        <div class="field"><label for="${id}-phone">Phone</label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" minlength="10" required></div>
        <div class="field"><label for="${id}-zip">ZIP code</label><input id="${id}-zip" name="zip" inputmode="numeric" autocomplete="postal-code" required pattern="[0-9]{5}" maxlength="5"></div>
      </div>
      <input type="hidden" name="interest" value="New system estimate" data-pc-interest>
      <input type="hidden" name="price_disclaimer" value="${esc(disclaimerFor(s0).join(' '))}" data-pc-disc-field>
      <input type="hidden" name="page" data-page>
      <input type="hidden" name="utm" data-utm>
      <p class="hp" aria-hidden="true"><label>Leave this empty<input name="company_website" tabindex="-1" autocomplete="off"></label></p>
      <button class="btn btn-primary btn-block" type="submit">Request my visit</button>
      <p class="form-error" role="alert" hidden></p>
      <p class="form-fine">By submitting, you agree that ${esc(B.shortName)} may call or text you about your request. We never sell your information.</p>
    </form>
  </div>
</div>`;
}

export const calcSection = ({ system, from = 'cream', h = 'What does a new system cost?', p = 'Pick what you have and see an estimated price right here.', more = true } = {}) => `
  <section class="section section-${from}" id="price-calculator">
    <div class="wrap">
      ${sectionHead({ h, p, cls: 'center' })}
      ${priceCalc({ system })}
      ${more ? `<p class="center more-link"><a class="text-link" href="/pricing/">See the full price list ${icon('arrow', 'ico ico-xs')}</a></p>` : ''}
    </div>
  </section>`;

// ───────────── TABLES (each one carries its disclaimer) ─────────────
const table = (caption, headRow, body) => `<div class="ptable-wrap" tabindex="0" role="region" aria-label="${esc(caption)}"><table class="ptable"><caption>${esc(caption)}</caption>
  <thead><tr>${headRow.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead>
  <tbody>${body.map(([a, ...r]) => `<tr><th scope="row">${esc(a)}</th>${r.map((x) => `<td class="num">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const discBlock = (inner) => `<div class="pdisc">${inner}</div>`;

export const systemTable = (s, where = 'Stockton, CA') => `${table(`${s.name} prices in ${where}`, ['Size', ...s.levels.map((l) => esc(l.name || 'Price'))],
    s.sizes.map((z, i) => (s.prices[i] ? [z.label, ...s.prices[i].map(usd)] : s.smallAs2 && [`${z.label}*`, ...s.prices[i + 1].map(usd)])).filter(Boolean))}
  ${discBlock(`${s.smallAs2 ? `<p>* ${esc(smallNote)}</p>` : ''}${s.levels.length === 1 ? `<p><b>Equipment:</b> ${esc(s.levels[0].hint)}</p>` : s.levels[0].hint ? `<ul>${s.levels.map((l) => `<li><b>${esc(l.name)}:</b> ${esc(l.hint)}</li>`).join('')}</ul>` : ''}${paras(disclaimerFor(s))}`)}`;

export const overviewTable = (where = 'Stockton, CA') => `${table(`New system prices in ${where}`, ['System', 'Lowest', 'Highest'],
    systems.map((s) => [s.name, ...span(s).map(usd)]))}
  ${discBlock(`${paras([disclaimers.split])}<p><b>Packaged systems:</b> ${esc(disclaimers.packaged)}</p>${paras([disclaimers.heatPump, disclaimers.panel])}`)}`;

// ───────────── COST FAQS ─────────────
export const systemFaq = (key, where = 'Stockton') => {
  const s = systemByKey[key], p = s.prices[s.def], [lo, hi] = span(s), z = s.sizes[s.def].label;
  const sizes = s.sizes.filter((_, i) => s.prices[i]);
  return {
    q: `How much does a ${s.full} cost in ${where}?`,
    a: `The estimated price for a ${s.full} in ${where} is ${p.length > 1 ? `${usd(p[0])} to ${usd(p.at(-1))} for a ${z} system, depending on the equipment level` : `${usd(p[0])} for ${/^8/.test(z) ? 'an' : 'a'} ${z} ${s.key === 'furnace' ? 'furnace' : 'system'}`}. Sizes from ${sizes[0].label} to ${sizes.at(-1).label} run ${usd(lo)} to ${usd(hi)}. ${disclaimerFor(s).join(' ')}`,
  };
};

// Cost question for the FAQ page (service pages show the price in the page itself).
export const withCostFaq = (s) => (servicePricing[s.slug] ? [systemFaq(servicePricing[s.slug]), ...s.faqs] : s.faqs);

export function servicePriceBlock(s) {
  const key = servicePricing[s.slug], l = s.priceLine;
  // Overview and first-time install pages show one estimate line. Replacement pages show the full table and calculator.
  if (l) return `<h2>What to budget</h2>
        <p>${esc(l.before)} <strong>${priceSpan(l.system)}</strong>. ${esc(l.after)} These are estimates, and we confirm your price at a free in-home visit. <a href="/pricing/">See prices and details</a></p>`;
  return key ? `<h2>What it costs in Stockton</h2>
        ${systemTable(systemByKey[key])}
        <p class="ptable-note">Updated ${pricesUpdated}. <a href="/pricing/">See all prices</a></p>` : '';
}

export const pricingFaqs = [
  ...systems.map((s) => systemFaq(s.key)),
  { q: 'Does a new AC come with a new coil?', a: 'Yes. Every new AC we install includes a new matching indoor coil.' },
  { q: 'What can add to the price?', a: `New electrical wiring, a new line set, a crane for a package unit, or any other additional work your home needs. ${disclaimers.panel}` },
  { q: 'Is the in-home estimate free?', a: 'Yes. In-home estimates on new systems are free. We look over your home, then confirm your final price, system size and equipment.' },
];

// ───────────── SCHEMA ─────────────
const offer = (s) => ({
  '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name }, description: disclaimerFor(s).join(' '),
  priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'USD', minPrice: span(s)[0], maxPrice: span(s)[1] },
});
export const serviceOffers = (s) => (servicePricing[s.slug] && !s.priceLine ? offer(systemByKey[servicePricing[s.slug]]) : undefined);
export const priceCatalogSchema = () => ({
  '@context': 'https://schema.org', '@type': 'OfferCatalog', '@id': url('/pricing/#catalog'), name: 'New heating and air conditioning system prices in Stockton, CA', url: url('/pricing/'),
  itemListElement: systems.map(offer),
});
export { systems, pricesUpdated };
