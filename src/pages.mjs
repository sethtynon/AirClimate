// Page renderers. Each returns a full HTML document string.
import {
  head, header, footer, wave, rule, sectionHead, callBtn, bookBtn, serviceCard, ctaBand, leadForm, quiz, generalSteps,
  faqList, faqSchema, breadcrumbs, breadcrumbSchema, mapFrame, cityPills, businessSchema, priceSheetForm,
  esc, url, asset, svcLink, cityLink, svcPhoto, B, icon, categories, services, photo, hoursList,
} from './layout.mjs';
import { serviceBySlug } from './data/services.mjs';
import { cityPages } from './data/city-pages.mjs';
import { cityFacts } from './data/city-facts.mjs';
import { categoryPhoto, gallery } from './data/photos.mjs';
import {
  calcSection, systemTable, overviewTable, systemFaq, servicePriceBlock, withCostFaq, serviceOffers, pricingFaqs, priceCatalogSchema,
  systems, pricesUpdated, priceSpan,
} from './pricing-blocks.mjs';
import { servicePricing } from './data/pricing.mjs';

// lower-case the first letter for mid-sentence use, but keep acronyms like "AC"
const lc = (t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const body = (cls = '') => `<body class="${cls}">`;
const catLink = (c) => `/services/${c.key === 'heatpump' ? 'heat-pump' : c.key === 'air' ? 'air-quality' : c.key}/`;
export const categoryPath = catLink;

const tuneUp = B.specials.find((o) => o.key === 'tune-up');

// ───────────── shared blocks ─────────────
function subhero({ crumbs, h1, lead, img, eyebrow = '', actions = true, extra = '', next = 'cream' }) {
  return `<section class="subhero">
    <img class="subhero-bg" src="${img}" alt="" width="1600" height="700">
    <span class="subhero-tint" aria-hidden="true"></span>
    <div class="wrap subhero-in">
      ${breadcrumbs(crumbs)}
      ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
      <h1>${esc(h1)}</h1>
      ${lead ? `<p class="subhero-lead">${esc(lead)}</p>` : ''}
      ${actions ? `<div class="btn-row">${bookBtn()}${callBtn('btn-outline-light')}</div>` : ''}
      ${extra}
    </div>
  </section>
  ${wave('navy', next)}`;
}

const whyItems = [
  { h: 'Priced before we start', p: 'You approve the price after diagnosis — before any work.', img: 'techHands' },
  { h: `Licensed, ${B.licenseLabel}`, p: 'Permits pulled on every install that needs one.', img: 'techAc' },
  { h: 'Local to Stockton', p: `Home base is right here, close to the neighborhoods we serve.`, img: 'house' },
  { h: 'Clean, careful installs', p: 'Drop cloths down, old equipment hauled away.', img: 'condenser-blue' },
];
function whyTiles() {
  return `<ul class="why-tiles">${whyItems.map((w) => `
    <li class="why-tile">
      <span class="arch"><img src="${photo(w.img, 520, 640)}" alt="" loading="lazy" width="520" height="640"><span class="tint" aria-hidden="true"></span></span>
      <span class="why-label"><b>${esc(w.h)}</b><small>${esc(w.p)}</small></span>
    </li>`).join('')}</ul>`;
}

function workGallery(from = 'paper') {
  return `<section class="section section-${from}">
    <div class="wrap">
      ${sectionHead({ h: 'Some of our recent work', cls: 'center' })}
      <ul class="work">${gallery.map((g, i) => `
        <li><figure><span class="work-img"><img src="${photo(g.key, i ? 800 : 1600, i ? 560 : 1100)}" alt="${esc(g.cap)}" loading="lazy" width="800" height="560"><span class="tint" aria-hidden="true"></span></span><figcaption>${esc(g.cap)}</figcaption></figure></li>`).join('')}
      </ul>
    </div>
  </section>`;
}

function specialsBlock() {
  if (!B.specials?.length) return '';
  return `<section class="section section-paper">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Specials & promotions', h: 'Ways to save on heating & air', cls: 'center' })}
      <ul class="coupons" data-swipe>${B.specials.map((s) => `
        <li class="coupon">
          <p class="coupon-big">${esc(s.big)}</p>
          ${s.was ? `<p class="coupon-was">${esc(s.was)}</p>` : ''}
          <p class="coupon-title">${esc(s.title)}</p>
          <p class="coupon-text">${esc(s.text)}</p>
          <a class="btn btn-primary" href="/contact/?offer=${s.key}#book">Use this coupon</a>
          <details class="coupon-more">
            <summary><span>What’s included</span>${icon('chevron', 'ico ico-sm')}</summary>
            ${s.details.map((d, i) => `${s.groups && i === s.details.length - 1 ? s.groups.map((g) => `<p class="coupon-gh">${esc(g.h)}</p><ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('') + '<p class="coupon-gh">What’s not included</p>' : ''}<p>${esc(d)}</p>`).join('')}
          </details>
        </li>`).join('')}
      </ul>
      <div class="rv-dots" aria-hidden="true">${B.specials.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>
      <p class="coupon-call">Or call and mention the coupon.</p>
      <div class="btn-row center">${callBtn()}</div>
    </div>
  </section>`;
}

// Live Google reviews: site.js fills this in from /api/reviews (netlify/functions/reviews.mjs).
// The Google link only appears if the feed can't be reached.
function reviewsBlock(from = 'cream') {
  return `<section class="section section-${from}" id="reviews" data-reviews>
    <div class="wrap">
      ${sectionHead({ h: 'What our customers say', cls: 'center' })}
      <div class="rv-score" data-rv-score hidden></div>
      <ul class="reviews" data-rv-list hidden></ul>
      <div class="rv-dots" data-rv-dots aria-hidden="true" hidden></div>
      <div class="btn-row center" data-rv-fallback><a class="btn btn-primary" href="https://search.google.com/local/reviews?placeid=${B.googlePlaceId}" target="_blank" rel="noopener">Read our Google reviews</a></div>
    </div>
  </section>`;
}

function areasSection(cities, { from = 'paper', limit = 16 } = {}) {
  return `<section class="section section-${from} areas">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Areas we service', h: `Proudly serving Stockton & the surrounding area`, p: `From Galt and Elk Grove to Patterson, and from Brentwood out to the Calaveras foothills — if you’re in our area, we’ll be there.`, cls: 'center' })}
      <div class="areas-grid">
        ${mapFrame()}
        <div>
          ${cityPills(cities.slice(0, limit))}
          <div class="btn-row"><a class="btn btn-pale" href="/service-areas/">View all areas</a>${callBtn()}</div>
        </div>
      </div>
    </div>
  </section>`;
}

const homeFaqs = [
  systemFaq('ac-furnace'),
  { q: 'What areas does Air Climate serve?', a: `We’re based in Stockton and serve homes and businesses across the area — including Lodi, Manteca, Tracy, Lathrop, Modesto, Galt, Elk Grove, Brentwood and the foothills out to Jackson and San Andreas.` },
  { q: 'Are you licensed?', a: `Yes. Air Climate Heating & Cooling is a licensed California contractor, license #${B.license}. You can verify any contractor license on the CSLB website.` },
  { q: 'Do you work on all brands?', a: 'Yes — Carrier, Trane, Lennox, Goodman, Rheem, Ruud, Bryant, American Standard, Daikin, Mitsubishi and most others.' },
  { q: 'Do you charge for estimates on new systems?', a: 'In-home estimates for new heating and cooling systems are free. For repairs, the diagnostic fee is $80, and it’s credited toward your repair.' },
];

// ═════════════ HOME ═════════════
export function homePage(cities) {
  const schema = [businessSchema(cities.map((c) => c.name)), faqSchema(homeFaqs),
    { '@context': 'https://schema.org', '@type': 'WebSite', name: B.name, url: url('/') }];
  const catCards = categories.map((c) => {
    const first = services.find((s) => s.category === c.key);
    return `<a class="svc-card" href="${catLink(c)}">
      <span class="svc-card-img"><img src="${photo(categoryPhoto[c.key], 640, 440)}" alt="" loading="lazy" width="640" height="440"><span class="tint" aria-hidden="true"></span></span>
      <span class="svc-card-body"><span class="svc-card-ico">${icon(first?.icon || 'unit', 'ico')}</span><span class="svc-card-h">${esc(c.name)}</span><span class="svc-card-p">${esc(c.blurb)}</span><span class="svc-card-go">View service ${icon('arrow', 'ico ico-xs')}</span></span>
    </a>`;
  }).join('');
  return `${head({
    title: 'Stockton HVAC | Heating & AC Repair, Installation | Air Climate',
    description: `Air Climate Heating & Cooling: AC and furnace repair, new systems, heat pumps and ductwork for Stockton and nearby cities. ${B.licenseLabel}. Call ${B.phone}.`,
    path: '/', schema,
  })}
${body('page-home')}
${header()}
<main id="main">
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="hero-chip">${icon('shield', 'ico ico-sm')}<span>Licensed California HVAC contractor <b>#${B.license}</b></span></p>
        <a class="hero-rating" href="#reviews" data-rating></a>
        <h1><span class="h1-small">Stockton’s local</span> <span class="h1-big">Heating &amp; Air</span></h1>
        ${rule()}
        <p class="hero-lead">Heating and air conditioning repair, new systems and tune-ups for homes and businesses in Stockton, Lodi, Manteca, Tracy and nearby towns.</p>
        <div class="btn-row">${bookBtn()}<a class="hero-call" href="${B.phoneHref}"><span class="hero-call-ico">${icon('phone')}</span><span>Call ${B.phone}</span></a></div>
        <p class="hero-price"><a class="text-link" href="#price-calculator">${icon('tag', 'ico ico-sm')}See what a new system costs</a></p>
        <p class="diag-fee">${icon('wrench', 'ico ico-sm')}<span>${esc(B.diagnosticFee)}</span></p>
      </div>
      <div class="hero-media">
        <span class="hero-photo"><img src="${photo('package-roof', 1000, 1100)}" alt="New rooftop package unit installed on a home" fetchpriority="high" width="1000" height="1100"><span class="tint" aria-hidden="true"></span></span>
        <span class="hero-sticker" aria-hidden="true"><b>209</b><small>Stockton local</small></span>
      </div>
    </div>
  </section>
  ${wave('cream', 'navy')}

  <section class="section section-navy">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Our services', h: 'Heating & air services in Stockton, CA', p: 'We repair, replace and maintain air conditioners, furnaces, heat pumps and ductwork, and we install complete systems in new homes and commercial buildings.', cls: 'center on-dark' })}
      <div class="svc-cards phone-4">${catCards}</div>
      <div class="btn-row center">${bookBtn('Book Now')}<a class="btn btn-outline-light" href="/services/">View all services</a></div>
    </div>
  </section>
  ${wave('navy', 'cream')}

  ${reviewsBlock('cream')}

  ${specialsBlock()}

  ${calcSection({ from: 'cream' })}

  ${workGallery('paper')}

  <section class="section section-cream">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'About us', h: 'Why Stockton calls us', p: 'Air Climate is a Stockton heating and cooling company. We’d rather fix a ten-year-old AC for a fair price than talk you into a system you don’t need. When replacement does make sense, we’ll show you why with real numbers.', cls: 'center' })}
      ${whyTiles()}
      <a class="urgent-strip strip-navy" href="/comfort-plan/">${icon('shield')}<span><b>The Comfort Plan.</b> Two tune-ups a year, priority scheduling and member savings on repairs.</span>${icon('arrow', 'ico ico-sm')}</a>
      <p class="center more-link"><a class="text-link" href="/about/">More about us ${icon('arrow', 'ico ico-xs')}</a></p>
    </div>
  </section>

  ${areasSection(cities, { from: 'paper' })}

  <section class="section section-cream">
    <div class="wrap narrow">
      ${sectionHead({ eyebrow: 'FAQs', h: 'Common questions', cls: 'center' })}
      ${faqList(homeFaqs)}
      <p class="center more-link"><a class="text-link" href="/faq/">More HVAC questions ${icon('arrow', 'ico ico-xs')}</a></p>
    </div>
  </section>
</main>
${wave('cream', 'navy')}
<section class="cta-band" id="book">
  <div class="wrap cta-in">
    <h2>Book your visit</h2>
    ${rule('rule-center')}
    <p class="cta-p">Tell us what you need and we’ll call you back to confirm a time.</p>
    <div class="cta-quiz">${quiz({ steps: generalSteps, title: 'Book online', interest: 'Website booking' })}</div>
    <div class="btn-row center">${callBtn('btn-outline-light')}</div>
  </div>
</section>
${footer(cities)}`;
}

// ═════════════ SERVICES HUB ═════════════
export function servicesHub(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }];
  return `${head({
    title: 'HVAC Services in Stockton CA | Heating, Cooling & Ductwork | Air Climate',
    description: `Every heating and air conditioning service for homes and businesses in Stockton and nearby cities: repair, replacement, heat pumps, mini-splits, ductwork, air quality and more.`,
    path: '/services/', schema: [breadcrumbSchema(crumbs)],
  })}
${body()}
${header()}
<main id="main">
  ${subhero({ crumbs, h1: 'Heating & air conditioning services', lead: `Repair, replacement, maintenance and new installs — for homes, businesses and new construction across Stockton and the surrounding area.`, img: photo('techAc', 1600, 700), eyebrow: 'Our services' })}
  ${categories.map((c, i) => `
  <section class="section ${i % 2 ? 'section-paper' : 'section-cream'}" id="${c.key}">
    <div class="wrap">
      <div class="cat-head"><div>${sectionHead({ eyebrow: c.name, h: `${c.name} services`, p: c.blurb })}</div><a class="text-link" href="${catLink(c)}">All ${esc(lc(c.name))} services ${icon('arrow', 'ico ico-xs')}</a></div>
      <div class="svc-cards svc-cards-4">${services.filter((s) => s.category === c.key).map((s) => serviceCard(s)).join('')}</div>
    </div>
  </section>`).join('')}
  <section class="section section-paper">
    <div class="wrap">
      <a class="urgent-strip" href="/services/emergency-hvac/">${icon('bolt')}<span><b>No heat or no AC?</b> Call ${B.phone} — urgent calls for seniors, infants and medical needs get priority.</span>${icon('arrow', 'ico ico-sm')}</a>
    </div>
  </section>
</main>
${ctaBand({ from: 'paper' })}
${footer(cities)}`;
}

