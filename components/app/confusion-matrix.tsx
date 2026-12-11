/** Cell colour over white, and the text colour (white or dark) with the better contrast on it.
 *  Strengths are capped so every cell keeps at least 4.5:1 contrast (WCAG AA) for its numbers. */
function cellColours(rgb: [number, number, number], alpha: number) {
  const mix = rgb.map((c) => Math.round(255 + (c - 255) * alpha)) as [number, number, number];
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const L = lum(mix);
  const onWhite = 1.05 / (L + 0.05);
  const onDark = (L + 0.05) / (lum([28, 42, 34]) + 0.05);
  return { background: `rgb(${mix.join(',')})`, color: onWhite > onDark ? '#ffffff' : '#1c2a22' };
}

/** Accessible confusion-matrix heat-grid: numbers are always shown, colour is only a secondary cue. */
export function ConfusionMatrix({ matrix, labels, title }: { matrix: number[][]; labels: string[]; title?: string }) {
  const rowTotals = matrix.map((r) => r.reduce((a, b) => a + b, 0));
  const max = Math.max(...matrix.flat());
  return (
    <figure>
      {title && <figcaption className="mb-2 text-sm font-medium">{title}</figcaption>}
      <div className="relative overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" tabIndex={0} role="region" aria-label={title ?? 'Confusion matrix'}>
        <table className="text-sm" aria-label={title ?? 'Confusion matrix'}>
          <thead>
            <tr>
              <th className="p-1" />
              <th colSpan={labels.length} className="p-1 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Predicted</th>
            </tr>
            <tr>
              <th className="p-1 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actual</th>
              {labels.map((l) => <th key={l} scope="col" className="min-w-[88px] p-1 text-center text-xs font-semibold">{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={labels[i]}>
                <th scope="row" className="whitespace-nowrap p-1 pr-3 text-left text-xs font-semibold">{labels[i]}</th>
                {row.map((v, j) => {
                  const a = max ? v / max : 0;
                  const diag = i === j;
                  return (
                    <td key={j} className="p-1">
                      <div className="flex h-16 flex-col items-center justify-center rounded-md ring-1 ring-inset ring-black/5"
                        style={diag ? cellColours([22, 128, 74], 0.1 + a * 0.45) : cellColours([201, 122, 10], 0.05 + a * 0.5)}>
                        <span className="text-base font-bold tabular-nums">{v}</span>
                        <span className="text-[10px]">{rowTotals[i] ? Math.round((v / rowTotals[i]) * 100) : 0}%</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Green diagonal = correct predictions. % = share of that actual class (recall).</p>
    </figure>
  );
}
