import { useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  formatNumber, filterTickets, CHART_COLORS,
} from '../data/dataService';
import { SectionTitle, InsightCard, NoData, DataContextBanner } from '../components/UIComponents';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div className="value" key={i} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number'
            ? p.name.includes('CSAT') ? `${p.value.toFixed(2)} / 5`
            : p.name.includes('Service') || p.name.includes('hrs') ? `${p.value.toFixed(2)} hrs`
            : p.value.toLocaleString()
            : p.value}
        </div>
      ))}
    </div>
  );
}

export default function TrendsPage() {
  const { summaryData, tickets } = useData();
  const { filters, hasFilters } = useFilters();

  const trendData = useMemo(() => {
    if (!hasFilters && summaryData?.monthlyTrends) {
      return summaryData.monthlyTrends.map(d => ({
        month: d.purchase_year_month,
        tickets: d.total_tickets,
        csat: d.average_csat,
        serviceHrs: d.average_service_hours,
        closed: d.closed_tickets,
        open: d.open_tickets,
        pending: d.pending_tickets,
      }));
    }
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      const groups = {};
      filtered.forEach(t => {
        const ym = t.purchase_year_month;
        if (!ym) return;
        if (!groups[ym]) {
          groups[ym] = { month: ym, tickets: 0, closed: 0, open: 0, pending: 0, csatSum: 0, csatCount: 0, serviceSum: 0, serviceCount: 0 };
        }
        const g = groups[ym];
        g.tickets++;
        if (t.is_closed === 1) g.closed++;
        if (t.is_open === 1) g.open++;
        if (t.is_pending_customer_response === 1) g.pending++;
        if (t.has_csat === 1 && t.customer_satisfaction_rating != null) {
          g.csatSum += t.customer_satisfaction_rating;
          g.csatCount++;
        }
        if (t.has_valid_service_duration === 1 && t.response_to_resolution_hours != null) {
          g.serviceSum += t.response_to_resolution_hours;
          g.serviceCount++;
        }
      });
      return Object.values(groups)
        .sort((a, b) => a.month.localeCompare(b.month))
        .map(g => ({
          month: g.month,
          tickets: g.tickets,
          csat: g.csatCount > 0 ? g.csatSum / g.csatCount : null,
          serviceHrs: g.serviceCount > 0 ? g.serviceSum / g.serviceCount : null,
          closed: g.closed,
          open: g.open,
          pending: g.pending,
        }));
    }
    return [];
  }, [summaryData, tickets, filters, hasFilters]);

  const insights = useMemo(() => {
    if (!trendData || trendData.length === 0) return [];
    const highest = trendData.reduce((b, c) => (c.tickets ?? 0) > (b.tickets ?? 0) ? c : b, trendData[0]);
    const lowest = trendData.reduce((w, c) => (c.tickets ?? Infinity) < (w.tickets ?? Infinity) ? c : w, trendData[0]);
    const csatWithData = trendData.filter(d => d.csat != null);
    const bestCSAT = csatWithData.length > 0 ? csatWithData.reduce((b, c) => (c.csat ?? 0) > (b.csat ?? 0) ? c : b, csatWithData[0]) : null;
    const worstCSAT = csatWithData.length > 0 ? csatWithData.reduce((w, c) => (c.csat ?? Infinity) < (w.csat ?? Infinity) ? c : w, csatWithData[0]) : null;

    const res = [
      `Highest observed monthly ticket volume: ${highest.month} → ${formatNumber(highest.tickets)} tickets.`,
      `Lowest observed monthly ticket volume: ${lowest.month} → ${formatNumber(lowest.tickets)} tickets.`,
    ];
    if (bestCSAT) res.push(`Highest observed monthly CSAT: ${bestCSAT.month} → ${(bestCSAT.csat ?? 0).toFixed(2)} / 5.`);
    if (worstCSAT) res.push(`Lowest observed monthly CSAT: ${worstCSAT.month} → ${(worstCSAT.csat ?? 0).toFixed(2)} / 5.`);
    return res;
  }, [trendData]);

  if (!trendData || trendData.length === 0) {
    return <NoData />;
  }

  return (
    <div>
      <DataContextBanner message="All trends are based on Date of Purchase, not ticket creation date. No ticket-created timestamp is available in the dataset." />

      {/* Ticket Volume by Purchase Month */}
      <SectionTitle>Ticket Volume by Purchase Month</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="volumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
            <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="tickets" name="Ticket Volume" stroke={CHART_COLORS[0]} fill="url(#volumeGrad)" strokeWidth={2} dot={{ fill: CHART_COLORS[0], r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-grid">
        {/* CSAT by Purchase Month */}
        <div className="card">
          <div className="card-header"><div className="card-title">Average CSAT by Purchase Month</div></div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
              <YAxis domain={[2, 4]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="csat" name="Avg CSAT" stroke={CHART_COLORS[1]} strokeWidth={2} dot={{ fill: CHART_COLORS[1], r: 3 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Service Time by Purchase Month */}
        <div className="card">
          <div className="card-header"><div className="card-title">Average Service Time by Purchase Month</div></div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="serviceHrs" name="Avg Service Time (hrs)" stroke={CHART_COLORS[3]} strokeWidth={2} dot={{ fill: CHART_COLORS[3], r: 3 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <hr className="section-divider" />
      <SectionTitle>Observed Insights</SectionTitle>
      {insights.map((text, i) => (
        <InsightCard key={i} area="Time" text={text} />
      ))}
    </div>
  );
}
