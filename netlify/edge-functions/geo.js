export default async function handler(request, context) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {
      status: 405,
      headers: {
        'Cache-Control': 'no-store'
      }
    });
  }

  const {geo = {}} = context || {};
  const {city = null, subdivision = {}, country = {}} = geo;
  const lat = Number(geo.latitude);
  const lng = Number(geo.longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return new Response(JSON.stringify({error: 'Location unavailable'}), {
      status: 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    });
  }

  return new Response(
    JSON.stringify({
      lat,
      lng,
      city,
      region: subdivision.name || null,
      country: country.name || null
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
}

export const config = {
  path: '/api/geo'
};
