import badge from '../assets/graphics/badge.svg'
import christmasBadge from '../assets/graphics/badge-christmas.webm'
import christmasBadgeStill from '../assets/graphics/badge-christmas-still.webp'
import { CHRISTMAS } from '../data/site.js'

// True between CHRISTMAS.from and CHRISTMAS.to (inclusive, visitor's local
// date; the range may wrap over New Year). ?christmas=1 or ?christmas=0 in
// the URL forces it on or off, to preview outside the season.
function isChristmasSeason(date = new Date()) {
  const forced = new URLSearchParams(window.location.search).get('christmas')
  if (forced === '1') return true
  if (forced === '0') return false
  const toNumber = ([month, day]) => month * 100 + day
  const today = toNumber([date.getMonth() + 1, date.getDate()])
  const from = toNumber(CHRISTMAS.from)
  const to = toNumber(CHRISTMAS.to)
  return from <= to ? today >= from && today <= to : today >= from || today <= to
}

// The animation is a WebM with a transparent background. Safari, and every
// browser on iPhone and iPad (all WebKit), plays WebM but drops the
// transparency, so they get the still instead, as do visitors who ask for
// reduced motion.
function canPlayChristmasVideo() {
  const ua = navigator.userAgent
  const webKitOnly = /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\/|Edg\/|Android/.test(ua)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return !webKitOnly && !reducedMotion
}

// The Made with Earthfoam seal. In the Christmas season it wears a Santa hat,
// lights and holly (an animated video, or a still where that can't play). The
// plain seal stays in place, hidden, so the layout is exactly the same; the
// festive art is drawn over it and spills past its edges.
//
// `className` styles the seal image; `wrapperClassName` is for placing it
// (grid columns, margins). Outside the season both go on the one <img>.
// `onClick` goes on the outer element (the footer uses it for the sleep easter egg).
export default function Badge({ alt = '', className = '', wrapperClassName = '', onClick }) {
  if (!isChristmasSeason()) {
    return (
      <img
        src={badge}
        alt={alt}
        width="161"
        height="216"
        className={`${wrapperClassName} ${className}`.trim() || undefined}
        onClick={onClick}
      />
    )
  }
  return (
    <span className={`badgeChristmas ${wrapperClassName}`.trim()} onClick={onClick}>
      <img src={badge} alt="" aria-hidden="true" width="161" height="216" className={className || undefined} />
      {canPlayChristmasVideo() ? (
        <video
          src={christmasBadge}
          poster={christmasBadgeStill}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : 'true'}
          width="480"
          height="548"
          className="badgeChristmas__art"
        />
      ) : (
        <img src={christmasBadgeStill} alt={alt} width="600" height="686" className="badgeChristmas__art" />
      )}
    </span>
  )
}
