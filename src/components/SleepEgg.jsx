import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SLEEP_EGG_EVENT, notifySleepEgg, onSleepEggKey } from '../lib/sleepEgg.js'
import '../styles/sleep-egg.css'

// One is picked at random each time the egg opens.
const FACTS = [
  'Rubber trees are tapped before sunrise, when the latex flows best.',
  'Natural latex springs back to its shape the moment you get up, night after night.',
  'Natural latex is full of tiny open cells that let air move through, so it sleeps cool.',
  'Our organic latex grows among other plants, not in rows of chemically treated monoculture.',
  'Every Earthfoam pillow is Fair for Life certified, from tapper to finished foam.',
]

// Scattered once per page load, over the top two thirds of the screen.
const STARS = Array.from({ length: 56 }, () => ({
  left: `${(Math.random() * 100).toFixed(2)}%`,
  top: `${(Math.random() * 70).toFixed(2)}%`,
  size: Math.random() < 0.2 ? 3 : 2,
  delay: `${(Math.random() * 3).toFixed(2)}s`,
}))

// The "sleep" easter egg (see src/lib/sleepEgg.js for how it's found): the
// page fades to night, stars come out, a moon draws itself in and the z's
// drift up. Closes on Esc, the close button, or a tap outside the text.
export default function SleepEgg() {
  const dialogRef = useRef(null)
  const [fact, setFact] = useState(null)

  useEffect(() => {
    const onOpen = (e) => {
      const dialog = dialogRef.current
      if (!dialog || dialog.open) return
      setFact(FACTS[Math.floor(Math.random() * FACTS.length)])
      dialog.showModal()
      notifySleepEgg(e.detail?.how)
    }
    window.addEventListener('keydown', onSleepEggKey)
    window.addEventListener(SLEEP_EGG_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onSleepEggKey)
      window.removeEventListener(SLEEP_EGG_EVENT, onOpen)
    }
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      className="sleepEgg"
      aria-labelledby="sleepEgg-title"
      onClose={() => setFact(null)}
      onClick={(e) => !e.target.closest('.sleepEgg__message, .sleepEgg__close') && close()}
    >
      {fact && (
        <>
          <div className="sleepEgg__sky" aria-hidden="true">
            {STARS.map((star, i) => (
              <span
                key={i}
                className="sleepEgg__star"
                style={{ left: star.left, top: star.top, width: star.size, height: star.size, animationDelay: star.delay }}
              />
            ))}
          </div>

          <button type="button" className="sleepEgg__close" aria-label="Close" onClick={close}>
            <X size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>

          <div className="sleepEgg__message">
            <div className="sleepEgg__moon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="96" height="96">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" pathLength="1" />
              </svg>
              <span className="sleepEgg__z">z</span>
              <span className="sleepEgg__z">z</span>
              <span className="sleepEgg__z">Z</span>
            </div>
            <p className="eyebrow-sm color-sunset sleepEgg__line">You found it</p>
            <h2 id="sleepEgg-title" className="h2 sleepEgg__line">
              Shh. Good sleep grows on trees.
            </h2>
            <p className="color-gray8 sleepEgg__line">{fact}</p>
            <button type="button" className="button text-14 sleepEgg__line sleepEgg__done" onClick={close}>
              Sweet dreams
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
