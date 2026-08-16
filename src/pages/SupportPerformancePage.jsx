import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend,
} from 'recharts';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  formatNumber, formatCSAT, formatHours, formatPercent,
  filterTickets, aggregateBy, CHANNEL_COLORS, CHART_COLORS,
} from '../data/dataService';
import { SectionTitle, InsightCard, NoData, DataContextBanner } from '../components/UIComponents';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div className="value" key={i} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? (p.name.includes('CSAT') ? `${p.value.toFixed(2)} / 5` : p.name.includes('Rate') || p.name.includes('%') ? `${p.value.toFixed(1)}%` : p.name.includes('Time') || p.name.includes('hrs') ? `${p.value.toFixed(2)} hrs` : p.value.toLocaleString()) : p.value}
        </div>
      ))}
    </div>
  );
}

const CHANNELS = ['Chat', 'Email', 'Phone', 'Social Media'];
const CHANNEL_ICONS = { Chat: '💬', Email: '📧', Phone: '📞', 'Social Media': '📱' };
const CHANNEL_BG = {
  Chat: 'var(--accent-primary-bg)',
  Email: 'var(--accent-cyan-bg)',
  Phone: 'var(--accent-emerald-bg)',
  'Social Media': 'var(--accent-amber-bg)',
};

export default function SupportPerformancePage() {
  const { summaryData, tickets } = useData();
  const { filters, hasFilters } = useFilters();

  const channelData = useMemo(() => {
    if (!hasFilters && summaryData?.channelPerformance) {
      return summaryData.channelPerformance;
    }
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      return aggregateBy(filtered, 'ticket_channel').map(d => ({
        ticket_channel: d.label,
        total_tickets: d.total,
        avg_csat: d.avgCSAT,
        avg_service_hours: d.avgServiceHours,
        pending_rate: d.pendingRate,
        resolution_rate: d.resolutionRate,
        closed_tickets: d.closed,
      }));
    }
    return [];
  }, [summaryData, tickets, filters, hasFilters]);

  const insights = useMemo(() => {
    if (!channelData || channelData.length === 0) return [];
    const sorted = [...channelData];
    const bestCSAT = sorted.reduce((best, c) => (c.avg_csat ?? 0) > (best.avg_csat ?? 0) ? c : best, sorted[0]);
    const worstCSAT = sorted.reduce((worst, c) => (c.avg_csat ?? Infinity) < (worst.avg_csat ?? Infinity) ? c : worst, sorted[0]);
    const fastest = sorted.reduce((best, c) => (c.avg_service_hours ?? Infinity) < (best.avg_service_hours ?? Infinity) ? c : best, sorted[0]);
    const slowest = sorted.reduce((worst, c) => (c.avg_service_hours ?? 0) > (worst.avg_service_hours ?? 0) ? c : worst, sorted[0]);
    const highestPending = sorted.reduce((worst, c) => (c.pending_rate ?? 0) > (worst.pending_rate ?? 0) ? c : worst, sorted[0]);

    return [
      `${bestCSAT.ticket_channel} has the highest observed average CSAT (${(bestCSAT.avg_csat ?? 0).toFixed(2)} / 5) among support channels.`,
      `${worstCSAT.ticket_channel} has the lowest observed average CSAT (${(worstCSAT.avg_csat ?? 0).toFixed(2)} / 5) among support channels.`,
      `${fastest.ticket_channel} has the fastest observed average service time (${(fastest.avg_service_hours ?? 0).toFixed(2)} hrs) among channels.`,
      `${slowest.ticket_channel} has the slowest observed average service time (${(slowest.avg_service_hours ?? 0).toFixed(2)} hrs) among channels.`,
      `${highestPending.ticket_channel} shows the highest observed pending-ticket rate (${(highestPending.pending_rate ?? 0).toFixed(2)}%) among channels.`,
    ];
  }, [channelData]);

  // Chart data
  const csatChart = channelData.map(c => ({ name: c.ticket_channel, 'Avg CSAT': c.avg_csat }));
  const serviceChart = channelData.map(c => ({ name: c.ticket_channel, 'Avg Service Time (hrs)': c.avg_service_hours }));
  const pendingChart = channelData.map(c => ({ name: c.ticket_channel, 'Pending Rate (%)': c.pending_rate }));
  const resolutionChart = channelData.map(c => ({ name: c.ticket_channel, 'Resolution Rate (%)': c.resolution_rate }));

  // Find best/worst for visual emphasis
  const bestCSATChannel = channelData.reduce((b, c) => (c.avg_csat ?? 0) > (b.avg_csat ?? 0) ? c : b, channelData[0] || {});
  const worstCSATChannel = channelData.reduce((w, c) => (c.avg_csat ?? Infinity) < (w.avg_csat ?? Infinity) ? c : w, channelData[0] || {});
  const fastestChannel = channelData.reduce((b, c) => (c.avg_service_hours ?? Infinity) < (b.avg_service_hours ?? Infinity) ? c : b, channelData[0] || {});
  const slowestChannel = channelData.reduce((w, c) => (c.avg_service_hours ?? 0) > (w.avg_service_hours ?? 0) ? c : w, channelData[0] || {});

  if (!channelData || channelData.length === 0) {
    return <NoData />;
  }

  return (
    <div>
      <DataContextBanner message="Service time metrics are based on valid response-to-resolution durations only. Coverage varies by channel." />

      {/* Scorecards */}
      <SectionTitle>Channel Scorecards</SectionTitle>
      <div className="scorecard-grid">
        {CHANNELS.map(ch => {
          const d = channelData.find(c => c.ticket_channel === ch);
          if (!d) return null;
          const isBestCSAT = d.ticket_channel === bestCSATChannel?.ticket_channel;
          const isWorstCSAT = d.ticket_channel === worstCSATChannel?.ticket_channel;
          const isFastest = d.ticket_channel === fastestChannel?.ticket_channel;
          const isSlowest = d.ticket_channel === slowestChannel?.ticket_channel;

          return (
            <div className="scorecard" key={ch}>
              <div className="scorecard-header">
                <div className="scorecard-icon" style={{ background: CHANNEL_BG[ch], fontSize: 20 }}>
                  {CHANNEL_ICONS[ch]}
                </div>
                <div className="scorecard-name">{ch}</div>
              </div>
              <div className="scorecard-metrics">
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Total Tickets</div>
                  <div className="scorecard-metric-value">{formatNumber(d.total_tickets)}</div>
                </div>
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Avg CSAT</div>
                  <div className={`scorecard-metric-value${isBestCSAT ? ' best' : isWorstCSAT ? ' worst' : ''}`}>
                    {d.avg_csat != null ? `${d.avg_csat.toFixed(2)} / 5` : 'No rating'}
                  </div>
                </div>
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Avg Service Time</div>
                  <div className={`scorecard-metric-value${isFastest ? ' best' : isSlowest ? ' worst' : ''}`}>
                    {d.avg_service_hours != null ? formatHours(d.avg_service_hours) : 'N/A'}
                  </div>
                </div>
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Pending Rate</div>
                  <div className="scorecard-metric-value">
                    {d.pending_rate != null ? formatPercent(d.pending_rate) : 'N/A'}
                  </div>
                </div>
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Resolution Rate</div>
                  <div className="scorecard-metric-value">
                    {d.resolution_rate != null ? formatPercent(d.resolution_rate) : 'N/A'}
                  </div>
                </div>
                <div className="scorecard-metric">
                  <div className="scorecard-metric-label">Closed Tickets</div>
                  <div className="scorecard-metric-value">{formatNumber(d.closed_tickets)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="chart-grid">
        <div className="card">
          <div className="card-header"><div className="card-title">Average CSAT by Channel</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={csatChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis domain={[0, 5]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Avg CSAT" radius={[4, 4, 0, 0]}>
                {csatChart.map(d => (
                  <Cell key={d.name} fill={CHANNEL_COLORS[d.name] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Average Service Time by Channel</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={serviceChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Avg Service Time (hrs)" radius={[4, 4, 0, 0]}>
                {serviceChart.map(d => (
                  <Cell key={d.name} fill={CHANNEL_COLORS[d.name] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Pending Rate by Channel</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={pendingChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Pending Rate (%)" radius={[4, 4, 0, 0]}>
                {pendingChart.map(d => (
                  <Cell key={d.name} fill={CHANNEL_COLORS[d.name] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Resolution Rate by Channel</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={resolutionChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Resolution Rate (%)" radius={[4, 4, 0, 0]}>
                {resolutionChart.map(d => (
                  <Cell key={d.name} fill={CHANNEL_COLORS[d.name] || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Channel Comparison Table */}
      <SectionTitle>Channel Comparison</SectionTitle>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Total Tickets</th>
                <th>Closed</th>
                <th>Avg CSAT</th>
                <th>Avg Service Time</th>
                <th>Pending Rate</th>
                <th>Resolution Rate</th>
              </tr>
            </thead>
            <tbody>
              {channelData.map(d => (
                <tr key={d.ticket_channel}>
                  <td style={{ fontWeight: 500 }}>{d.ticket_channel}</td>
                  <td>{formatNumber(d.total_tickets)}</td>
                  <td>{formatNumber(d.closed_tickets)}</td>
                  <td className={d.ticket_channel === bestCSATChannel?.ticket_channel ? 'value-best' : d.ticket_channel === worstCSATChannel?.ticket_channel ? 'value-worst' : ''}>
                    {d.avg_csat != null ? `${d.avg_csat.toFixed(2)} / 5` : 'No rating'}
                  </td>
                  <td className={d.ticket_channel === fastestChannel?.ticket_channel ? 'value-best' : d.ticket_channel === slowestChannel?.ticket_channel ? 'value-worst' : ''}>
                    {d.avg_service_hours != null ? formatHours(d.avg_service_hours) : 'N/A'}
                  </td>
                  <td>{d.pending_rate != null ? formatPercent(d.pending_rate) : 'N/A'}</td>
                  <td>{d.resolution_rate != null ? formatPercent(d.resolution_rate) : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <hr className="section-divider" />
      <SectionTitle>Observed Insights</SectionTitle>
      {insights.map((text, i) => (
        <InsightCard key={i} area="Channel" text={text} />
      ))}
    </div>
  );
}
