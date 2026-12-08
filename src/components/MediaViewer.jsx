import { ArrowUpRight, Award, BookOpen, ChevronLeft, ChevronRight, Users, X } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { boothOf } from '../data/media.js'
import { youtubeEmbedUrl } from '../data/videos.js'
import useYouTubeEnded from '../hooks/useYouTubeEnded.js'

// Stand-ins until an award's photos arrive: the award, then our people.
const PLACEHOLDER_PHOTOS = [
  { placeholder: Award, alt: 'Photo of the award' },
  { placeholder: Users, alt: 'Photo of our team at the ceremony' },
]

// Swipe: a mostly-sideways drag of 40px or more steps a photo. Works for
// touch, pen and mouse drags alike. Drags that start on a control are left
// alone. didSwipe() tells a click that follows a swipe apart from a tap.
function useSwipe(step, enabled) {
  const start = useRef(null)
  const swiped = useRef(false)
  const handlers = enabled
    ? {
        onPointerDown: (e) => {
          swiped.current = false
          if (e.target.closest('[data-no-swipe]')) return
          start.current = { x: e.clientX, y: e.clientY }
        },
        onPointerUp: (e) => {
          const from = start.current
          start.current = null
          if (!from) return
          const dx = e.clientX - from.x
          const dy = e.clientY - from.y
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
            swiped.current = true
            step(dx < 0 ? 1 : -1)
          }
        },
        onPointerCancel: () => {
          start.current = null
        },
      }
    : {}
  return [handlers, () => swiped.current]
}

// Prev / count / next pill, shared by the award card and the full-size view.
function PhotoControls({ index, count, step, className }) {
  return (
    <div className={className} data-no-swipe>
      <button type="button" className="mediaIconButton" aria-label="Previous photo" onClick={() => step(-1)}>
        <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <span className="text-14" aria-live="polite">
        {index + 1} / {count}
      </span>
      <button type="button" className="mediaIconButton" aria-label="Next photo" onClick={() => step(1)}>
        <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  )
}

// Full-size view of an award photo, opened on top of the award card by
// clicking the photo. Shares the card's place in the photos, so closing it
// leaves the card on the photo last seen. Esc closes just this one.
function PhotoLightbox({ photos, index, dir, step, onClose }) {
  const dialogRef = useRef(null)
  const photo = photos[index]
  const [swipeHandlers, didSwipe] = useSwipe(step, photos.length > 1)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="modal photoLightbox p-0"
      aria-label={photo.alt || 'Photo'}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => {
        // Tapping the dark area around the photo closes; tapping the photo
        // itself (or ending a swipe) doesn't.
        if (didSwipe()) return
        if (e.target === e.currentTarget || e.target.classList.contains('photoLightbox__stage')) {
          dialogRef.current.close()
        }
      }}
      onKeyDown={(e) => {
        if (photos.length < 2) return
        if (e.key === 'ArrowLeft') step(-1)
        if (e.key === 'ArrowRight') step(1)
      }}
    >
      <button
        onClick={() => dialogRef.current.close()}
        className="mediaViewer__close cursor-pointer"
        aria-label="Close full-size photo"
      >
        <X size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <div className="photoLightbox__stage" {...swipeHandlers}>
        <img key={index} src={photo.src} alt={photo.alt ?? ''} data-dir={dir} draggable="false" />
      </div>
      {photos.length > 1 && (
        <PhotoControls index={index} count={photos.length} step={step} className="photoLightbox__controls" />
      )}
    </dialog>
  )
}

