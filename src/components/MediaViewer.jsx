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

const MAX_ZOOM = 5
const DOUBLE_TAP_ZOOM = 2.5

// Zoom for the full-size photo: pinch with two fingers, the mouse wheel (or a
// trackpad pinch), or double-tap / double-click, always on the point under the
// fingers or cursor. Once zoomed, one finger or the mouse drags the photo
// around. The zoom rides on the CSS `scale` and `translate` properties, so it
// doesn't fight the slide-in animation on `transform`.
function useZoom(imgRef, stageRef) {
  const [view, setViewState] = useState({ scale: 1, x: 0, y: 0, smooth: false })
  // Gesture handlers read the latest view from here, between renders.
  const viewRef = useRef(view)
  const setView = (next) => {
    viewRef.current = next
    setViewState(next)
  }
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const moved = useRef(false)
  const lastTap = useRef(null)
  const lastPointerType = useRef('mouse')

  // Keeps the photo from being dragged off screen: it may move only as far as
  // it overflows the window.
  const clamp = (scale, x, y) => {
    const img = imgRef.current
    if (!img || scale <= 1) return { scale: 1, x: 0, y: 0 }
    const maxX = Math.max(0, (img.offsetWidth * scale - window.innerWidth) / 2)
    const maxY = Math.max(0, (img.offsetHeight * scale - window.innerHeight) / 2)
    return { scale, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) }
  }

  // Zoom to `scale` keeping the screen point (px, py) where it is.
  const zoomAt = (scale, px, py, smooth = false, from = viewRef.current) => {
    const img = imgRef.current
    if (!img) return
    const rect = img.getBoundingClientRect()
    // The photo's centre before any zoom (scale is about the centre, so the
    // centre only moves by the translate).
    const cx = rect.left + rect.width / 2 - from.x
    const cy = rect.top + rect.height / 2 - from.y
    const next = Math.min(MAX_ZOOM, Math.max(1, scale))
    const ratio = next / from.scale
    const x = px - cx - ratio * (px - cx - from.x)
    const y = py - cy - ratio * (py - cy - from.y)
    setView({ ...clamp(next, x, y), smooth })
  }

  const reset = () => setView({ scale: 1, x: 0, y: 0, smooth: false })

  // The wheel has to be a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const onWheel = (e) => {
      e.preventDefault()
      // Trackpad pinches arrive as ctrl+wheel with small deltas; scale those up.
      const delta = e.ctrlKey ? e.deltaY * 10 : e.deltaY
      zoomAt(viewRef.current.scale * Math.exp(-delta * 0.002), e.clientX, e.clientY)
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  })

  const pinchOf = () => {
    const [a, b] = [...pointers.current.values()]
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  }

  const handlers = {
    onPointerDown: (e) => {
      lastPointerType.current = e.pointerType
      if (e.target.closest('[data-no-swipe]')) return
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.current.size === 1) moved.current = false
      if (pointers.current.size === 2) {
        gesture.current = { type: 'pinch', start: pinchOf(), view: viewRef.current }
        moved.current = true
      } else if (pointers.current.size === 1 && viewRef.current.scale > 1) {
        // No pointer capture: it would retarget the click to the stage,
        // which closes the view.
        gesture.current = { type: 'pan', x: e.clientX, y: e.clientY, view: viewRef.current }
      }
    },
    onPointerMove: (e) => {
      if (!pointers.current.has(e.pointerId)) return
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const g = gesture.current
      if (g?.type === 'pinch' && pointers.current.size === 2) {
        const now = pinchOf()
        // Zoom about where the fingers started, then follow them as they move.
        const scale = Math.min(MAX_ZOOM, Math.max(1, (g.view.scale * now.dist) / g.start.dist))
        const ratio = scale / g.view.scale
        const img = imgRef.current
        const rect = img.getBoundingClientRect()
        const cx = rect.left + rect.width / 2 - viewRef.current.x
        const cy = rect.top + rect.height / 2 - viewRef.current.y
        const x = now.x - cx - ratio * (g.start.x - cx - g.view.x)
        const y = now.y - cy - ratio * (g.start.y - cy - g.view.y)
        setView({ ...clamp(scale, x, y), smooth: false })
      } else if (g?.type === 'pan') {
        const dx = e.clientX - g.x
        const dy = e.clientY - g.y
        if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true
        setView({ ...clamp(g.view.scale, g.view.x + dx, g.view.y + dy), smooth: false })
      }
    },
    onPointerUp: (e) => {
      if (!pointers.current.has(e.pointerId)) return
      pointers.current.delete(e.pointerId)
      if (pointers.current.size === 1 && viewRef.current.scale > 1) {
        // One finger lifted mid-pinch: carry on panning with the other.
        const [p] = [...pointers.current.values()]
        gesture.current = { type: 'pan', x: p.x, y: p.y, view: viewRef.current }
        return
      }
      if (pointers.current.size > 0) return
      gesture.current = null
      // Double-tap (touch and pen; the mouse has dblclick) toggles the zoom.
      if (e.pointerType !== 'mouse' && !moved.current && e.target === imgRef.current) {
        const now = Date.now()
        const prev = lastTap.current
        if (prev && now - prev.t < 300 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 30) {
          lastTap.current = null
          if (viewRef.current.scale > 1) setView({ scale: 1, x: 0, y: 0, smooth: true })
          else zoomAt(DOUBLE_TAP_ZOOM, e.clientX, e.clientY, true)
          moved.current = true
          return
        }
        lastTap.current = { t: now, x: e.clientX, y: e.clientY }
      }
    },
    onPointerCancel: (e) => {
      pointers.current.delete(e.pointerId)
      if (pointers.current.size === 0) gesture.current = null
    },
    onDoubleClick: (e) => {
      // Browsers also fire dblclick after a double-tap, which the pointer
      // handlers have already dealt with.
      if (lastPointerType.current !== 'mouse' || e.target !== imgRef.current) return
      if (viewRef.current.scale > 1) setView({ scale: 1, x: 0, y: 0, smooth: true })
      else zoomAt(DOUBLE_TAP_ZOOM, e.clientX, e.clientY, true)
    },
  }

  const style = {
    scale: String(view.scale),
    translate: `${view.x}px ${view.y}px`,
    transition: view.smooth ? 'scale 0.3s ease, translate 0.3s ease' : 'none',
  }

  // zoomed: the photo is zoomed in. busy(): a pinch, pan or double-tap just
  // happened, so the click that follows shouldn't close the view.
  return {
    zoomed: view.scale > 1,
    handlers,
    style,
    reset,
    busy: () => moved.current || pointers.current.size > 0,
    pointerCount: () => pointers.current.size,
  }
}