// ═════════════ CATEGORY PAGE (/services/cooling/ etc.) ═════════════
const catCopy = {
  cooling: { h1: 'Air conditioning services in Stockton', title: 'AC Services Stockton CA | Repair, Install & Tune-Ups | Air Climate', lead: 'When it’s 105° in the Valley, your AC is not optional. Repair, replacement, tune-ups and whole-house fans for homes across Stockton and nearby cities.' },
  heating: { h1: 'Heating services in Stockton', title: 'Heating Services Stockton CA | Furnace Repair & Install | Air Climate', lead: 'Foggy Valley winters and colder foothill nights call for heat you can trust. Furnace and heater repair, replacement and tune-ups.' },
  heatpump: { h1: 'Heat pump services in Stockton', title: 'Heat Pump Services Stockton CA | Repair & Installation | Air Climate', lead: 'Efficient all-electric heating and cooling in one system. Installation, repair, replacement and maintenance for every major brand.' },
  ductless: { h1: 'Ductless mini-split services', title: 'Ductless Mini-Split Services Stockton CA | Air Climate', lead: 'Heat and cool individual rooms without ductwork — perfect for additions, garages, ADUs and the room that’s never comfortable.' },
  air: { h1: 'Indoor air quality & duct services', title: 'Indoor Air Quality & Duct Services Stockton CA | Air Climate', lead: 'Cleaner air and ducts that deliver what you pay for. Filtration, duct sealing, repair and replacement, ventilation, zoning and thermostats.' },
  build: { h1: 'Commercial & construction HVAC', title: 'Commercial HVAC & New Construction Stockton CA | Air Climate', lead: 'Rooftop units, light commercial service and maintenance, plus HVAC for new homes, ADUs, remodels and additions.' },
};
export function categoryPage(c, cities) {
  const cc = catCopy[c.key];
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }, { name: c.name, path: catLink(c) }];
  const list = services.filter((s) => s.category === c.key);
  return `${head({ title: cc.title, description: `${cc.lead.slice(0, 150)}`, path: catLink(c), schema: [breadcrumbSchema(crumbs), businessSchema([])] })}
${body()}
${header(c.key)}
<main id="main">
  ${subhero({ crumbs, h1: cc.h1, lead: cc.lead, img: photo(categoryPhoto[c.key], 1600, 700), eyebrow: c.name })}
  <section class="section section-cream">
    <div class="wrap">
      <div class="svc-cards svc-cards-3">${list.map((s) => serviceCard(s)).join('')}</div>
      ${c.key === 'build' ? `<a class="urgent-strip strip-navy" href="/property-management-hvac/">${icon('building')}<span><b>Manage rentals or apartments?</b> Ask for our property manager price sheet.</span>${icon('arrow', 'ico ico-sm')}</a>` : ''}
    </div>
  </section>
  ${areasSection(cities, { from: 'paper', limit: 12 })}
</main>
${ctaBand({ from: 'paper' })}
${footer(cities)}`;
}