// Award card: photos on one side (award, then our people), the details on
// the other, laid out like the case-study cards on the project pages.
function AwardCard({ item, meta, close }) {
  const photos = item.photos?.length ? item.photos : PLACEHOLDER_PHOTOS
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState('next')
  const photo = photos[index]
  const go = (next) => {
    setDir(next < index ? 'prev' : 'next')
    setIndex(next)
  }
  const step = (by) => {
    setDir(by < 0 ? 'prev' : 'next')
    setIndex((i) => (i + by + photos.length) % photos.length)
  }

  const [swipeHandlers, didSwipe] = useSwipe(step, photos.length > 1)
  const [zoomed, setZoomed] = useState(false)

  // The thumbnail strip scrolls sideways on its own; keep the current
  // photo's thumbnail in view as the photos step.
  const thumbsRef = useRef(null)
  useEffect(() => {
    const strip = thumbsRef.current
    const thumb = strip?.children[index]
    if (!thumb) return
    const left = thumb.offsetLeft - strip.offsetLeft
    if (left < strip.scrollLeft) strip.scrollTo({ left, behavior: 'smooth' })
    else if (left + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth)
      strip.scrollTo({ left: left + thumb.offsetWidth - strip.clientWidth, behavior: 'smooth' })
  }, [index])
  const canZoom = !photo.placeholder

  return (
    <>
      <article
        className="awardCard"
        onKeyDown={(e) => {
          if (photos.length < 2 || zoomed) return
          if (e.key === 'ArrowLeft') step(-1)
          if (e.key === 'ArrowRight') step(1)
        }}
      >
        <button onClick={close} className="mediaViewer__close cursor-pointer" aria-label="Close">
          <X size={22} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="awardCard__media">
          <div className="awardCard__photo" {...swipeHandlers}>
            <div key={index} className="awardCard__slide" data-dir={dir}>
              {photo.placeholder ? (
                <span className="mediaThumb__placeholder" role="img" aria-label={photo.alt}>
                  <photo.placeholder size={40} strokeWidth={1.25} aria-hidden="true" />
                </span>
              ) : (
                <button
                  type="button"
                  className="awardCard__zoom"
                  aria-label={`View full size: ${photo.alt || 'photo'}`}
                  onClick={() => !didSwipe() && setZoomed(true)}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt ?? ''}
                    draggable="false"
                    className={photo.logo ? 'mediaThumb--logo' : undefined}
                  />
                </button>
              )}
            </div>
            {photos.length > 1 && (
              <PhotoControls index={index} count={photos.length} step={step} className="awardCard__controls" />
            )}
          </div>
          {photos.length > 1 && (
            <ol ref={thumbsRef} className="awardCard__thumbs" aria-label="Photos">
              {photos.map((p, i) => (
                <li key={p.src ?? i}>
                  <button
                    type="button"
                    aria-label={`Photo ${i + 1}: ${p.alt}`}
                    aria-current={i === index ? 'true' : undefined}
                    onClick={() => go(i)}
                  >
                    {p.placeholder ? (
                      <span className="mediaThumb__placeholder" aria-hidden="true">
                        <p.placeholder size={18} strokeWidth={1.25} />
                      </span>
                    ) : (
                      <img src={p.src} alt="" className={p.logo ? 'mediaThumb--logo' : undefined} />
                    )}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="awardCard__body">
          {item.achievement && (
            <p className="eyebrow-sm awardEntry__achievement mb-3">
              <Award size={13} strokeWidth={1.75} aria-hidden="true" />
              {item.achievement}
            </p>
          )}
          <h2 className="h3 mb-3">{item.title}</h2>
          {meta && <p className="text-14 color-gray7">{meta}</p>}
          {item.description
            ? item.description.map((para) => (
                <p key={para} className="color-gray8 mt-4">
                  {para}
                </p>
              ))
            : item.summary && <p className="color-gray8 mt-4">{item.summary}</p>}
          {item.tagline && <p className="color-sunset mt-4">{item.tagline}</p>}
        </div>
      </article>
      {zoomed && canZoom && (
        <PhotoLightbox photos={photos} index={index} dir={dir} step={step} onClose={() => setZoomed(false)} />
      )}
    </>
  )
}

// Brochure PDFs are big (18 MB or so). Fetch the file ourselves so the
// loading screen can show real progress, then hand the finished file to the
// browser's PDF viewer. If the fetch fails, the iframe loads the file itself.
function BrochureViewer({ item, close }) {
  const [state, setState] = useState({ url: null, progress: null, failed: false })

  useEffect(() => {
    const abort = new AbortController()
    let blobUrl = null
    ;(async () => {
      try {
        const res = await fetch(item.file, { signal: abort.signal })
        if (!res.ok) throw new Error(res.status)
        const total = Number(res.headers.get('Content-Length')) || 0
        const reader = res.body.getReader()
        const chunks = []
        let loaded = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          chunks.push(value)
          loaded += value.length
          if (total) setState((s) => ({ ...s, progress: Math.min(loaded / total, 1) }))
        }
        blobUrl = URL.createObjectURL(new Blob(chunks, { type: 'application/pdf' }))
        setState({ url: blobUrl, progress: 1, failed: false })
      } catch (err) {
        if (err.name !== 'AbortError') setState({ url: item.file, progress: null, failed: true })
      }
    })()
    return () => {
      abort.abort()
      if (blobUrl) URL.revokeObjectURL(blobUrl)
    }
  }, [item.file])

  const [shown, setShown] = useState(false)
  const loading = !shown
  const percent = state.progress == null ? null : Math.round(state.progress * 100)

  return (
    <figure className="mediaViewer__figure">
      <button onClick={close} className="mediaViewer__close cursor-pointer" aria-label="Close">
        <X size={22} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <div className="brochureViewer" aria-busy={loading}>
        {state.url && (
          <iframe src={state.url} title={item.title} onLoad={() => setShown(true)} data-shown={shown || undefined} />
        )}
        {loading && (
          <div className="brochureViewer__loading" role="status">
            {item.image && <img src={item.image} alt="" className="brochureViewer__cover" />}
            <BookOpen className="color-sunset" size={28} strokeWidth={1.25} aria-hidden="true" />
            <p className="eyebrow-sm">{state.url ? 'Opening brochure' : 'Loading brochure'}</p>
            <div className="brochureViewer__bar" data-indeterminate={percent == null || undefined}>
              <span style={percent == null ? undefined : { width: `${percent}%` }} />
            </div>
            <p className="text-14 color-gray7">{percent == null ? 'Just a moment' : `${percent}%`}</p>
          </div>
        )}
      </div>
      <figcaption className="mediaViewer__caption brochureViewer__caption">
        <div>
          <p className="h4">{item.title}</p>
          {item.summary && <p className="text-14 color-gray7 mt-1">{item.summary}</p>}
        </div>
        <a href={item.file} target="_blank" rel="noreferrer" className="brochureViewer__open text-14">
          Open in new tab
          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  )
}

// Full-screen <dialog> for the Gallery: plays an entry's video, shows its
// image (press clippings) full size, or opens an award's card. Exposes
// open(item).
export default function MediaViewer({ ref, formatDate }) {
  const dialogRef = useRef(null)
  const videoRef = useRef(null)
  const iframeRef = useRef(null)
  const [item, setItem] = useState(null)

  const close = () => dialogRef.current?.close()

  // Close when a YouTube video ends, before YouTube's end-screen grid shows.
  useYouTubeEnded(iframeRef, close, Boolean(item?.youtube))

  useImperativeHandle(ref, () => ({
    open(next) {
      setItem(next)
      dialogRef.current.showModal()
    },
    close,
  }))

  const meta =
    item &&
    [formatDate(item), item.source, item.location, boothOf(item)].filter(Boolean).join(' · ')
  // Awards, and anything else with photos (exhibitions), open in the photo card.
  const isAward = item?.category === 'awards' || Boolean(item?.photos?.length)

  return (
    <dialog
      ref={dialogRef}
      className={`modal mediaViewer p-0${isAward ? ' mediaViewer--card' : ''}${item?.file ? ' mediaViewer--brochure' : ''}`}
      aria-label={item?.title}
      onClick={(e) => e.target === dialogRef.current && close()}
      onClose={(e) => {
        // The award card's full-size photo is a dialog inside this one.
        if (e.target !== e.currentTarget) return
        videoRef.current?.pause()
        setItem(null)
      }}
    >
      {item && isAward && <AwardCard key={item.id} item={item} meta={meta} close={close} />}
      {item?.file && <BrochureViewer key={item.id} item={item} close={close} />}
      {item && !isAward && !item.file && (
        <figure className="mediaViewer__figure">
          <button onClick={close} className="mediaViewer__close cursor-pointer" aria-label="Close">
            <X size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {item.youtube ? (
            <div className="mediaViewer__media mediaViewer__media--youtube">
              <iframe
                ref={iframeRef}
                key={item.id}
                src={youtubeEmbedUrl(item.youtube)}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : item.video ? (
            <video
              ref={videoRef}
              key={item.id}
              src={item.video.src}
              poster={item.video.poster}
              controls
              autoPlay
              playsInline
              className="mediaViewer__media"
              onEnded={close}
            />
          ) : (
            <img src={item.image} alt={item.title} className="mediaViewer__media" />
          )}
          <figcaption className="mediaViewer__caption">
            <p className="h4">{item.title}</p>
            {meta && <p className="text-14 color-gray7 mt-1">{meta}</p>}
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}
