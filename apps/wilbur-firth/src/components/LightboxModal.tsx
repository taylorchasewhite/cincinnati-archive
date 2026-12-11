import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { WorkImage } from '../types';

interface LightboxModalProps {
  images: WorkImage[];
  index: number;
  title: string;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}

export function LightboxModal({
  images,
  index,
  title,
  onChangeIndex,
  onClose,
}: LightboxModalProps) {
  const current = images[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((index - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((index + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, index, onChangeIndex, onClose]);

  if (!current) return null;

  return (
    <div
      className="wf-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image viewer`}
      onClick={onClose}
    >
      <div className="wf-lightbox-bar" onClick={(e) => e.stopPropagation()}>
        <a
          className="wf-stage-btn"
          href={current.src}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={14} /> Open Full Scan
        </a>
        <button type="button" className="wf-stage-btn" onClick={onClose} aria-label="Close">
          <X size={15} /> Close
        </button>
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="wf-lightbox-nav prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index - 1 + images.length) % images.length);
            }}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="wf-lightbox-nav next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index + 1) % images.length);
            }}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <img
        className="wf-lightbox-img"
        src={current.src}
        alt={current.alt || title}
        onClick={(e) => e.stopPropagation()}
      />

      <div className="wf-lightbox-caption" onClick={(e) => e.stopPropagation()}>
        <strong>{title}</strong>
        {images.length > 1 ? ` · Plate ${index + 1} of ${images.length}` : ''}
        {current.caption ? ` — ${current.caption}` : ''}
      </div>
    </div>
  );
}