// ═════════════ SERVICE DETAIL ═════════════
// Pieces of a service page. A service can set `order` to choose and arrange them.
const serviceBlocks = {
  signs: (s) => `<h2>${esc(s.signsTitle)}</h2>
        <ul class="checks">${s.signs.map((x) => `<li>${icon('check', 'ico ico-sm')}${esc(x)}</li>`).join('')}</ul>${s.crossLink ? `<p class="cross-link">${esc(s.crossLink.text)} <a href="${s.crossLink.href}">${esc(s.crossLink.label)}</a></p>` : ''}`,
  sections: (s) => s.sections.map((sec) => `<h2>${esc(sec.h)}</h2><p>${esc(sec.p)}</p>`).join(''),
  includes: (s) => `<div class="includes">
          <h2>${esc(s.includesTitle)}</h2>
          ${s.slug === 'ac-tune-up' ? tuneUp.groups.map((g) => `<h3>${esc(g.h)}</h3><ul class="checks">${g.items.map((x) => `<li>${icon('check', 'ico ico-sm')}${esc(x)}</li>`).join('')}</ul>`).join('') : `<ul class="checks">${s.includes.map((x) => `<li>${icon('check', 'ico ico-sm')}${esc(x)}</li>`).join('')}</ul>`}
        </div>`,
  compare: ({ compare: c }) => `<h2>${esc(c.h)}</h2>
        <div class="ptable-wrap"><table class="ptable cmp"><thead><tr>${c.cols.map((x) => (x ? `<th scope="col">${esc(x)}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${c.rows.map(([h, ...r]) => `<tr><th scope="row">${esc(h)}</th>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  steps: ({ steps: t }) => `<h2>${esc(t.h)}</h2>
        <ol class="svc-steps">${t.items.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`,
  price: servicePriceBlock,
};
export function servicePage(s, cities) {
  const cat = categories.find((c) => c.key === s.category);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }, ...(cat ? [{ name: cat.name, path: catLink(cat) }] : []), { name: s.name, path: svcLink(s) }];
  const faqs = s.faqs;
  const related = s.related.map((r) => serviceBySlug[r]).filter(Boolean);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.metaDesc,
      provider: { '@id': url('/#business') }, areaServed: cities.map((c) => ({ '@type': 'City', name: `${c.name}, CA` })), url: url(svcLink(s)), offers: serviceOffers(s) },
    businessSchema([]), breadcrumbSchema(crumbs), faqSchema(faqs),
  ];
  return `${head({ title: s.metaTitle, description: s.metaDesc, path: svcLink(s), schema })}
${body()}
${header(s.category)}
<main id="main">
  ${subhero({ crumbs, h1: s.h1, lead: s.lead, img: svcPhoto(s, 1600, 700), eyebrow: cat ? cat.name : 'Urgent service' })}
  <section class="section section-cream">
    <div class="wrap content-grid">
      <article class="prose">
        ${(s.order || ['signs', 'sections', 'includes', 'price']).map((k) => serviceBlocks[k](s)).join('\n        ')}
        ${s.slug === 'ac-tune-up' ? `<h2>What’s not included</h2><p>${esc(tuneUp.details.at(-1))}</p><a class="urgent-strip strip-navy" href="/contact/?offer=tune-up#book">${icon('tag')}<span><b>First-time customers: $87 system tune-up, per system.</b> Normally $150. Use this coupon when you book.</span>${icon('arrow', 'ico ico-sm')}</a>` : ''}
        ${s.slug.startsWith('commercial') ? `<a class="urgent-strip strip-navy" href="/property-management-hvac/">${icon('building')}<span><b>Manage rentals or apartments?</b> Ask for our property manager price sheet.</span>${icon('arrow', 'ico ico-sm')}</a>` : ''}
        <h2>Questions about ${esc(lc(s.name))}</h2>
        ${faqList(faqs)}
      </article>
      <aside class="side" id="request">
        ${leadForm({ title: `Schedule ${lc(s.name)}`, interest: guessInterest(s) })}
        <a class="side-call" href="${B.phoneHref}">${icon('phone')}<span><small>Prefer to talk?</small>${B.phone}</span></a>
      </aside>
    </div>
  </section>
  ${servicePricing[s.slug] && !s.priceLine ? calcSection({ system: servicePricing[s.slug], from: 'paper', h: 'Price it out for your home' }) : ''}
  ${related.length ? `<section class="section section-paper">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Related services', h: 'You might also need', cls: 'center' })}
      <div class="svc-cards svc-cards-4">${related.map((r) => serviceCard(r)).join('')}</div>
    </div>
  </section>` : ''}
  <section class="section section-cream section-tight">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Near you', h: `${s.name} across the Stockton area`, cls: 'center' })}
      ${cityPills(cities, 16)}
      <p class="center more-link"><a class="text-link" href="/service-areas/">All ${cities.length} service areas ${icon('arrow', 'ico ico-xs')}</a></p>
    </div>
  </section>
</main>
${ctaBand({ from: 'cream' })}
${footer(cities)}`;
}

function guessInterest(s) {
  const map = { cooling: 'AC repair', heating: 'Heating repair', heatpump: 'Heat pump estimate', ductless: 'Heat pump estimate', air: 'Ductwork or air quality', build: 'Commercial HVAC', urgent: 'AC repair' };
  if (/installation|replacement/.test(s.slug)) return 'New system estimate';
  if (/maintenance|tune-up/.test(s.slug)) return 'Tune-up / maintenance';
  if (s.slug === 'new-construction' || s.slug === 'remodels-additions') return 'New construction bid';
  return map[s.category] || 'Something else';
}

// ═════════════ SERVICE AREAS HUB ═════════════
export function areasHub(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Service areas', path: '/service-areas/' }];
  const byCounty = {};
  cities.forEach((c) => (byCounty[c.county] ||= []).push(c));
  const counties = Object.keys(byCounty);
  return `${head({
    title: `HVAC Service Areas | Stockton & Nearby Cities | Air Climate Heating & Cooling`,
    description: `Air Climate provides heating and air conditioning service in Stockton and ${cities.length - 1} more cities across ${counties.slice(0, -1).join(', ')} and ${counties.at(-1)} counties.`,
    path: '/service-areas/', schema: [businessSchema(cities.map((c) => c.name)), breadcrumbSchema(crumbs)],
  })}
${body()}
${header('about')}
<main id="main">
  ${subhero({ crumbs, h1: 'Areas we service', lead: `Based in Stockton, serving homes and businesses in ${cities.length} cities and towns across ${counties.length} counties.`, img: photo('house', 1600, 700), eyebrow: 'Service areas' })}
  <section class="section section-cream">
    <div class="wrap">
      ${mapFrame(B.mapQuery, 9)}
      <div class="county-grid">
        ${Object.entries(byCounty).map(([county, list]) => `
        <div class="county">
          <h2>${esc(county)} County</h2>
          <ul>${list.map((c) => `<li><a href="${cityLink(c)}">${icon('pin', 'ico ico-sm')}<span>${esc(c.name)}</span><small>${c.home ? 'Home base' : `${c.distance} mi`}</small></a></li>`).join('')}</ul>
        </div>`).join('')}
      </div>
      <p class="note center">Not sure if you’re in range? Call <a href="${B.phoneHref}">${B.phone}</a> — if you’re close to the line, we’ll let you know.</p>
    </div>
  </section>
</main>
${ctaBand({ from: 'cream' })}
${footer(cities)}`;
}

// ═════════════ CITY PAGES ═════════════
// Copy: data/city-pages.mjs. Numbers: data/city-facts.mjs. Each city picks one of five layouts,
// and real jobs or a review move to the top of the page as soon as they are added.
const rich = (t) => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[(.+?)\]\((\/[^)]*)\)/g, '<a href="$2">$1</a>');
const priceText = (t) => rich(t.replace(/\{([\w-]+)\}/g, (_, k) => priceSpan(k)));

const DECADES = ['Pre-1950', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];
const FUELS = { gas: 'natural gas', propane: 'propane', electric: 'electricity', wood: 'wood' };
const cityServices = [
  'ac-repair', 'furnace-repair', 'heat-pump-installation', 'ac-replacement', 'ac-tune-up', 'mini-split-installation',
  'furnace-replacement', 'ductwork', 'thermostats', 'heat-pump-repair', 'duct-sealing', 'commercial-hvac',
];

const cityBlocks = (c, d, cities) => {
  const { homes, wx } = cityFacts[c.name];
  const text = ([h, ...rest]) => `<h2>${esc(h)}</h2>${rest.map((x) => (typeof x === 'string' ? `<p>${rich(x)}</p>` : placeList(x))).join('')}`;
  const placeList = (o) => `<dl class="cp-places">${Object.entries(o).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${rich(v)}</dd></div>`).join('')}</dl>`;
  const block = (k, cls = '') => (d[k] ? `<div class="cp-block ${cls}">${text(d[k])}</div>` : '');
  const top = homes ? Math.max(...homes.built) : 0;
  const nearby = cities.filter((x) => x.slug !== c.slug)
    .map((x) => ({ ...x, d: Math.hypot((x.lat - c.lat) * 69, (x.lng - c.lng) * 54.6) }))
    .sort((a, b) => a.d - b.d).slice(0, 5);
  const at = cities.findIndex((x) => x.slug === c.slug);
  const svc = [0, 1, 2, 3].map((i) => serviceBySlug[cityServices[(at * 5 + i * 3) % cityServices.length]]).filter(Boolean);

  return {
    block,
    // column chart of home ages
    chart: homes && `<figure class="cp-chart"><figcaption>When ${esc(c.name)} homes were built <small>Census estimates, % of homes</small></figcaption>
      <ol>${homes.built.map((v, i) => `<li class="${v === top ? 'is-top' : ''}"><span class="cp-bar"><b>${v}</b><span class="cp-col" style="height:${Math.round((v / top) * 100)}%"></span></span><small>${DECADES[i]}</small></li>`).join('')}</ol></figure>`,
    // one bar split in three
    band: homes && (() => {
      const [b, ...r] = homes.built; const sum = (a) => a.reduce((x, y) => x + y, 0);
      const parts = [[sum([b, ...r.slice(0, 3)]), 'before 1980'], [sum(r.slice(3, 5)), '1980 to 1999'], [sum(r.slice(5)), '2000 on']];
      return `<figure class="cp-band"><figcaption>${esc(c.name)} homes by age</figcaption><div>${parts.map(([v, l]) => `<span style="flex:${v}"><b>${v}%</b><small>${l}</small></span>`).join('')}</div></figure>`;
    })(),
    stats: `<dl class="cp-stats"><div><dt>average July high</dt><dd>${Math.round(wx.julHi)}°</dd></div><div><dt>days a year at 90° or more</dt><dd>${wx.d90}</dd></div><div><dt>freezing mornings</dt><dd>${wx.f32}</dd></div></dl>`,
    // July and January ranges on one scale
    temps: `<figure class="cp-temps">${[['July', wx.julLo, wx.julHi], ['January', wx.janLo, wx.janHi]].map(([m, lo, hi]) => `<div><b>${m}</b><span class="cp-track"><span class="cp-range cp-${m.toLowerCase()}" style="left:${lo - 30}%;width:${hi - lo}%"><i>${Math.round(lo)}°</i><i>${Math.round(hi)}°</i></span></span></div>`).join('')}</figure>`,
    glance: `<dl class="cp-glance">${[
      homes && ['Typical home built', homes.median],
      homes && ['Main heat', Object.entries(homes.fuel).filter(([, v]) => v >= 15).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${FUELS[k]} ${v}%`).join(', ')],
      ['July high', `${Math.round(wx.julHi)}°`], ['January low', `${Math.round(wx.janLo)}°`], ['Rain', `${Math.round(wx.rain)} in.`],
    ].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
    pic: (cls = '') => (d.photo ? `<figure class="cp-pic ${cls}"><span class="framed"><img src="${photo(d.photo[0], cls.includes('tall') ? 900 : 1600, cls.includes('tall') ? 1125 : 1100)}" alt="${esc(d.photo[1])}" loading="lazy" width="${cls.includes('tall') ? 900 : 1600}" height="${cls.includes('tall') ? 1125 : 1100}"><span class="tint" aria-hidden="true"></span></span><figcaption>${esc(d.photo[1])}</figcaption></figure>` : ''),
    price: `<p class="cp-price">${icon('tag', 'ico')}<span>${priceText(d.price)}</span></p>`,
    faqs: `<h2>${esc(c.name)} questions</h2>${faqList(d.faqs.map(([q, a]) => ({ q, a })))}`,
    form: `<div id="request">${leadForm({ title: d.form, cityName: c.name })}</div>`,
    jobs: d.jobs?.length ? `<section class="section section-paper"><div class="wrap">
      ${sectionHead({ h: `Recent work in ${c.name}` })}
      <ul class="cp-jobs">${d.jobs.map((j) => `<li><img src="${photo(j.photo, 800, 560)}" alt="${esc(j.title)}" loading="lazy" width="800" height="560"><div><h3>${esc(j.title)}</h3><p class="cp-area">${icon('pin', 'ico ico-sm')}${esc(j.area)}</p><p><strong>The problem:</strong> ${esc(j.problem)}</p><p><strong>What we did:</strong> ${esc(j.fix)}</p></div></li>`).join('')}</ul></div></section>` : '',
    review: d.review ? `<section class="section-tight section-cream"><div class="wrap narrow"><figure class="review cp-review"><div class="review-stars" aria-label="${d.review.stars} out of 5 stars">${icon('star', 'ico ico-sm').repeat(d.review.stars)}</div><blockquote>${esc(d.review.text)}</blockquote><figcaption>${esc(d.review.name)}, ${esc(c.name)}</figcaption></figure></div></section>` : '',
    links: `<section class="section-tight section-cream cp-links"><div class="wrap">
      <nav aria-label="Services"><ul>${svc.map((s) => `<li><a href="${svcLink(s)}">${esc(s.name)}</a></li>`).join('')}</ul></nav>
      <nav aria-label="Nearby towns"><ul>${nearby.map((n) => `<li><a href="${cityLink(n)}">${icon('pin', 'ico ico-sm')}${esc(n.name)}</a></li>`).join('')}</ul></nav>
    </div></section>`,
    map: mapFrame(`${c.name}, CA`, 12, `Map of ${c.name}, CA`),
  };
};

const sec = (bg, inner, cls = '') => `<section class="section section-${bg} ${cls}"><div class="wrap">${inner}</div></section>`;
const two = (a, b, cls = '') => `<div class="cp-two ${cls}"><div>${a}</div><div>${b}</div></div>`;
const cityLayouts = {
  // home ages lead
  homes: (x) => sec('cream', two(x.block('home', 'cp-lead'), x.chart || '', 'cp-top') + x.price)
    + sec('navy', two(x.block('wx'), x.stats, 'cp-mid'))
    + sec('paper', two(x.block('places') + x.block('extra'), x.pic(), 'cp-top'))
    + sec('cream', two(x.block('permit') + x.faqs, x.form, 'cp-form-side')),
  // neighborhoods lead
  places: (x) => sec('paper', x.block('places', 'cp-lead cp-grid'))
    + sec('cream', two(x.pic('cp-tall'), x.block('home') + (x.band || '') + x.block('wx') + x.price, 'cp-mid cp-photo-left'))
    + sec('navy', `<div class="cp-cols">${x.block('permit', x.block('extra') ? '' : 'cp-wide')}${x.block('extra')}</div>`)
    + sec('paper', two(x.form, x.faqs, 'cp-form-left')),
  // climate leads, numbers sit in the header
  weather: (x) => sec('cream', two(x.block('wx', 'cp-lead'), x.block('extra', 'cp-card'), 'cp-top'))
    + sec('paper', two(x.pic(), x.block('home') + x.price, 'cp-mid cp-photo-left'))
    + sec('cream', two(x.block('places') + x.block('permit'), x.map, 'cp-top'))
    + sec('paper', two(x.faqs, x.form, 'cp-form-side')),
  // small towns: one column to read, with the form alongside
  country: (x) => sec('paper', two(`${x.glance}${x.block('extra')}${x.block('home')}${x.block('wx')}${x.block('places')}${x.price}${x.block('permit')}${x.faqs}`, x.form + x.map, 'cp-form-side cp-read')),
  // the local quirk leads (power company, fuel, terrain)
  local: (x) => sec('paper', two(x.block('extra', 'cp-lead'), x.form, 'cp-form-side'))
    + sec('cream', two(x.block('home') + (x.band || '') + x.price, x.pic('cp-tall'), 'cp-mid cp-photo-right'))
    + sec('navy', two(x.temps, x.block('wx'), 'cp-mid'))
    + sec('paper', `<div class="cp-cols">${x.block('places')}<div>${x.block('permit')}</div></div>`)
    + sec('cream', `<div class="narrow cp-mx">${x.faqs}</div>`),
};

export function cityPage(c, cities) {
  const d = cityPages[c.name];
  if (!d) throw new Error(`No copy for ${c.name} in src/data/city-pages.mjs`);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Service areas', path: '/service-areas/' }, { name: `${c.name}, CA`, path: cityLink(c) }];
  const faqs = d.faqs.map(([q, a]) => ({ q, a }));
  const schema = [{ ...businessSchema([c.name]), '@id': url(`${cityLink(c)}#business`) }, breadcrumbSchema(crumbs), faqSchema(faqs)];
  const x = cityBlocks(c, d, cities);
  const hero = d.layout === 'country'
    ? `<section class="cp-hero section-cream"><div class="wrap cp-two cp-mid"><div>${breadcrumbs(crumbs)}<h1>${esc(d.h1)}</h1><p class="cp-hero-lead">${esc(d.lead)}</p><div class="btn-row">${bookBtn('Book Online', '#request')}${callBtn()}</div></div>
      <figure class="cp-pic"><span class="framed"><img src="${photo(d.photo?.[0] || d.hero, 1600, 1100)}" alt="${esc(d.photo?.[1] || '')}" width="1600" height="1100"><span class="tint" aria-hidden="true"></span></span>${d.photo ? `<figcaption>${esc(d.photo[1])}</figcaption>` : ''}</figure></div></section>`
    : subhero({ crumbs, h1: d.h1, lead: d.lead, img: photo(d.hero, 1600, 700), extra: d.layout === 'weather' ? x.stats : '', next: ['places', 'local'].includes(d.layout) ? 'paper' : 'cream' });
  return `${head({ title: d.title, description: d.desc, path: cityLink(c), schema })}
${body(`city city-${d.layout}`)}
${header('about')}
<main id="main">
  ${hero}
  ${x.jobs}${x.review}
  ${cityLayouts[d.layout](x)}
  ${x.links}
</main>
${footer(cities)}`;
}

// ═════════════ ABOUT ═════════════
export function aboutPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about/' }];
  return `${head({
    title: 'About Air Climate Heating & Cooling | Stockton HVAC Contractor',
    description: `Air Climate Heating & Cooling is a Stockton-based HVAC contractor (${B.licenseLabel}) serving homes, businesses and builders across the area.`,
    path: '/about/', schema: [businessSchema([]), breadcrumbSchema(crumbs)],
  })}
${body()}
${header('about')}
<main id="main">
  ${subhero({ crumbs, h1: 'About Air Climate', lead: 'A Stockton heating and cooling company built on a simple idea: tell people the truth about their system, then do the work right.', img: photo('techHands', 1600, 700), eyebrow: 'Who we are' })}
  <section class="section section-cream">
    <div class="wrap about-split">
      <div class="about-photo"><span class="framed"><img src="${photo('techAc', 900, 1000)}" alt="Air Climate technician at work" loading="lazy" width="900" height="1000"><span class="tint" aria-hidden="true"></span></span></div>
      <div class="about-copy prose">
        ${sectionHead({ eyebrow: 'What we do', h: 'Heating, cooling and indoor air quality' })}
        <p>Air Climate Heating & Cooling handles heating, ventilation and air conditioning for homeowners, businesses and builders in Stockton and nearby towns. From a quick repair to a full system for a new build, our team handles the whole job.</p>
        <p>That means repairs on every major brand, new air conditioners, furnaces and heat pumps sized to your home, ductwork and indoor air quality, light commercial rooftop units and HVAC for new construction and remodels.</p>
        <dl class="facts">
          <div><dt>Based in</dt><dd>Stockton, California</dd></div>
          <div><dt>Hours</dt><dd>${hoursList('hours')}</dd></div>
          <div><dt>Service area</dt><dd>Stockton and surrounding cities</dd></div>
          <div><dt>License</dt><dd>CSLB #${B.license}</dd></div>
          <div><dt>Phone</dt><dd><a href="${B.phoneHref}">${B.phone}</a></dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section section-paper">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'How we work', h: 'What you can expect from us', cls: 'center' })}
      ${whyTiles()}
    </div>
  </section>
  ${workGallery('cream')}
</main>
${ctaBand({ from: 'cream' })}
${footer(cities)}`;
}

