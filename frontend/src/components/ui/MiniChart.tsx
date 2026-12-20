// A tiny bar "chart" that mirrors two real charting concepts without a chart library:
//   1. Click-to-drill: clicking a bar raises an event the parent uses to filter a table.
//   2. Manual JS theme branch: a chart's options are plain JS the stylesheet can't reach, so
//      colours are chosen in TS by reading the current theme (document.documentElement.class).
// Angular replica: same component reading the ThemeService signal instead of the DOM directly.

export interface ChartDatum { label: string; value: number; }

export function MiniChart({ data, onBarClick }: { data: ChartDatum[]; onBarClick?: (d: ChartDatum) => void }) {
  // manual theme detection — the one place the light/dark decision is read in JS, not CSS
  const isLight = typeof document !== 'undefined'
    && document.documentElement.classList.contains('light');
  const barColor = isLight ? '#2563eb' : '#7fb0ff';
  const trackColor = isLight ? '#e5e9f0' : '#1e2633';

  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="chart" role="img" aria-label="Orders by status">
      {data.map((d) => (
        <button key={d.label} className="chart__col" onClick={() => onBarClick?.(d)} title={`${d.label}: ${d.value}`}>
          <span className="chart__track" style={{ background: trackColor }}>
            <span className="chart__bar" style={{ height: `${(d.value / max) * 100}%`, background: barColor }} />
          </span>
          <span className="chart__label">{d.label}</span>
          <span className="chart__value">{d.value}</span>
        </button>
      ))}
    </div>
  );
}
