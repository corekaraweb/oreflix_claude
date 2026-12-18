import { useEffect } from 'react'
import { formatPublishedDate, formatViewCount } from '../api/youtube'
import { linkify } from '../utils/linkify'

// iOS Safari can be left zoomed out after the modal closes (e.g. after the
// player's fullscreen or anything that briefly widened the page), which shows
// an empty band on the right of the page. Briefly pinning maximum-scale makes
// Safari snap back to scale 1; the original viewport content is then restored
// so pinch-zoom keeps working.
function resetViewportZoom() {
  const meta = document.querySelector('meta[name="viewport"]')
  if (!meta) return
  const original = meta.getAttribute('content')
  meta.setAttribute('content', `${original}, maximum-scale=1.0`)
  requestAnimationFrame(() => meta.setAttribute('content', original))
}

export default function VideoModal({ video, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  // Separate effect with no deps: onClose is a new function on every App
  // render, so the effect above re-runs while the modal is still open. The zoom
  // reset must only happen once, when the modal actually closes.
  useEffect(() => resetViewportZoom, [])

  if (!video) return null

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__box" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <button type="button" className="modal__close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <div className="modal__player">
          <iframe
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <div className="modal__info">
          <h2>{video.title}</h2>
          <div className="modal__meta">
            {video.channelTitle && <span>{video.channelTitle}</span>}
            {video.viewCount != null && <span>{formatViewCount(video.viewCount)}</span>}
            {video.publishedAt && <span>{formatPublishedDate(video.publishedAt)}</span>}
          </div>
          {video.description && (
            <p className="modal__description">{linkify(video.description)}</p>
          )}
        </div>
      </div>
    </div>
  )
}