// ═════════════ CONTACT ═════════════
export function contactPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact/' }];
  return `${head({
    title: 'Book HVAC Service | Contact Air Climate Heating & Cooling',
    description: `Book heating or air conditioning service in Stockton and nearby cities. Call ${B.phone} or book online in about 30 seconds.`,
    path: '/contact/', schema: [businessSchema([]), breadcrumbSchema(crumbs)],
  })}
${body()}
${header('about')}
<main id="main">
  ${subhero({ crumbs, h1: 'Book service', lead: 'Answer a few quick questions and we’ll call you back to confirm a time. Or call — it’s the fastest way to reach us.', img: photo('condenser-blue', 1600, 700), eyebrow: 'Contact', actions: false })}
  <section class="section section-cream">
    <div class="wrap contact-grid">
      <div class="contact-quiz" id="book">${(B.specials || []).map((s) => `<p class="offer-note" data-offer="${s.key}" data-lead="${esc(s.lead)}" hidden>${icon('tag', 'ico ico-sm')}<span><b>Your coupon: ${esc(s.big === 'FREE' ? `Free ${s.title.toLowerCase()}` : `${s.big} ${s.title.toLowerCase()}`)}</b> ${esc((s.key === 'first-repair' ? 'For repairs of $500 or more. ' : '') + s.details[s.details.length - 1])}</span></p>`).join('')}${quiz({ steps: generalSteps, title: 'Book online', interest: 'Website booking' })}</div>
      <div class="contact-info">
        <a class="big-phone" href="${B.phoneHref}">${icon('phone')}<span><small>Call or text</small>${B.phone}</span></a>
        <dl class="facts">
          <div><dt>Address</dt><dd>${esc(B.address.street)}<br>${esc(B.address.city)}, ${B.address.region} ${B.address.zip} <a class="dir-link" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(B.addressLine)}" rel="noopener" target="_blank">Get directions</a></dd></div>
          <div><dt>Hours</dt><dd>${hoursList('hours')}</dd></div>
          <div><dt>Service area</dt><dd>Stockton and surrounding cities — <a href="/service-areas/">see all cities</a></dd></div>
          <div><dt>License</dt><dd>${B.licenseLabel}</dd></div>
          ${B.email ? `<div><dt>Email</dt><dd><a href="mailto:${esc(B.email)}">${esc(B.email)}</a></dd></div>` : ''}
        </dl>
        <div class="tip"><p class="tip-h">${icon('bolt', 'ico ico-sm')}If you smell gas</p><p>Leave the home and call your gas utility or 911 from outside. Call us once it’s safe.</p></div>
      </div>
    </div>
  </section>
</main>
${footer(cities, { quoteTab: false })}`;
}

