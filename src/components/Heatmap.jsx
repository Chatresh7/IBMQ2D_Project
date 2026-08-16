import { useMemo } from 'react';

function getHeatColor(value, min, max, colorScheme = 'blue') {
  if (value === null || value === undefined || isNaN(value)) return 'transparent';
  const range = max - min || 1;
  const ratio = (value - min) / range;

  const schemes = {
    blue: { low: [22, 28, 50], high: [99, 102, 241] },
    green: { low: [22, 40, 30], high: [16, 185, 129] },
    red: { low: [50, 22, 30], high: [244, 63, 94] },
    amber: { low: [50, 40, 22], high: [245, 158, 11] },
  };

  const scheme = schemes[colorScheme] || schemes.blue;
  const r = Math.round(scheme.low[0] + (scheme.high[0] - scheme.low[0]) * ratio);
  const g = Math.round(scheme.low[1] + (scheme.high[1] - scheme.low[1]) * ratio);
  const b = Math.round(scheme.low[2] + (scheme.high[2] - scheme.low[2]) * ratio);

  return `rgb(${r}, ${g}, ${b})`;
}

export default function Heatmap({ data, rowKey, columns, title, valueFormatter, colorScheme = 'blue' }) {
  const { min, max } = useMemo(() => {
    let min = Infinity, max = -Infinity;
    data.forEach(row => {
      columns.forEach(col => {
        const v = row[col];
        if (v !== null && v !== undefined && !isNaN(v)) {
          if (v < min) min = v;
          if (v > max) max = v;
        }
      });
    });
    return { min: min === Infinity ? 0 : min, max: max === -Infinity ? 1 : max };
  }, [data, columns]);

  const format = valueFormatter || (v => v != null ? v.toLocaleString() : 'N/A');

  return (
    <div className="card">
      {title && (
        <div className="card-header">
          <div className="card-title">{title}</div>
        </div>
      )}
      <div className="heatmap-container">
        <table className="heatmap-table">
          <thead>
            <tr>
              <th>{rowKey}</th>
              {columns.map(col => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <td>{row[rowKey]}</td>
                {columns.map(col => {
                  const v = row[col];
                  return (
                    <td key={col}>
                      <span
                        className="heatmap-cell"
                        style={{ background: getHeatColor(v, min, max, colorScheme) }}
                        title={`${row[rowKey]} × ${col}: ${format(v)}`}
                      >
                        {format(v)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
