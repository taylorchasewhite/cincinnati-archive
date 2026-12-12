import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  FileImage,
  Map as MapIcon,
} from 'lucide-react';
import worksData from './data/firth-works.json';
import corpusData from './data/firth-corpus.json';
import {
  hasCountyPhoto,
  type CorpusRecord,
  type FirthWork,
  type ViewMode,
  type WorkImage,
} from './types';
import { DrawingsGallery } from './components/DrawingsGallery';
import { CatalogView } from './components/CatalogView';
import { CincinnatiMap } from './components/CincinnatiMap';
import { TimelineView } from './components/TimelineView';
import { WorkDetailDrawer } from './components/WorkDetailDrawer';
import { LightboxModal } from './components/LightboxModal';

const WORKS = worksData as FirthWork[];
const CORPUS = corpusData as CorpusRecord[];
const THEME_STORAGE_KEY = 'tcw-site-mode';

type SiteMode = 'modern' | 'vintage';

const MODE_META: Record<ViewMode, { label: string; embedHeading: string }> = {
  drawings: {
    label: 'Drawings Gallery',
    embedHeading: 'Surviving Wilbur M. Firth Drawings & Floor Plans',
  },
  map: {
    label: 'Cincinnati Map',
    embedHeading: 'Interactive Map of Documented Wilbur Firth Sites',
  },
  explorer: {
    label: 'Full Catalog',
    embedHeading: 'Searchable Wilbur Firth Catalog (Cards & Table)',
  },
  timeline: {
    label: 'Career Timeline',
    embedHeading: 'Wilbur Firth Career Output & Press Index (1912–1996)',
  },
};

function parseInitialParams(): {
  isEmbed: boolean;
  mode: ViewMode;
  embedId: string;
  siteMode: SiteMode;
  initialWorkId: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  const isEmbed = params.get('embed') === '1' || params.get('embed') === 'true';
  const rawMode = params.get('mode') as ViewMode | null;
  const mode: ViewMode =
    rawMode && rawMode in MODE_META ? rawMode : isEmbed ? 'drawings' : 'map';
  const embedId = params.get('embedId') || `wf-${mode}`;
  const initialWorkId = params.get('work');

  const rawTheme = params.get('theme') || params.get('siteMode');
  let siteMode: SiteMode = 'modern';
  if (rawTheme === 'vintage' || rawTheme === 'modern') {
    siteMode = rawTheme;
  } else if (!isEmbed) {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'vintage' || saved === 'modern') {
        siteMode = saved;
      }
    } catch {
      /* ignore storage errors */
    }
  }

  return { isEmbed, mode, embedId, siteMode, initialWorkId };
}

