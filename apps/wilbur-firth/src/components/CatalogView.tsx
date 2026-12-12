import { useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  Compass,
  FileImage,
  LayoutGrid,
  List,
  MapPin,
  Search,
} from 'lucide-react';
import {
  formatAuditorCompact,
  getKindLabel,
  getStreetViewUrl,
  hasCountyPhoto,
  type FirthWork,
} from '../types';

interface CatalogViewProps {
  works: FirthWork[];
  onSelectWork: (work: FirthWork) => void;
}

export function CatalogView({ works, onSelectWork }: CatalogViewProps) {
  const [query, setQuery] = useState('');
  const [onlyDrawings, setOnlyDrawings] = useState(false);
  const [onlyAuditorPhotos, setOnlyAuditorPhotos] = useState(false);
  const [neighborhood, setNeighborhood] = useState('all');
  const [style, setStyle] = useState('all');
  const [decade, setDecade] = useState('all');
  const [layout, setLayout] = useState<'cards' | 'table'>('cards');

  const neighborhoods = useMemo(
    () => Array.from(new Set(works.map((w) => w.neighborhood))).sort(),
    [works]
  );
  const styles = useMemo(
    () => Array.from(new Set(works.map((w) => w.style))).sort(),
    [works]
  );
  const decades = useMemo(
    () => Array.from(new Set(works.map((w) => w.decade))).sort(),
    [works]
  );
  const auditorPhotoCount = useMemo(
    () => works.filter(hasCountyPhoto).length,
    [works]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return works.filter((w) => {
      if (onlyDrawings && !w.hasDrawing) return false;
      if (onlyAuditorPhotos && !hasCountyPhoto(w)) return false;
      if (neighborhood !== 'all' && w.neighborhood !== neighborhood) return false;
      if (style !== 'all' && w.style !== style) return false;
      if (decade !== 'all' && w.decade !== decade) return false;
      if (!q) return true;
      const haystack = [
        w.title,
        w.address,
        w.neighborhood,
        w.style,
        w.builder ?? '',
        w.client ?? '',
        w.planNumber ?? '',
        w.copyrightId ?? '',
        w.auditor?.parcelId ?? '',
        w.auditor?.exteriorWall ?? '',
        w.summary,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [works, query, onlyDrawings, onlyAuditorPhotos, neighborhood, style, decade]);

  return (
    <div>
      <div className="wf-toolbar">
        <div className="wf-search-wrap">
          <Search size={15} className="wf-search-icon" />
          <input
            type="search"
            className="wf-search"
            placeholder="Search street, builder, parcel ID, plan #, copyright ID…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <button
          type="button"
          className={`wf-chip ${onlyDrawings ? 'active' : ''}`}
          onClick={() => setOnlyDrawings((v) => !v)}
        >
          <FileImage size={13} /> Drawings Only
        </button>

        <button
          type="button"
          className={`wf-chip ${onlyAuditorPhotos ? 'active' : ''}`}
          onClick={() => setOnlyAuditorPhotos((v) => !v)}
        >
          <Camera size={13} /> Auditor Photos ({auditorPhotoCount})
        </button>

        <select
          className="wf-select"
          aria-label="Filter by neighborhood"
          value={neighborhood}
          onChange={(e) => setNeighborhood(e.target.value)}
        >
          <option value="all">All Neighborhoods</option>
          {neighborhoods.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <select
          className="wf-select"
          aria-label="Filter by architectural style"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          <option value="all">All Styles</option>
          {styles.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="wf-select"
          aria-label="Filter by decade"
          value={decade}
          onChange={(e) => setDecade(e.target.value)}
        >
          <option value="all">All Decades</option>
          {decades.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div className="wf-view-toggle" role="group" aria-label="Layout switch">
          <button
            type="button"
            className={layout === 'cards' ? 'active' : ''}
            onClick={() => setLayout('cards')}
          >
            <LayoutGrid size={14} /> Cards
          </button>
          <button
            type="button"
            className={layout === 'table' ? 'active' : ''}
            onClick={() => setLayout('table')}
          >
            <List size={14} /> Table
          </button>
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 12 }}>
        Showing <strong>{filtered.length}</strong> of {works.length} cataloged works
      </div>

      {layout === 'cards' ? (
        <div className="wf-cards-grid">
          {filtered.map((work) => {
            const thumb =
              work.images.find((i) => i.category === 'drawing') ?? work.images[0];
            const specs = work.auditor ? formatAuditorCompact(work.auditor) : '';
            return (
              <article
                key={work.id}
                className="wf-catalog-card"
                onClick={() => onSelectWork(work)}
              >
                <div className="wf-catalog-thumb">
                  {thumb ? (
                    <img src={thumb.src} alt={thumb.alt} loading="lazy" />
                  ) : (
                    <div className="wf-catalog-placeholder">
                      <span>{work.neighborhood}</span>
                      <span>{work.dateLabel}</span>
                    </div>
                  )}
                </div>
                <div className="wf-card-body">
                  <div className="wf-card-meta-row">
                    <span className={`wf-badge wf-badge-${work.kind}`}>
                      {getKindLabel(work.kind)}
                    </span>
                    <span className="wf-card-year">{work.dateLabel}</span>
                  </div>
                  <h3 className="wf-card-title" style={{ fontSize: 18 }}>
                    {work.title}
                  </h3>
                  <div className="wf-card-address">
                    <MapPin size={12} />
                    <span>
                      {work.neighborhood} · {work.style}
                    </span>
                  </div>
                  {specs && <div className="wf-card-specs">{specs}</div>}
                  <p className="wf-card-summary">{work.summary}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="wf-table-wrap">
          <table className="wf-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Work / Address</th>
                <th>Neighborhood</th>
                <th>Style &amp; Specs</th>
                <th>Evidence</th>
                <th>Builder / Plan #</th>
                <th>Links</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((work) => {
                const sv = getStreetViewUrl(work);
                const specs = work.auditor ? formatAuditorCompact(work.auditor) : '';
                return (
                  <tr key={work.id} onClick={() => onSelectWork(work)}>
                    <td style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                      {work.year ?? work.dateLabel}
                    </td>
                    <td>
                      <strong style={{ color: 'var(--forest)' }}>{work.title}</strong>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {work.address}
                      </div>
                    </td>
                    <td>{work.neighborhood}</td>
                    <td>
                      <div>{work.style}</div>
                      {specs && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                          {specs}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`wf-badge wf-badge-${work.kind}`}>
                        {getKindLabel(work.kind)}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {work.builder && <div>{work.builder}</div>}
                      {work.planNumber && (
                        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--brass)' }}>
                          {work.planNumber}
                        </div>
                      )}
                      {work.copyrightId && (
                        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                          {work.copyrightId}
                        </div>
                      )}
                      {work.auditor?.parcelId && (
                        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}>
                          Parcel {work.auditor.parcelId}
                        </div>
                      )}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {sv && (
                          <a
                            className="wf-btn"
                            style={{ padding: '4px 8px', fontSize: 11.5 }}
                            href={sv}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Compass size={12} /> Street View
                          </a>
                        )}
                        {work.auditor && (
                          <a
                            className="wf-btn"
                            style={{ padding: '4px 8px', fontSize: 11.5 }}
                            href={work.auditor.auditorUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Building2 size={12} /> Auditor
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
