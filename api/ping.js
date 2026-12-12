// Vercel Function: POST /api/ping
//
// Called once per visitor when they find the "sleep" easter egg (see
// src/lib/sleepEgg.js). Adds the visitor's rough location, which Vercel
// works out from their IP address and passes in request headers, then
// forwards everything to a Google Apps Script that emails the site owner
// (deploy/sleep-egg-apps-script.gs). The IP address itself isn't sent on or
// kept.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   SLEEP_EGG_SCRIPT_URL  the Apps Script web app URL (…/exec)
//   SLEEP_EGG_SECRET      any long random string; the same one goes in the script
// Without them this does nothing.
//
// The browser always gets an empty 204 back, whatever happens.

const done = () => new Response(null, { status: 204 })
const text = (value, max = 200) => (typeof value === 'string' ? value.slice(0, max) : '')
const header = (headers, name) => {
  const value = headers.get(name)
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function countryName(code) {
  if (!code) return ''
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

// Vercel gives the region as the ISO 3166-2 code without the country part.
// Sri Lanka's provinces are numbers (LK-1 is Western), so name them; other
// countries' codes pass through as they are.
const LK_PROVINCES = {
  1: 'Western Province',
  2: 'Central Province',
  3: 'Southern Province',
  4: 'Northern Province',
  5: 'Eastern Province',
  6: 'North Western Province',
  7: 'North Central Province',
  8: 'Uva Province',
  9: 'Sabaragamuwa Province',
}

function regionName(countryCode, region) {
  if (countryCode === 'LK') return LK_PROVINCES[region] ?? region
  return region
}

export async function POST(request) {
  const url = process.env.SLEEP_EGG_SCRIPT_URL
  const secret = process.env.SLEEP_EGG_SECRET
  if (!url || !secret) return done()

  // Only from the site itself.
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== request.headers.get('host')) return done()

  let body
  try {
    body = await request.json()
  } catch {
    return done()
  }

  const h = request.headers
  const countryCode = header(h, 'x-vercel-ip-country')
  const payload = {
    secret,
    how: text(body.how, 60),
    page: text(body.page),
    device: text(body.device, 20),
    timezone: text(body.timezone, 60),
    language: text(body.language, 30),
    localTime: text(body.localTime, 100),
    referrer: text(body.referrer, 300),
    browser: text(h.get('user-agent'), 300),
    city: header(h, 'x-vercel-ip-city'),
    region: regionName(countryCode, header(h, 'x-vercel-ip-country-region')),
    country: countryName(countryCode),
  }

  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    // The email is a nice-to-have; never fail the request over it.
  }
  return done()
}