// ═════════════ COMFORT PLAN ═════════════
export function planPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Comfort Plan', path: '/comfort-plan/' }];
  const faqs = [
    { q: 'How much does the Comfort Plan cost?', a: `Call ${B.phone} for current plan pricing for your home. Pricing depends on how many systems you have.` },
    { q: 'Can I cancel?', a: 'Yes. Ask us about the plan terms when you sign up.' },
    { q: 'Does it cover heat pumps and mini-splits?', a: 'Yes. Heat pumps and ductless systems get the same twice-yearly service.' },
  ];
  return `${head({
    title: 'Comfort Plan | HVAC Maintenance Plan Stockton CA | Air Climate',
    description: 'Two HVAC tune-ups a year, priority scheduling and member savings on repairs. The Air Climate Comfort Plan keeps your heating and AC running.',
    path: '/comfort-plan/', schema: [breadcrumbSchema(crumbs), faqSchema(faqs)],
  })}
${body()}
${header('about')}
<main id="main">
  ${subhero({ crumbs, h1: 'The Comfort Plan', lead: 'Two tune-ups a year, priority scheduling and member savings. Set it once and stop worrying about your heating and air.', img: photo('family', 1600, 700), eyebrow: 'Maintenance plan' })}
  <section class="section section-cream">
    <div class="wrap content-grid">
      <article class="prose">
        <h2>What members get</h2>
        <ul class="perks">
          <li>${icon('snow')}<b>Spring AC tune-up</b><span>Coil cleaning, electrical tests and refrigerant check before the heat.</span></li>
          <li>${icon('flame')}<b>Fall heating tune-up</b><span>Furnace or heat pump cleaned and safety-checked before winter.</span></li>
          <li>${icon('clock')}<b>Priority scheduling</b><span>Members move to the front of the line on repair calls.</span></li>
          <li>${icon('tag')}<b>Member savings</b><span>Savings on repairs for as long as you’re a member.</span></li>
          <li>${icon('calendar')}<b>We do the remembering</b><span>We call you when it’s time — no reminders to set.</span></li>
          <li>${icon('check')}<b>Written report</b><span>A plain-English report on your system’s condition every visit.</span></li>
        </ul>
        <h2>Why regular maintenance matters</h2>
        <p>Most breakdowns we see in July started months earlier as a weak capacitor, a clogged drain or a dirty coil. Twice-yearly tune-ups catch those early, keep your system running efficiently and help it last longer. Many manufacturers also require regular maintenance to keep warranties valid.</p>
        <h2>Plan questions</h2>
        ${faqList(faqs)}
      </article>
      <aside class="side" id="request">${leadForm({ title: 'Ask about the Comfort Plan', interest: 'Comfort Plan', formName: 'comfort-plan' })}</aside>
    </div>
  </section>
</main>
${ctaBand({ from: 'cream' })}
${footer(cities)}`;
}

