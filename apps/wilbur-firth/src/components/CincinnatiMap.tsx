import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Building2, Compass, Eye, MapPin, ZoomIn } from 'lucide-react';
import {
  formatBaths,
  getKindLabel,
  getStreetViewUrl,
  hasCountyPhoto,
  type FirthWork,
  type WorkImage,
  type WorkKind,
} from '../types';

interface CincinnatiMapProps {
  works: FirthWork[];
  onSelectWork: (work: FirthWork) => void;
  onOpenLightbox: (images: WorkImage[], index: number, title: string) => void;
}

type MapFilter = 'all' | 'drawings' | 'auditor';

const PIN_COLORS: Record<WorkKind, string> = {
  drawing: '#c58a2c',
  floorplan: '#008ee6',
  record: '#7c4dff',
  commission: '#004f82',
  holding: '#607d8b',
};

export function CincinnatiMap({
  works,
  onSelectWork,
  onOpenLightbox,
}: CincinnatiMapProps) {
  const mappedWorks = useMemo(
    () => works.filter((w) => w.lat != null && w.lng != null),
    [works]
  );

  const [filterMode, setFilterMode] = useState<MapFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(
    () =>
      mappedWorks.find((w) => w.hasDrawing && hasCountyPhoto(w))?.id ??
      mappedWorks.find((w) => w.hasDrawing)?.id ??
      mappedWorks[0]?.id ??
      ''
  );

  const visibleWorks = useMemo(() => {
    if (filterMode === 'drawings') return mappedWorks.filter((w) => w.hasDrawing);
    if (filterMode === 'auditor') return mappedWorks.filter(hasCountyPhoto);
    return mappedWorks;
  }, [mappedWorks, filterMode]);

  const selected =
    visibleWorks.find((w) => w.id === selectedId) ?? visibleWorks[0] ?? null;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [showAltPhoto, setShowAltPhoto] = useState(false);

  useEffect(() => {
    setShowAltPhoto(false);
    if (sidebarRef.current) {
      sidebarRef.current.scrollTop = 0;
    }
  }, [selected?.id]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [39.152, -84.442],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    visibleWorks.forEach((work) => {
      if (work.lat == null || work.lng == null) return;
      const isSelected = selected?.id === work.id;
      const color = PIN_COLORS[work.kind];
      const marker = L.circleMarker([work.lat, work.lng], {
        radius: isSelected ? 10 : work.hasDrawing ? 8 : 6.5,
        fillColor: color,
        color: isSelected ? '#111' : '#ffffff',
        weight: isSelected ? 2.5 : 2,
        fillOpacity: 0.92,
      });

      const sqFtTip = work.auditor?.finishedSqFt
        ? ` · ${work.auditor.finishedSqFt.toLocaleString()} sq ft`
        : '';
      marker.bindTooltip(
        `<strong>${work.title}</strong><br/>${work.dateLabel} · ${work.neighborhood}${sqFtTip}`,
        { direction: 'top', offset: [0, -8] }
      );
      marker.on('click', () => setSelectedId(work.id));
      marker.addTo(layer);
    });
  }, [visibleWorks, selected?.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const bounds: L.LatLngExpression[] = [];
    visibleWorks.forEach((w) => {
      if (w.lat != null && w.lng != null) bounds.push([w.lat, w.lng]);
    });
    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 14 });
    }
  }, [visibleWorks]);

  const streetViewUrl = selected ? getStreetViewUrl(selected) : null;
  const drawings = selected
    ? selected.images.filter((i) => i.category === 'drawing')
    : [];
  const otherImages = selected
    ? selected.images.filter((i) => i.category !== 'drawing')
    : [];
  const orderedImages = [...drawings, ...otherImages];
  const auditorPhotoCount = useMemo(
    () => mappedWorks.filter(hasCountyPhoto).length,
    [mappedWorks]
  );

  return (
    <div>
      <div className="wf-toolbar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`wf-chip ${filterMode === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            All Mapped Sites ({mappedWorks.length})
          </button>
          <button
            type="button"
            className={`wf-chip ${filterMode === 'auditor' ? 'active' : ''}`}
            onClick={() => setFilterMode('auditor')}
          >
            County Auditor Photos ({auditorPhotoCount})
          </button>
          <button
            type="button"
            className={`wf-chip ${filterMode === 'drawings' ? 'active' : ''}`}
            onClick={() => setFilterMode('drawings')}
          >
            Sites with Drawings ({mappedWorks.filter((w) => w.hasDrawing).length})
          </button>
        </div>
        <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Click any pin to inspect drawings, Auditor records, county photos &amp; Street View
        </span>
      </div>

      <div className="wf-map-layout">
        <div className="wf-map-box">
          <div ref={containerRef} className="wf-map-canvas" />
          <div className="wf-map-legend">
            <span className="wf-legend-item">
              <span className="wf-dot" style={{ background: PIN_COLORS.drawing }} /> Signed
              Drawing
            </span>
            <span className="wf-legend-item">
              <span className="wf-dot" style={{ background: PIN_COLORS.floorplan }} /> Floor
              Plans
            </span>
            <span className="wf-legend-item">
              <span className="wf-dot" style={{ background: PIN_COLORS.record }} /> Copyright
            </span>
            <span className="wf-legend-item">
              <span className="wf-dot" style={{ background: PIN_COLORS.commission }} />{' '}
              Commission
            </span>
          </div>
        </div>

        <aside ref={sidebarRef} className="wf-map-sidebar">
          {selected ? (
            <>
              {orderedImages[0] && (() => {
                const altImage = drawings.length > 0 && otherImages.length > 0 ? otherImages[0] : null;
                const activeImage = showAltPhoto && altImage ? altImage : orderedImages[0];
                const activeIndex = orderedImages.indexOf(activeImage);
                return (
                  <div
                    className="wf-drawing-stage wf-map-sidebar-photo"
                    onClick={() =>
                      onOpenLightbox(orderedImages, activeIndex >= 0 ? activeIndex : 0, selected.title)
                    }
                  >
                    <img
                      src={activeImage.src}
                      alt={activeImage.alt}
                      loading="eager"
                    />
                    <div className="wf-stage-controls">
                      {altImage && (
                        <button
                          type="button"
                          className="wf-stage-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAltPhoto((v) => !v);
                          }}
                        >
                          {showAltPhoto ? 'Show Drawing' : 'Compare Photo'}
                        </button>
                      )}
                      <span className="wf-stage-btn">
                        <ZoomIn size={12} /> {orderedImages.length}{' '}
                        {orderedImages.length === 1 ? 'photo' : 'images'}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className={`wf-badge wf-badge-${selected.kind}`}>
                  {getKindLabel(selected.kind)}
                </span>
                <span className="wf-card-year">{selected.dateLabel}</span>
              </div>

              <h3 className="wf-card-title" style={{ fontSize: 20 }}>
                {selected.title}
              </h3>

              <div className="wf-card-address">
                <MapPin size={13} />
                <span>{selected.address}</span>
              </div>

              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)' }}>
                {selected.summary}
              </p>

              <div className="wf-facts-grid" style={{ padding: 10 }}>
                <div>
                  <div className="wf-fact-label">Style</div>
                  <div className="wf-fact-value">{selected.style}</div>
                </div>
                <div>
                  <div className="wf-fact-label">Neighborhood</div>
                  <div className="wf-fact-value">{selected.neighborhood}</div>
                </div>
                {selected.builder && (
                  <div>
                    <div className="wf-fact-label">Builder</div>
                    <div className="wf-fact-value">{selected.builder}</div>
                  </div>
                )}
                {selected.planNumber && (
                  <div>
                    <div className="wf-fact-label">Plan No.</div>
                    <div className="wf-fact-value">{selected.planNumber}</div>
                  </div>
                )}
                {selected.auditor?.finishedSqFt && (
                  <div>
                    <div className="wf-fact-label">Finished Area</div>
                    <div className="wf-fact-value">
                      {selected.auditor.finishedSqFt.toLocaleString()} sq ft
                    </div>
                  </div>
                )}
                {selected.auditor?.bedrooms != null && (
                  <div>
                    <div className="wf-fact-label">Beds / Baths</div>
                    <div className="wf-fact-value">
                      {selected.auditor.bedrooms} bd ·{' '}
                      {formatBaths(
                        selected.auditor.fullBaths,
                        selected.auditor.halfBaths
                      ) ?? '—'}
                    </div>
                  </div>
                )}
                {selected.auditor?.exteriorWall && (
                  <div>
                    <div className="wf-fact-label">Exterior Wall</div>
                    <div className="wf-fact-value">{selected.auditor.exteriorWall}</div>
                  </div>
                )}
                {selected.auditor?.yearBuilt && (
                  <div>
                    <div className="wf-fact-label">Auditor Year Built</div>
                    <div className="wf-fact-value">{selected.auditor.yearBuilt}</div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="wf-btn wf-btn-primary"
                  onClick={() => onSelectWork(selected)}
                >
                  <Eye size={13} /> Full Dossier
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
                {selected.auditor && (
                  <a
                    className="wf-btn"
                    href={selected.auditor.auditorUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Building2 size={13} /> Auditor Card
                  </a>
                )}
              </div>
            </>
          ) : (
            <p style={{ color: 'var(--ink-muted)' }}>Select a pin on the map.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
