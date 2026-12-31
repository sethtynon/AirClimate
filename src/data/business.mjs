// Core business facts. Everything that appears site-wide comes from here.
export const business = {
  name: 'Air Climate Heating & Cooling',
  shortName: 'Air Climate',
  gbpName: 'Air Climate Heating & Cooling of Stockton', // exact Google Business Profile name
  phone: '(209) 642-9021',
  phoneHref: 'tel:+12096429021',
  phoneE164: '+12096429021',
  license: '1081315',
  licenseLabel: 'CA Lic. #1081315',
  city: 'Stockton',
  region: 'CA',
  regionName: 'California',
  radiusMiles: 40,
  address: { street: '5922 Mitchler Ave', city: 'Stockton', region: 'CA', zip: '95207' },
  addressLine: '5922 Mitchler Ave, Stockton, CA 95207',
  geo: { lat: 38.0018, lng: -121.3251 }, // 5922 Mitchler Ave (address point, matches the Census geocoder)
  siteUrl: 'https://callairclimate.com', // live domain (used for canonical URLs + sitemap). Must match the primary domain in Netlify.
  // Leads go to Netlify Forms (Netlify → Forms) and are emailed by Netlify's form notifications.
  // Only set this if you later want leads POSTed somewhere else instead (e.g. a CRM webhook).
  formEndpoint: '',
  // Ad tracking. Paste IDs here to turn them on; the thank-you page fires a 'Lead' conversion.
  // Google Search Console verification token (meta-tag method).
  googleSiteVerification: 'lgkr-zFoT11WqOLXIAlhwr9MxIyrtaEsH5MR2kERFNc',
  tracking: {
    metaPixelId: '', // Facebook / Meta Pixel ID (numbers only)
    ga4Id: '', // Google Analytics 4, e.g. 'G-XXXXXXX'
    googleAdsId: '', // Google Ads, e.g. 'AW-123456789'
    googleAdsLeadLabel: '', // Google Ads conversion label for leads
  },
  email: '', // optional; leave blank to hide
  social: { facebook: '', instagram: '', google: '', yelp: '' }, // fill in when profiles exist
  // Business hours (match Google Business Profile). Sunday closed.
  hours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], label: 'Mon – Fri', opens: '08:00', closes: '18:00', text: '8:00 AM – 6:00 PM' },
    { days: ['Saturday'], label: 'Saturday', opens: '09:00', closes: '14:00', text: '9:00 AM – 2:00 PM' },
    { days: ['Sunday'], label: 'Sunday', closed: true, text: 'Closed' },
  ],
  // Google map: search by street address only so it shows a single pin. Searching by business name
  // makes Google list other nearby businesses whenever it can't match the listing.
  mapQuery: '5922 Mitchler Ave, Stockton, CA 95207',
  // Google Business Profile ID, used for the review links. The live feed is netlify/functions/reviews.mjs.
  googlePlaceId: 'ChIJvSNkzg-k6WwRqmUT-Fos2qI',
  // Coupons on the home page. `details` is the fine print that opens on tap; `lead` is what the lead email says.
  // Delete all to hide the section.
  // Shown on the home page and at the top of the pricing page.
  diagnosticFee: '$80 Diagnostic fee, credited toward your repair.',
  specials: [
    {
      key: 'tune-up', big: '$87', was: 'Per system. Normally $150.', title: 'First-time system tune-up', lead: 'Coupon: $87 first-time system tune-up',
      text: 'For first-time customers. We clean, test and inspect your AC and your furnace. Parts and repairs not included.',
      details: ['For first-time customers only. This is normally a $150 service. We go through your whole system, inside and out, to make sure everything is clean and working properly.', 'The price is $87 for each system, for first-time customers. It does not include replacing sensors or any other parts of the equipment, and it does not include repairs. If something needs to be fixed, we’ll give you a price before any work is done.'],
      // The full service list. Shown on the coupon and on the system tune-up page.
      groups: [
        { h: 'On the AC', items: ['Clean the outdoor condenser coil', 'Test the capacitor, contactor and wiring', 'Check refrigerant pressures', 'Check the temperature of the air going in and coming out', 'Check and flush the condensate drain line'] },
        { h: 'On the furnace', items: ['Clean and test the flame sensor and igniter', 'Inspect the burners and heat exchanger', 'Check the venting', 'Test the safety controls', 'Check the electrical connections'] },
        { h: 'On the whole system', items: ['Check the blower and airflow', 'Check the air filter', 'Look over the sensors', 'Test the thermostat', 'Go over anything that needs attention'] },
      ],
    },
    {
      key: 'first-repair', big: '$50 OFF', title: 'Your first repair', lead: 'Coupon: $50 off first repair of $500 or more',
      text: 'AC or heater acting up? Take $50 off your first repair of $500 or more.',
      details: ['First-time customers. One per household. Mention the coupon when booking. Can’t be combined with other offers. Not valid on tune-ups or new systems.'],
    },
    {
      key: 'second-quote', big: 'FREE', title: 'Second quote on a new system', lead: 'Coupon: free second quote',
      text: 'Already have a quote from someone else? We’ll come out, take a look and give you ours for free.',
      details: ['For homeowners who already have a quote from another company for a heating or air conditioning system.', 'We come to your home, look at your system and give you our own quote. The visit and the quote are both free.'],
    },
  ],
};