// ═════════════ PROPERTY MANAGEMENT (price sheet by request; never show these prices publicly) ═════════════
export function propertyPage(cities) {
  const path = '/property-management-hvac/';
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Property management', path }];
  const near = cities.filter((c) => !c.home).slice(0, 8).map((c) => c.name).join(', ');
  const faqs = [
    { q: 'Do you offer HVAC pricing for property management companies?', a: `Yes. We have a separate price sheet for property managers, apartment owners and landlords with multiple homes. Request it on this page or call ${B.phone}.` },
    { q: 'How do I get the price sheet?', a: 'Fill out the short form with your company, how many homes or units you manage and where they are. We’ll follow up with your pricing.' },
    { q: 'What work can you do across our properties?', a: 'Heating and air conditioning repair, system replacements, seasonal tune-ups, ductwork and thermostats, for single-family rentals, duplexes and apartments.' },
    { q: 'What brands and systems do you work on?', a: 'All major brands, including split systems, heat pumps, rooftop package units, wall heaters and ductless mini-splits.' },
    { q: 'Where do you work with property managers?', a: `Stockton, ${near} and nearby cities.` },
  ];
  const li = (x) => `<li>${icon('check', 'ico ico-sm')}${esc(x)}</li>`;
  return `${head({
    title: 'HVAC for Property Management Companies | Stockton CA | Air Climate',
    description: `Heating and AC service for property managers, apartments and landlords in Stockton and nearby cities. Request our property manager price sheet or call ${B.phone}.`,
    path, schema: [
      { '@context': 'https://schema.org', '@type': 'Service', name: 'HVAC service for property management companies', serviceType: 'Property management HVAC', url: url(path), provider: { '@id': url('/#business') },
        audience: { '@type': 'BusinessAudience', audienceType: 'Property management companies, apartment owners, landlords and HOAs' }, areaServed: cities.map((c) => ({ '@type': 'City', name: `${c.name}, CA` })) },
      businessSchema([]), breadcrumbSchema(crumbs), faqSchema(faqs)],
  })}
${body()}
${header('build')}
<main id="main">
  ${subhero({ crumbs, h1: 'HVAC for property management companies', lead: 'Heating and air conditioning for apartments, rental homes and multi-unit properties in Stockton and nearby cities, with volume pricing for the people who manage them.', img: photo('package-ridge', 1600, 700), actions: false,
    extra: `<div class="btn-row"><a class="btn btn-primary" href="#request">Request the price sheet</a>${callBtn('btn-outline-light')}</div>` })}
  <section class="section section-cream">
    <div class="wrap content-grid">
      <article class="prose">
        <h2>One HVAC company for all your properties</h2>
        <p>When you manage ten homes or two hundred units, you need to know what heating and air work will cost before the call comes in. We have a price sheet made for property managers. Tell us what you manage and we’ll send it to you.</p>
        <h2>Who it’s for</h2>
        <ul class="checks">${['Property management companies', 'Apartment owners and managers', 'Landlords with multiple rentals', 'HOAs and condo associations', 'Real estate investors', 'Multi-family and duplex owners'].map(li).join('')}</ul>
        <div class="includes">
          <h2>What we can price for you</h2>
          <ul class="checks">${['Furnace, AC and coil replacements', 'Heat pump systems', 'Rooftop package units', 'Repairs on all major brands', 'Tune-ups across your units', 'Ductwork repair and replacement', 'Thermostats', 'Between-tenant system checks'].map(li).join('')}</ul>
        </div>
        <h2>How to get your pricing</h2>
        <ol class="pm-steps">
          <li><b>Send the form.</b> Tell us how many homes or units you manage and where they are.</li>
          <li><b>We follow up.</b> We’ll go over the equipment you have and the work you need most.</li>
          <li><b>You get your price sheet.</b> Keep it on hand for the next repair or replacement.</li>
        </ol>
        <h2>Questions from property managers</h2>
        ${faqList(faqs)}
      </article>
      <aside class="side" id="request">
        ${priceSheetForm()}
        <a class="side-call" href="${B.phoneHref}">${icon('phone')}<span><small>Prefer to talk?</small>${B.phone}</span></a>
      </aside>
    </div>
  </section>
</main>
${ctaBand({ h: 'Have a unit down right now?', p: 'Call or text us with the property address and we’ll get you scheduled.', from: 'cream' })}
${footer(cities)}`;
}

