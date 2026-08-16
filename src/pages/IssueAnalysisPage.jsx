import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  formatNumber, formatPercent, formatHours,
  filterTickets, aggregateBy, CHART_COLORS,
} from '../data/dataService';
import { SectionTitle, InsightCard, NoData, DataContextBanner } from '../components/UIComponents';
import Heatmap from '../components/Heatmap';
import DataTable from '../components/DataTable';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div className="value" key={i} style={{ color: p.color }}>
          {p.name}: {p.value?.toLocaleString?.() ?? p.value}
        </div>
      ))}
    </div>
  );
}

export default function IssueAnalysisPage() {
  const { summaryData, tickets } = useData();
  const { filters, hasFilters } = useFilters();

  const ticketTypeData = useMemo(() => {
    if (!hasFilters && summaryData?.ticketTypePerformance) return summaryData.ticketTypePerformance;
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      return aggregateBy(filtered, 'ticket_type').map(d => ({
        ticket_type: d.label,
        total_tickets: d.total,
        closed_tickets: d.closed,
        open_tickets: d.open,
        pending_tickets: d.pending,
        pending_rate: d.pendingRate,
        avg_csat: d.avgCSAT,
        avg_service_hours: d.avgServiceHours,
        resolution_rate: d.resolutionRate,
      }));
    }
    return [];
  }, [summaryData, tickets, filters, hasFilters]);

  const subjectData = useMemo(() => {
    if (!hasFilters && summaryData?.subjectPerformance) return summaryData.subjectPerformance;
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      return aggregateBy(filtered, 'ticket_subject').map(d => ({
        ticket_subject: d.label,
        total_tickets: d.total,
        closed_tickets: d.closed,
        avg_csat: d.avgCSAT,
        avg_service_hours: d.avgServiceHours,
        resolution_rate: d.resolutionRate,
      }));
    }
    return [];
  }, [summaryData, tickets, filters, hasFilters]);

  // Insights
  const insights = useMemo(() => {
    if (!ticketTypeData || ticketTypeData.length === 0) return [];
    const arr = ticketTypeData.filter(d => d.avg_csat != null);
    if (arr.length === 0) return [];
    const bestCSAT = arr.reduce((b, c) => (c.avg_csat ?? 0) > (b.avg_csat ?? 0) ? c : b, arr[0]);
    const worstCSAT = arr.reduce((w, c) => (c.avg_csat ?? Infinity) < (w.avg_csat ?? Infinity) ? c : w, arr[0]);
    const withService = arr.filter(d => d.avg_service_hours != null);
    const fastest = withService.length > 0 ? withService.reduce((b, c) => (c.avg_service_hours ?? Infinity) < (b.avg_service_hours ?? Infinity) ? c : b, withService[0]) : null;
    const slowest = withService.length > 0 ? withService.reduce((w, c) => (c.avg_service_hours ?? 0) > (w.avg_service_hours ?? 0) ? c : w, withService[0]) : null;
    const highPending = arr.reduce((w, c) => (c.pending_rate ?? 0) > (w.pending_rate ?? 0) ? c : w, arr[0]);

    const res = [
      `${bestCSAT.ticket_type} has the highest observed CSAT (${(bestCSAT.avg_csat ?? 0).toFixed(2)} / 5) among ticket types.`,
      `${worstCSAT.ticket_type} has the lowest observed CSAT (${(worstCSAT.avg_csat ?? 0).toFixed(2)} / 5) among ticket types.`,
    ];
    if (fastest) res.push(`${fastest.ticket_type} has the fastest observed service time (${(fastest.avg_service_hours ?? 0).toFixed(2)} hrs) among ticket types.`);
    if (slowest) res.push(`${slowest.ticket_type} has the slowest observed service time (${(slowest.avg_service_hours ?? 0).toFixed(2)} hrs) among ticket types.`);
    res.push(`${highPending.ticket_type} has the highest observed pending rate (${(highPending.pending_rate ?? 0).toFixed(2)}%) among ticket types.`);
    return res;
  }, [ticketTypeData]);

  // Chart data for ticket type distribution
  const typeDistChart = ticketTypeData.map(d => ({
    name: d.ticket_type,
    value: d.total_tickets,
  }));

  if (!summaryData && (!tickets || ticketTypeData.length === 0)) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading issue data...</div></div>;
  }

  return (
    <div>
      <DataContextBanner message="Service time values reflect valid response-to-resolution durations only. CSAT is available for closed tickets only." />

      {/* Ticket Type Overview Table */}
      <SectionTitle>Ticket Type Overview</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket Type</th>
                <th>Total</th>
                <th>Closed</th>
                <th>Open</th>
                <th>Pending</th>
                <th>Pending Rate</th>
                <th>Avg CSAT</th>
                <th>Avg Service Time</th>
                <th>Resolution Rate</th>
              </tr>
            </thead>
            <tbody>
              {ticketTypeData.map(d => (
                <tr key={d.ticket_type}>
                  <td style={{ fontWeight: 500 }}>{d.ticket_type}</td>
                  <td>{formatNumber(d.total_tickets)}</td>
                  <td>{formatNumber(d.closed_tickets)}</td>
                  <td>{formatNumber(d.open_tickets)}</td>
                  <td>{formatNumber(d.pending_tickets)}</td>
                  <td>{formatPercent(d.pending_rate)}</td>
                  <td>{d.avg_csat != null ? `${d.avg_csat.toFixed(2)} / 5` : 'No rating'}</td>
                  <td>{d.avg_service_hours != null ? formatHours(d.avg_service_hours) : 'N/A'}</td>
                  <td>{formatPercent(d.resolution_rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Type Distribution Chart */}
      <SectionTitle>Ticket Type Distribution</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={typeDistChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
            <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Tickets" radius={[4, 4, 0, 0]}>
              {typeDistChart.map((d, i) => (
                <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmaps */}
      {!hasFilters && summaryData?.ticketTypePriority && (
        <>
          <SectionTitle>Ticket Type × Priority Heatmap</SectionTitle>
          <div style={{ marginBottom: 24 }}>
            <Heatmap
              data={summaryData.ticketTypePriority}
              rowKey="ticket_type"
              columns={['Critical', 'High', 'Medium', 'Low']}
              title=""
              colorScheme="blue"
            />
          </div>
        </>
      )}

      {!hasFilters && summaryData?.ticketTypeChannel && (
        <>
          <SectionTitle>Ticket Type × Channel Heatmap</SectionTitle>
          <div style={{ marginBottom: 24 }}>
            <Heatmap
              data={summaryData.ticketTypeChannel}
              rowKey="ticket_type"
              columns={['Chat', 'Email', 'Phone', 'Social Media']}
              title=""
              colorScheme="green"
            />
          </div>
        </>
      )}

      {!hasFilters && summaryData?.ticketTypeChannelCSAT && (
        <>
          <SectionTitle>CSAT Heatmap (Ticket Type × Channel)</SectionTitle>
          <div style={{ marginBottom: 24 }}>
            <Heatmap
              data={summaryData.ticketTypeChannelCSAT}
              rowKey="ticket_type"
              columns={['Chat', 'Email', 'Phone', 'Social Media']}
              title=""
              valueFormatter={v => v != null ? `${v.toFixed(2)}` : 'N/A'}
              colorScheme="amber"
            />
          </div>
        </>
      )}

      {!hasFilters && summaryData?.ticketTypeChannelService && (
        <>
          <SectionTitle>Service Time Heatmap (Ticket Type × Channel)</SectionTitle>
          <div style={{ marginBottom: 24 }}>
            <Heatmap
              data={summaryData.ticketTypeChannelService}
              rowKey="ticket_type"
              columns={['Chat', 'Email', 'Phone', 'Social Media']}
              title=""
              valueFormatter={v => v != null ? `${v.toFixed(2)} hrs` : 'N/A'}
              colorScheme="red"
            />
          </div>
        </>
      )}

      {/* Subject Analysis */}
      <hr className="section-divider" />
      <SectionTitle>Ticket Subject Analysis</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <DataTable
          data={subjectData}
          searchable={true}
          searchPlaceholder="Search subjects..."
          searchKeys={['ticket_subject']}
          pageSize={20}
          columns={[
            { key: 'ticket_subject', label: 'Subject', render: v => <span style={{ fontWeight: 500 }}>{v}</span> },
            { key: 'total_tickets', label: 'Total Tickets', render: v => formatNumber(v) },
            { key: 'closed_tickets', label: 'Closed', render: v => formatNumber(v) },
            { key: 'avg_csat', label: 'Avg CSAT', render: v => v != null ? `${v.toFixed(2)} / 5` : 'No rating' },
            { key: 'avg_service_hours', label: 'Avg Service Time', render: v => v != null ? formatHours(v) : 'N/A' },
            { key: 'resolution_rate', label: 'Resolution Rate', render: v => formatPercent(v) },
          ]}
        />
      </div>

      {/* Insights */}
      <hr className="section-divider" />
      <SectionTitle>Observed Insights</SectionTitle>
      {insights.map((text, i) => (
        <InsightCard key={i} area="Ticket Type" text={text} />
      ))}
    </div>
  );
}
