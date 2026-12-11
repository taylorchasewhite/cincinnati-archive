import { useMemo, useState } from 'react';
import { Compass, Eye, Layers, MapPin, ZoomIn } from 'lucide-react';
import { getKindLabel, getStreetViewUrl, type FirthWork, type WorkImage } from '../types';

interface DrawingsGalleryProps {
  works: FirthWork[];
  onSelectWork: (work: FirthWork) => void;
  onOpenLightbox: (images: WorkImage[], index: number, title: string) => void;
}

export function DrawingsGallery({
  works,
  onSelectWork,
  onOpenLightbox,
}: DrawingsGalleryProps) {
  const [includeCopyright, setIncludeCopyright] = useState(false);
  const [cardMode, setCardMode] = useState<Record<string, 'drawing' | 'county'>>({});

  const featured = useMemo(() => {
    return works.filter((w) =>
      includeCopyright ? w.hasDrawing || w.kind === 'record' : w.hasDrawing
    );
  }, [works, includeCopyright]);

  return (
    <div>
      <div className="wf-toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className={`wf-chip ${!includeCopyright ? 'active' : ''}`}
            onClick={() => setIncludeCopyright(false)}
          >
            Surviving Drawings Only ({works.filter((w) => w.hasDrawing).length})
          </button>
          <button
            type="button"
            className={`wf-chip ${includeCopyright ? 'active' : ''}`}
            onClick={() => setIncludeCopyright(true)}
          >
            Include Copyright Filings ({works.filter((w) => w.hasDrawing || w.kind === 'record').length})
          </button>
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Click any plate to inspect full-resolution scans
        </span>
      </div>

      <div className="wf-drawings-grid">
        {featured.map((work) => {
          const drawings = work.images.filter((i) => i.category === 'drawing');
          const county = work.images.filter((i) => i.category === 'county');
          const primaryDrawing = drawings[0] ?? work.images[0];
          const primaryCounty = county[0];
          const activeMode = cardMode[work.id] ?? 'drawing';
          const shownImg =
            activeMode === 'county' && primaryCounty ? primaryCounty : primaryDrawing;
          const orderedImages = [
            ...drawings,
            ...work.images.filter((i) => i.category !== 'drawing'),
          ];
          const shownIdx = shownImg
            ? Math.max(0, orderedImages.findIndex((x) => x.src === shownImg.src))
            : 0;
          const streetViewUrl = getStreetViewUrl(work);

          return (
            <article key={work.id} className="wf-drawing-card">
              <div
                className="wf-drawing-stage"
                onClick={() =>
                  orderedImages.length > 0 &&
                  onOpenLightbox(orderedImages, shownIdx, work.title)
                }
              >
                {shownImg ? (
                  <img src={shownImg.src} alt={shownImg.alt} loading="lazy" />
                ) : (
                  <div className="wf-catalog-placeholder">No scan attached yet</div>
                )}

                <div className="wf-stage-controls" onClick={(e) => e.stopPropagation()}>
                  {primaryDrawing && primaryCounty && (
                    <button
                      type="button"
                      className="wf-stage-btn"
                      onClick={() =>
                        setCardMode((prev) => ({
                          ...prev,
                          [work.id]: activeMode === 'drawing' ? 'county' : 'drawing',
                        }))
                      }
                    >
                      <Layers size={12} />
                      {activeMode === 'drawing' ? 'Compare Photo' : 'Show Drawing'}
                    </button>
                  )}
                  {orderedImages.length > 0 && (
                    <button
                      type="button"
                      className="wf-stage-btn"
                      onClick={() => onOpenLightbox(orderedImages, shownIdx, work.title)}
                    >
                      <ZoomIn size={12} /> {orderedImages.length}
                    </button>
                  )}
                </div>
              </div>

              <div className="wf-card-body">
                <div className="wf-card-meta-row">
                  <span className={`wf-badge wf-badge-${work.kind}`}>
                    {getKindLabel(work.kind)}
                  </span>
                  <span className="wf-card-year">{work.dateLabel}</span>
                </div>

                <h3 className="wf-card-title">{work.title}</h3>

                <div className="wf-card-address">
                  <MapPin size={13} />
                  <span>
                    {work.neighborhood} · {work.style}
                  </span>
                </div>

                <p className="wf-card-summary">{work.summary}</p>

                <div className="wf-card-actions">
                  <button
                    type="button"
                    className="wf-btn wf-btn-primary"
                    onClick={() => onSelectWork(work)}
                  >
                    <Eye size={13} /> Inspect Dossier
                  </button>
                  {streetViewUrl && (
                    <a
                      className="wf-btn"
                      href={streetViewUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Compass size={13} /> Street View
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