// ═════════════ PRICING ═════════════
export function pricingPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Pricing', path: '/pricing/' }];
  return `${head({
    title: 'HVAC Prices in Stockton CA | AC, Furnace & Heat Pump Cost | Air Climate',
    description: 'Estimated prices for a new AC, furnace, heat pump or packaged system in Stockton, CA. Good, better and best options by size, plus an instant calculator.',
    path: '/pricing/', schema: [businessSchema([]), priceCatalogSchema(), breadcrumbSchema(crumbs), faqSchema(pricingFaqs)],
  })}
${body()}
${header('pricing')}
<main id="main">
  ${subhero({ crumbs, h1: 'Heating and air prices in Stockton', lead: 'See estimated prices for a new system before you call.', img: photo('package-roof-wide', 1600, 700), actions: false, extra: `<p class="diag-fee">${icon('wrench', 'ico ico-sm')}<span>${esc(B.diagnosticFee)}</span></p>` })}
  ${calcSection({ from: 'cream', h: 'Price out your new system', p: 'Pick what you have and the price updates as you go.', more: false })}
  <section class="section section-paper">
    <div class="wrap narrow prose">
      <h2>How much does a new HVAC system cost in Stockton?</h2>
      ${overviewTable()}
      <p class="ptable-note">Updated ${pricesUpdated}.</p>
      <h2>Prices by size</h2>
      <div class="psizes">${systems.map((s, i) => `<details${i ? '' : ' open'}><summary><span>${esc(s.name)}</span>${icon('chevron', 'ico ico-sm')}</summary>${systemTable(s)}</details>`).join('')}</div>
      <h2>Pricing questions</h2>
      ${faqList(pricingFaqs)}
    </div>
  </section>
</main>
${ctaBand({ h: 'Ready for a final price?', p: 'We’ll come out, look over the project and confirm your price, size and equipment. In-home estimates on new systems are free.', from: 'paper' })}
${footer(cities)}`;
}