// Full-size view of an award photo, opened on top of the award card by
// clicking the photo. Shares the card's place in the photos, so closing it
// leaves the card on the photo last seen. Esc closes just this one.
function PhotoLightbox({ photos, index, dir, step, onClose }) {
  const dialogRef = useRef(null)
  const stageRef = useRef(null)
  const imgRef = useRef(null)
  const photo = photos[index]
  const zoom = useZoom(imgRef, stageRef)
  // Swiping to the next photo only works at normal size; zoomed, a drag pans.
  const [swipeHandlers, didSwipe] = useSwipe(step, photos.length > 1 && !zoom.zoomed)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  // A new photo starts unzoomed.
  const { reset } = zoom
  useEffect(() => {
    reset()
  }, [index]) // eslint-disable-line react-hooks/exhaustive-deps

  // Both the swipe and the zoom listen to the same pointer events. A second
  // finger means a pinch, never a swipe.
  const stageHandlers = { ...zoom.handlers }
  if (swipeHandlers.onPointerDown) {
    stageHandlers.onPointerDown = (e) => {
      const pinching = zoom.pointerCount() > 0
      zoom.handlers.onPointerDown(e)
      if (pinching) swipeHandlers.onPointerCancel(e)
      else swipeHandlers.onPointerDown(e)
    }
    stageHandlers.onPointerUp = (e) => {
      const pinched = zoom.busy() && zoom.pointerCount() !== 1
      zoom.handlers.onPointerUp(e)
      if (pinched) swipeHandlers.onPointerCancel(e)
      else swipeHandlers.onPointerUp(e)
    }
    stageHandlers.onPointerCancel = (e) => {
      zoom.handlers.onPointerCancel(e)
      swipeHandlers.onPointerCancel(e)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal photoLightbox p-0"
      aria-label={photo.alt || 'Photo'}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => {
        // Tapping the dark area around the photo closes; tapping the photo
        // itself (or ending a swipe) doesn't.
        if (didSwipe() || zoom.busy()) return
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
      <div
        ref={stageRef}
        className="photoLightbox__stage"
        data-zoomed={zoom.zoomed || undefined}
        {...stageHandlers}
      >
        <img
          ref={imgRef}
          key={index}
          src={photo.src}
          alt={photo.alt ?? ''}
          data-dir={dir}
          draggable="false"
          style={zoom.style}
        />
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
