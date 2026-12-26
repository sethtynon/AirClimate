// GET /api/reviews -> rating, review count and up to five reviews from the Google Business Profile.
// Needs GOOGLE_PLACES_API_KEY in Netlify's environment variables. The key never reaches the browser.
// Google's terms don't allow storing reviews, so nothing is cached: every request asks Google.
const PLACE_ID = 'ChIJvSNkzg-k6WwRqmUT-Fos2qI';

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'method' }, 405);
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return json({ error: 'not-configured' }, 503);
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=en`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) { console.error('Google Places error', r.status, (await r.text()).slice(0, 500)); return json({ error: 'google' }, 502); }
    const p = await r.json();
    // Newest first. Never filter by star rating: show what Google returns.
    const reviews = (p.reviews || [])
      .filter((v) => v.text?.text || v.originalText?.text)
      .sort((a, b) => String(b.publishTime).localeCompare(String(a.publishTime)))
      .map((v) => ({
        name: v.authorAttribution?.displayName || 'Google user',
        profile: v.authorAttribution?.uri || '',
        photo: v.authorAttribution?.photoUri || '',
        rating: v.rating, when: v.relativePublishTimeDescription || '',
        text: v.text?.text || v.originalText.text, link: v.googleMapsUri || '',
      }));
    return json({ rating: p.rating, count: p.userRatingCount, reviews });
  } catch (e) {
    console.error('Reviews failed', e?.message);
    return json({ error: 'unavailable' }, 502);
  }
};

export const config = { path: '/api/reviews' };