// ═════════════ FAQ ═════════════
export function faqPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'FAQs', path: '/faq/' }];
  const all = [...homeFaqs];
  services.forEach((s) => withCostFaq(s).forEach((f) => { if (!all.find((x) => x.q === f.q)) all.push(f); }));
  return `${head({
    title: 'HVAC Questions & Answers | Air Climate Heating & Cooling',
    description: 'Answers to common heating and air conditioning questions from Stockton-area homeowners: repair vs. replace, tune-ups, heat pumps, ductwork and more.',
    path: '/faq/', schema: [breadcrumbSchema(crumbs), faqSchema(all)],
  })}
${body()}
${header('about')}
<main id="main">
  ${subhero({ crumbs, h1: 'HVAC questions, answered', lead: `Straight answers to the questions we hear most. Don’t see yours? Call ${B.phone}.`, img: photo('thermostat', 1600, 700), eyebrow: 'FAQs' })}
  <section class="section section-cream"><div class="wrap narrow">${faqList(all)}</div></section>
</main>
${ctaBand({ from: 'cream' })}
${footer(cities)}`;
}

// ═════════════ PRIVACY / THANK YOU / 404 ═════════════
export function privacyPage(cities) {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Privacy', path: '/privacy/' }];
  return `${head({ title: 'Privacy Policy | Air Climate Heating & Cooling', description: 'How Air Climate Heating & Cooling collects and uses information submitted through this website.', path: '/privacy/' })}
${body()}
${header()}
<main id="main">
  ${subhero({ crumbs, h1: 'Privacy policy', lead: '', img: photo('house', 1600, 700), actions: false })}
  <section class="section section-cream"><div class="wrap narrow prose">
    <p>When you request service through this website, we collect the information you enter — such as your name, phone number, email, ZIP code, your answers to our booking questions and a description of your request — and use it only to respond to you and provide HVAC service.</p>
    <p>We may also record which page you submitted the form from and any advertising campaign parameters in the link you followed, so we know which ads are working.</p>
    <p>We do not sell your personal information. We may share it with service providers that help us operate (for example, scheduling or customer-management software) only as needed to serve you.</p>
    <p>To ask about or delete the information we hold about you, call ${B.phone}.</p>
  </div></section>
</main>
${footer(cities)}`;
}

export function thanksPage(cities) {
  return `${head({ title: 'Thanks — We’ll Be in Touch | Air Climate Heating & Cooling', description: 'Your service request was received.', path: '/thank-you/', noindex: true })}
${body()}
${header()}
<main id="main">
  <section class="section section-cream thanks">
    <div class="wrap narrow center">
      <span class="thanks-ico">${icon('check')}</span>
      <h1>Request received!</h1>
      ${rule('rule-center')}
      <p class="sec-lede">Thanks — we’ll call you shortly to confirm a time. If it’s urgent, call us now.</p>
      <div class="btn-row center">${callBtn('btn-primary')}<a class="btn btn-outline" href="/">Back to home</a></div>
    </div>
  </section>
</main>
${footer(cities, { quoteTab: false })}`;
}

export function notFoundPage(cities) {
  return `${head({ title: 'Page Not Found | Air Climate Heating & Cooling', description: 'The page you were looking for could not be found.', path: '/404.html', noindex: true })}
${body()}
${header()}
<main id="main">
  <section class="section section-cream thanks">
    <div class="wrap narrow center">
      <h1>That page isn’t here</h1>
      ${rule('rule-center')}
      <p class="sec-lede">It may have moved. Try one of these, or call ${B.phone}.</p>
      <div class="btn-row center"><a class="btn btn-primary" href="/services/">Browse services</a><a class="btn btn-outline" href="/">Go home</a></div>
    </div>
  </section>
</main>
${footer(cities)}`;
}

// ═════════════ LANDING PAGE (ad funnel — noindex, no nav) ═════════════
export function landingPage(lp, cities) {
  const few = cities.filter((c) => !c.home).slice(0, 12);
  const howSteps = [
    { h: 'Answer a few questions', p: 'Takes about 30 seconds. Tells us exactly what you need.', i: 'check' },
    { h: 'We call you back', p: 'A real person from our Stockton office confirms a time.', i: 'phone' },
    { h: 'Fixed and explained', p: 'You approve the price before work starts. We clean up after.', i: 'wrench' },
  ];
  return `${head({ title: `${lp.h1} | Air Climate Heating & Cooling`, description: lp.sub, path: `/lp/${lp.slug}/`, noindex: true })}
${body('page-lp')}
<header class="lp-header">
  <div class="wrap lp-header-in">
    <img src="/assets/img/logo-navy.png" alt="${esc(B.name)}" width="680" height="226" class="lp-logo">
    <a class="header-phone" href="${B.phoneHref}"><span class="header-phone-ico">${icon('phone')}</span><span><small>Call or text</small>${B.phone}</span></a>
  </div>
  <div class="header-stripes" aria-hidden="true"><span></span><span></span></div>
</header>
<main id="main">
  <section class="lp-hero">
    <img class="subhero-bg" src="${photo('techAc', 1600, 900)}" alt="" width="1600" height="900">
    <span class="subhero-tint" aria-hidden="true"></span>
    <div class="wrap lp-hero-in">
      <div class="lp-copy">
        <p class="eyebrow">Stockton &amp; nearby cities</p>
        <h1>${esc(lp.h1)}</h1>
        <p class="subhero-lead">${esc(lp.sub)}</p>
        <ul class="lp-points">${lp.points.map((x) => `<li>${icon('check', 'ico ico-sm')}${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="lp-quiz" id="start">${quiz({ steps: lp.steps, title: lp.quizTitle, interest: lp.interest, company: lp.company, formName: `lp-${lp.slug}` })}</div>
    </div>
  </section>
  ${wave('navy', 'cream')}
  <section class="section section-cream">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'How it works', h: 'Three easy steps', cls: 'center' })}
      <ol class="how">${howSteps.map((s, i) => `<li><span class="how-ico">${icon(s.i)}</span><span class="how-n">Step ${i + 1}</span><b>${esc(s.h)}</b><p>${esc(s.p)}</p></li>`).join('')}</ol>
    </div>
  </section>
  <section class="section section-paper">
    <div class="wrap">
      ${sectionHead({ eyebrow: 'Why Air Climate', h: 'Local, licensed and upfront', cls: 'center' })}
      ${whyTiles()}
    </div>
  </section>
  <section class="section section-cream">
    <div class="wrap narrow">
      ${sectionHead({ eyebrow: 'Questions', h: 'Before you book', cls: 'center' })}
      ${faqList(lp.faqs)}
      <p class="lp-areas">Serving Stockton, ${few.map((c) => esc(c.name)).join(', ')} and more.</p>
      <div class="btn-row center"><a class="btn btn-book" href="#start">${icon('calendar', 'ico ico-sm')}Get started</a>${callBtn()}</div>
    </div>
  </section>
</main>
<footer class="lp-footer">
  <div class="header-stripes" aria-hidden="true"><span></span><span></span></div>
  <div class="wrap lp-footer-in">
    <p>${esc(B.name)} — ${esc(B.addressLine)} — ${B.licenseLabel}</p>
    <p><a href="${B.phoneHref}">${B.phone}</a> <a href="/privacy/">Privacy</a></p>
  </div>
</footer>
<script src="${asset('js/site.js')}" defer></script>
</body>
</html>`;
}
