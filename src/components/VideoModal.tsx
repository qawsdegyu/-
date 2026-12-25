import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { VideoSummaryItem } from '../data/siteData';

interface VideoModalProps {
  video: VideoSummaryItem | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span
              style={{
                fontSize: '0.78rem',
                color: '#F3B73F',
                fontWeight: 700,
                display: 'block',
              }}
            >
              {video.lessonTag}
            </span>
            <h3 className="font-display" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {video.title}
            </h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost-light"
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
            >
              <span>فتح في يوتيوب</span>
              <ExternalLink size={14} />
            </a>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="إغلاق الفيديو"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <iframe
          className="modal-video-frame"
          src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