export default function App() {
  const [
    {
      isEmbed,
      mode: initialMode,
      embedId,
      siteMode: initialSiteMode,
      initialWorkId,
    },
  ] = useState(parseInitialParams);
  const [mode, setMode] = useState<ViewMode>(initialMode);
  const [siteMode, setSiteMode] = useState<SiteMode>(initialSiteMode);
  const [selectedWork, setSelectedWork] = useState<FirthWork | null>(() =>
    initialWorkId ? WORKS.find((w) => w.id === initialWorkId) ?? null : null
  );
  const [lightbox, setLightbox] = useState<{
    images: WorkImage[];
    index: number;
    title: string;
  } | null>(null);

  const shellRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-mode', siteMode);
  }, [siteMode]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.data?.type === 'tcw:theme-mode' &&
        (event.data.mode === 'modern' || event.data.mode === 'vintage')
      ) {
        setSiteMode(event.data.mode);
      }
    };
    window.addEventListener('message', onMessage);
    if (isEmbed && window.parent !== window) {
      window.parent.postMessage({ type: 'tcw:request-theme-mode' }, '*');
    }
    return () => window.removeEventListener('message', onMessage);
  }, [isEmbed]);

  const toggleSiteMode = () => {
    const next: SiteMode = siteMode === 'modern' ? 'vintage' : 'modern';
    setSiteMode(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
  };

  useEffect(() => {
    if (!isEmbed) return;
    document.body.classList.add('is-embed');
    const postHeight = () => {
      const h = Math.ceil(
        Math.max(
          document.documentElement.scrollHeight,
          shellRef.current?.offsetHeight ?? 0
        )
      );
      window.parent.postMessage(
        { type: 'cincinnati-archive:resize', embedId, height: h },
        '*'
      );
    };

    postHeight();
    const ro = new ResizeObserver(postHeight);
    if (shellRef.current) ro.observe(shellRef.current);
    const timer = window.setInterval(postHeight, 800);
    return () => {
      document.body.classList.remove('is-embed');
      ro.disconnect();
      window.clearInterval(timer);
    };
  }, [isEmbed, embedId, mode]);

  const drawingCount = WORKS.filter((w) => w.hasDrawing).length;
  const auditorPhotoCount = WORKS.filter(hasCountyPhoto).length;
  const mappedCount = WORKS.filter((w) => w.lat != null && w.lng != null).length;
  const fullArchiveUrl = `${window.location.origin}${window.location.pathname}?mode=${mode}`;

  const renderActiveView = () => {
    switch (mode) {
      case 'drawings':
        return (
          <DrawingsGallery
            works={WORKS}
            onSelectWork={setSelectedWork}
            onOpenLightbox={(images, index, title) =>
              setLightbox({ images, index, title })
            }
          />
        );
      case 'map':
        return (
          <CincinnatiMap
            works={WORKS}
            onSelectWork={setSelectedWork}
            onOpenLightbox={(images, index, title) =>
              setLightbox({ images, index, title })
            }
          />
        );
      case 'explorer':
        return <CatalogView works={WORKS} onSelectWork={setSelectedWork} />;
      case 'timeline':
        return <TimelineView works={WORKS} corpus={CORPUS} />;
    }
  };

  return (
    <div ref={shellRef} className={`wf-shell ${isEmbed ? 'is-embed' : ''}`}>
      {isEmbed ? (
        <>
          <div className="wf-embed-bar">
            <h2 className="wf-embed-title">{MODE_META[mode].embedHeading}</h2>
            <a
              className="wf-embed-link"
              href={fullArchiveUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={12} /> Open Full Archive
            </a>
          </div>
          <div className="wf-embed-body">{renderActiveView()}</div>
        </>
      ) : (
        <>
          <header className="wf-hero">
            <div className="wf-eyebrow">Cincinnati Architectural Archive · 1889–1959</div>
            <h1>Wilbur M. Firth — Architectural Drawings & Works</h1>
            <p className="wf-hero-sub">
              An interactive visual repository of Cincinnati residential architect Wilbur M.
              Firth (1889–1959), uniting his surviving signed drawings, floor plans,
              copyright filings, Hamilton County Auditor photos &amp; parcel records, and
              mapped Greater Cincinnati commissions.
            </p>
            <div className="wf-stats-strip">
              <button
                type="button"
                className="wf-stat-pill"
                onClick={() => setMode('map')}
              >
                <strong>{mappedCount}</strong> Mapped Cincinnati Sites
              </button>
              <button
                type="button"
                className="wf-stat-pill"
                onClick={() => setMode('explorer')}
              >
                <strong>{auditorPhotoCount}</strong> County Auditor Photos &amp; Records
              </button>
              <button
                type="button"
                className="wf-stat-pill"
                onClick={() => setMode('drawings')}
              >
                <strong>{drawingCount}</strong> Works with Drawings / Floor Plans
              </button>
              <button
                type="button"
                className="wf-stat-pill"
                onClick={() => setMode('explorer')}
              >
                <strong>{WORKS.length}</strong> Cataloged Works
              </button>
              <button
                type="button"
                className="wf-stat-pill"
                onClick={() => setMode('timeline')}
              >
                <strong>{CORPUS.length}</strong> Dated Press Records (1912–1996)
              </button>
            </div>
          </header>

          <nav className="wf-nav" aria-label="Archive views">
            <div className="wf-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'map'}
                className={`wf-tab ${mode === 'map' ? 'active' : ''}`}
                onClick={() => setMode('map')}
              >
                <MapIcon size={15} /> Cincinnati Map
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'drawings'}
                className={`wf-tab ${mode === 'drawings' ? 'active' : ''}`}
                onClick={() => setMode('drawings')}
              >
                <FileImage size={15} /> Drawings Gallery
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'explorer'}
                className={`wf-tab ${mode === 'explorer' ? 'active' : ''}`}
                onClick={() => setMode('explorer')}
              >
                <BookOpen size={15} /> Full Catalog
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'timeline'}
                className={`wf-tab ${mode === 'timeline' ? 'active' : ''}`}
                onClick={() => setMode('timeline')}
              >
                <BarChart3 size={15} /> Career Timeline
              </button>
            </div>
            <button
              type="button"
              className="wf-btn wf-mode-toggle"
              onClick={toggleSiteMode}
              title={
                siteMode === 'vintage'
                  ? 'Switch to Modern UI'
                  : 'Switch to Vintage 90s/2000s blog UI'
              }
            >
              {siteMode === 'vintage' ? 'Modern UI' : 'Vintage UI'}
            </button>
          </nav>

          <main>{renderActiveView()}</main>
        </>
      )}

      <WorkDetailDrawer
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onOpenLightbox={(images, index, title) =>
          setLightbox({ images, index, title })
        }
      />

      {lightbox && (
        <LightboxModal
          images={lightbox.images}
          index={lightbox.index}
          title={lightbox.title}
          onChangeIndex={(next) =>
            setLightbox((prev) => (prev ? { ...prev, index: next } : null))
          }
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
