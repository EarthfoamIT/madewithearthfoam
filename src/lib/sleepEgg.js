// The "sleep" easter egg: type s-l-e-e-p anywhere on the site (outside a
// form field), or tap the Made with Earthfoam seal in the footer 7 times
// quickly on a phone. src/components/SleepEgg.jsx draws it.
//
// The first time a visitor finds it, the site quietly tells /api/ping, which
// adds where they are and emails the site owner (see api/ping.js). Nothing
// on screen says so.

export const SLEEP_EGG_EVENT = 'sleepegg'
const WORD = 'sleep'
const TAPS = 7
const TAP_WINDOW_MS = 3000
const NOTIFIED_KEY = 'mwe:zz'

const open = (how) => window.dispatchEvent(new CustomEvent(SLEEP_EGG_EVENT, { detail: { how } }))

// Typing. Keys pressed in form fields (chatbot, contact form, search) don't
// count, so typing "sleep" in a message never sets it off.
let typed = ''
export function onSleepEggKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
  const el = e.target
  if (el.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return
  typed = (typed + e.key.toLowerCase()).slice(-WORD.length)
  if (typed === WORD) {
    typed = ''
    open('typed "sleep"')
  }
}

// Tapping the footer seal.
let taps = []
export function tapSleepEgg() {
  const now = Date.now()
  taps = [...taps.filter((t) => now - t < TAP_WINDOW_MS), now]
  if (taps.length >= TAPS) {
    taps = []
    open('tapped the footer seal')
  }
}

function deviceOf() {
  if (navigator.userAgentData?.mobile) return 'Phone'
  const ua = navigator.userAgent
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'Tablet'
  if (/Mobi|Android|iPhone/i.test(ua)) return 'Phone'
  return 'Desktop'
}

// Once per visitor (per browser). Fire and forget: no errors, no waiting.
export function notifySleepEgg(how) {
  try {
    if (localStorage.getItem(NOTIFIED_KEY)) return
    localStorage.setItem(NOTIFIED_KEY, '1')
  } catch {
    // Storage blocked (private mode etc.): still send, just this once per page load.
  }
  const body = JSON.stringify({
    how,
    page: window.location.pathname + window.location.search,
    device: deviceOf(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    localTime: new Date().toString(),
    referrer: document.referrer,
  })
  try {
    if (navigator.sendBeacon?.('/api/ping', new Blob([body], { type: 'application/json' }))) return
    fetch('/api/ping', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(
      () => {},
    )
  } catch {
    // Never let this surface.
  }
}
