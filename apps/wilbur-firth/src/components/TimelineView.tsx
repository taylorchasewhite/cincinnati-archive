import { useEffect, useMemo, useRef, useState } from 'react';
import ApexCharts from 'apexcharts';
import { Search } from 'lucide-react';
import type { CorpusRecord, FirthWork } from '../types';

interface TimelineViewProps {
  works: FirthWork[];
  corpus: CorpusRecord[];
  siteMode?: 'modern' | 'vintage';
}

// Taylor's standard Graph Colors palette
const GRAPH_COLORS = [
  '#0091ea', // Altitude
  '#69c300', // Lime
  '#f4c100', // Golden
  '#FF6665', // Blush
  '#b429cc', // Dahlia
  '#00bfd4', // Caribbean
  '#ff9200', // Tangerine
];

export function TimelineView({ works, corpus, siteMode = 'modern' }: TimelineViewProps) {
  const chartEl = useRef<HTMLDivElement | null>(null);
  const [selectedDecade, setSelectedDecade] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(25);

  const yearlyData = useMemo(() => {
    const counts = new Map<number, number>();
    const curatedCounts = new Map<number, number>();
    for (let y = 1912; y <= 1970; y++) {
      counts.set(y, 0);
      curatedCounts.set(y, 0);
    }
    corpus.forEach((r) => {
      if (r.year >= 1912 && r.year <= 1970) {
        counts.set(r.year, (counts.get(r.year) ?? 0) + 1);
      }
    });
    works.forEach((w) => {
      if (w.year && w.year >= 1912 && w.year <= 1970) {
        curatedCounts.set(w.year, (curatedCounts.get(w.year) ?? 0) + 1);
      }
    });
    const years = Array.from(counts.keys()).sort((a, b) => a - b);
    return {
      years,
      press: years.map((y) => counts.get(y) ?? 0),
      curated: years.map((y) => curatedCounts.get(y) ?? 0),
    };
  }, [corpus, works]);

  useEffect(() => {
    if (!chartEl.current) return;
    const isVintage = siteMode === 'vintage';
    const axisColor = isVintage ? '#555555' : '#555f58';
    const gridColor = isVintage ? '#c8c1ad' : '#d4dcd9';
    const fontFamily = isVintage
      ? '"Times New Roman", Times, Georgia, serif'
      : 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
    const chart = new ApexCharts(chartEl.current, {
      chart: {
        type: 'bar',
        height: 290,
        toolbar: { show: false },
        fontFamily,
        animations: { enabled: !isVintage },
      },
      colors: [GRAPH_COLORS[0], GRAPH_COLORS[2]],
      series: [
        { name: 'Dated Newspaper Mentions', data: yearlyData.press },
        { name: 'Cataloged Works & Drawings', data: yearlyData.curated },
      ],
      plotOptions: {
        bar: { columnWidth: '72%', borderRadius: isVintage ? 0 : 2 },
      },
      dataLabels: { enabled: false },
      xaxis: {
        categories: yearlyData.years.map(String),
        tickAmount: 12,
        labels: { style: { colors: axisColor, fontSize: '11px' } },
      },
      yaxis: {
        title: { text: 'Records / Year', style: { color: axisColor, fontSize: '11px' } },
        labels: { style: { colors: axisColor, fontSize: '11px' } },
      },
      grid: { borderColor: gridColor, strokeDashArray: 3 },
      legend: { position: 'top', horizontalAlign: 'left', labels: { colors: axisColor } },
      tooltip: { shared: true, intersect: false },
    });

    chart.render();
    return () => {
      chart.destroy();
    };
  }, [yearlyData, siteMode]);

  const decades = ['all', '1910s', '1920s', '1930s', '1940s', '1950s', '1960s+'];

  const filteredCorpus = useMemo(() => {
    const q = query.trim().toLowerCase();
    return corpus.filter((r) => {
      if (selectedDecade !== 'all') {
        const d =
          r.year >= 1960 ? '1960s+' : `${Math.floor(r.year / 10) * 10}s`;
        if (d !== selectedDecade) return false;
      }
      if (!q) return true;
      return (
        r.snippet.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q)
      );
    });
  }, [corpus, selectedDecade, query]);

  return (
    <div>
      <div className="wf-chart-card">
        <div className="wf-eyebrow" style={{ marginBottom: 4 }}>
          Career Output & Press Activity (1912–1970)
        </div>
        <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 10 }}>
          {corpus.length} dated newspaper mentions from the <em>Cincinnati Enquirer</em> and{' '}
          <em>Cincinnati Post</em> plotted alongside {works.length} cataloged works.
        </div>
        <div ref={chartEl} />
      </div>

      <div className="wf-toolbar">
        <div className="wf-search-wrap">
          <Search size={15} className="wf-search-icon" />
          <input
            type="search"
            className="wf-search"
            placeholder="Search all 606 newspaper snippets (e.g., Salisbury, Beverly Hills, Myers, Tudor)…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(25);
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {decades.map((d) => (
            <button
              key={d}
              type="button"
              className={`wf-chip ${selectedDecade === d ? 'active' : ''}`}
              onClick={() => {
                setSelectedDecade(d);
                setVisibleCount(25);
              }}
            >
              {d === 'all' ? 'All Years' : d}
            </button>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 10 }}>
        Showing {Math.min(visibleCount, filteredCorpus.length)} of{' '}
        <strong>{filteredCorpus.length}</strong> matching press records
      </div>

      <div className="wf-corpus-list">
        {filteredCorpus.slice(0, visibleCount).map((r) => (
          <div key={r.id} className="wf-corpus-row">
            <div className="wf-corpus-meta">
              <span>{r.date}</span>
              <span>{r.source}</span>
              {r.page && <span>{r.page}</span>}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink)' }}>{r.snippet}</div>
          </div>
        ))}
      </div>

      {filteredCorpus.length > visibleCount && (
        <div style={{ marginTop: 14, textAlign: 'center' }}>
          <button
            type="button"
            className="wf-btn"
            onClick={() => setVisibleCount((c) => c + 30)}
          >
            Load 30 More Records ({filteredCorpus.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
