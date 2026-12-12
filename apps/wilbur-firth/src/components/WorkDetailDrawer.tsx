import { useEffect } from 'react';
import { Building2, Compass, ExternalLink, MapPin, X, ZoomIn } from 'lucide-react';
import {
  formatBaths,
  getGoogleMapsUrl,
  getKindLabel,
  getStreetViewUrl,
  hasCountyPhoto,
  type FirthWork,
  type WorkImage,
} from '../types';

interface WorkDetailDrawerProps {
  work: FirthWork | null;
  onClose: () => void;
  onOpenLightbox: (images: WorkImage[], index: number, title: string) => void;
}

const MAPS_EMBED_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;

export function WorkDetailDrawer({
  work,
  onClose,
  onOpenLightbox,
}: WorkDetailDrawerProps) {
  useEffect(() => {
    if (!work) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [work, onClose]);

  if (!work) return null;

  const streetViewUrl = getStreetViewUrl(work);
  const mapsUrl = getGoogleMapsUrl(work);
  const drawings = work.images.filter((i) => i.category === 'drawing');
  const otherImages = work.images.filter((i) => i.category !== 'drawing');
  const orderedImages = [...drawings, ...otherImages];

  const facts: Array<[string, string]> = [
    ['Date', work.dateLabel],
    ['Style', work.style],
    ['Neighborhood', work.neighborhood],
    ['Address', work.address],
  ];
  if (work.builder) facts.push(['Builder', work.builder]);
  if (work.client) facts.push(['Client / Owner', work.client]);
  if (work.planNumber) facts.push(['Plan No.', work.planNumber]);
  if (work.copyrightId) facts.push(['Copyright ID', work.copyrightId]);
  if (work.cost) facts.push(['Reported Cost', work.cost]);

  const auditor = work.auditor;
  const auditorFacts: Array<[string, string]> = [];
  if (auditor) {
    auditorFacts.push(['Parcel ID', auditor.parcelId]);
    if (auditor.yearBuilt) auditorFacts.push(['Auditor Year Built', String(auditor.yearBuilt)]);
    if (auditor.finishedSqFt) {
      auditorFacts.push(['Finished Area', `${auditor.finishedSqFt.toLocaleString()} sq ft`]);
    }
    if (auditor.stories) auditorFacts.push(['Stories', auditor.stories]);
    if (auditor.exteriorWall) auditorFacts.push(['Exterior Wall', auditor.exteriorWall]);
    if (auditor.totalRooms) auditorFacts.push(['Total Rooms', String(auditor.totalRooms)]);
    if (auditor.bedrooms != null) auditorFacts.push(['Bedrooms', String(auditor.bedrooms)]);
    const baths = formatBaths(auditor.fullBaths, auditor.halfBaths);
    if (baths) auditorFacts.push(['Bathrooms', baths]);
    if (auditor.fireplaces != null && auditor.fireplaces > 0) {
      auditorFacts.push(['Fireplaces', String(auditor.fireplaces)]);
    }
    if (auditor.basement) auditorFacts.push(['Basement', auditor.basement]);
    if (auditor.garageCars != null && auditor.garageCars > 0) {
      auditorFacts.push(['Basement Garage', `${auditor.garageCars}-car`]);
    }
  }

  return (
    <div
      className="wf-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      onClick={onClose}
    >
      <aside className="wf-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="wf-drawer-head">
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className={`wf-badge wf-badge-${work.kind}`}>{getKindLabel(work.kind)}</span>
              {work.hasDrawing && (
                <span className="wf-badge wf-badge-drawing">Surviving Drawings</span>
              )}
              {hasCountyPhoto(work) && (
                <span className="wf-badge wf-badge-commission">County Auditor Photo</span>
              )}
            </div>
            <h2
              style={{
                fontFamily: 'var(--tcw-font-heading, var(--font-heading))',
                fontSize: 22,
                fontWeight: 700,
                lineHeight: 1.2,
                margin: 0,
                color: 'var(--ink-strong)',
              }}
            >
              {work.title}
            </h2>
            <div className="wf-card-address" style={{ marginTop: 4 }}>
              <MapPin size={13} />
              <span>{work.address}</span>
            </div>
          </div>
          <button type="button" className="wf-btn" onClick={onClose} aria-label="Close detail">
            <X size={16} />
          </button>
        </div>

        {(streetViewUrl || mapsUrl || auditor) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {streetViewUrl && (
              <a
                className="wf-btn wf-btn-primary"
                href={streetViewUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Compass size={14} /> Open Google Street View
              </a>
            )}
            {mapsUrl && (
              <a className="wf-btn" href={mapsUrl} target="_blank" rel="noreferrer">
                <ExternalLink size={14} /> Google Maps Pin
              </a>
            )}
            {auditor && (
              <a
                className="wf-btn"
                href={auditor.auditorUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Building2 size={14} /> Auditor Card ({auditor.parcelId})
              </a>
            )}
          </div>
        )}

        {MAPS_EMBED_KEY && work.lat != null && work.lng != null && (
          <div
            style={{
              border: '1px solid var(--border)',
              borderRadius: 8,
              overflow: 'hidden',
              height: 220,
            }}
          >
            <iframe
              title={`Street View of ${work.title}`}
              width="100%"
              height="220"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(
                MAPS_EMBED_KEY
              )}&location=${work.lat},${work.lng}`}
            />
          </div>
        )}

        {drawings.length > 0 && (
          <section>
            <div className="wf-eyebrow" style={{ marginBottom: 8 }}>
              Architectural Drawings & Floor Plans ({drawings.length})
            </div>
            <div className="wf-photo-strip">
              {drawings.map((img, i) => (
                <div
                  key={img.src}
                  className="wf-photo-tile"
                  onClick={() => onOpenLightbox(orderedImages, i, work.title)}
                >
                  <img src={img.src} alt={img.alt} loading="lazy" />
                  <span>
                    <ZoomIn size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {img.caption || 'Architectural Plate'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="wf-facts-grid">
          {facts.map(([label, value]) => (
            <div key={label}>
              <div className="wf-fact-label">{label}</div>
              <div className="wf-fact-value">{value}</div>
            </div>
          ))}
        </div>

        {auditor && auditorFacts.length > 0 && (
          <section>
            <div className="wf-auditor-head">
              <div className="wf-eyebrow" style={{ marginBottom: 0 }}>
                Hamilton County Auditor Property Record
              </div>
              <a
                className="wf-auditor-link"
                href={auditor.auditorUrl}
                target="_blank"
                rel="noreferrer"
              >
                Official Parcel Record <ExternalLink size={11} />
              </a>
            </div>
            <div className="wf-facts-grid">
              {auditorFacts.map(([label, value]) => (
                <div key={label}>
                  <div className="wf-fact-label">{label}</div>
                  <div className="wf-fact-value">{value}</div>
                </div>
              ))}
            </div>
            {auditor.earlyDeedNote && (
              <p className="wf-auditor-note">{auditor.earlyDeedNote}</p>
            )}
          </section>
        )}

        <section>
          <div className="wf-eyebrow" style={{ marginBottom: 6 }}>
            Archival Notes & Evidence
          </div>
          {work.notes.map((note, idx) => (
            <p key={idx} style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--ink)' }}>
              {note}
            </p>
          ))}
        </section>

        {otherImages.length > 0 && (
          <section>
            <div className="wf-eyebrow" style={{ marginBottom: 8 }}>
              County Photos & Archival Documents ({otherImages.length})
            </div>
            <div className="wf-photo-strip">
              {otherImages.map((img, i) => (
                <div
                  key={img.src}
                  className="wf-photo-tile"
                  onClick={() => onOpenLightbox(orderedImages, drawings.length + i, work.title)}
                >
                  <img src={img.src} alt={img.alt} loading="lazy" />
                  <span>{img.caption || img.category}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}
