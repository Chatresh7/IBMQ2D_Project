import { useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  getKPI, formatNumber, formatCSAT, formatHours, formatPercent,
  filterTickets, computeFilteredKPIs, aggregateBy,
  STATUS_COLORS, PRIORITY_COLORS, CHANNEL_COLORS, CHART_COLORS,
} from '../data/dataService';
import { KPICard, DataContextBanner, SectionTitle, NoData } from '../components/UIComponents';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div className="value" key={i} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </div>
      ))}
    </div>
  );
}

export default function OverviewPage() {
  const { summaryData, tickets } = useData();
  const { filters, hasFilters } = useFilters();

  const kpis = useMemo(() => {
    if (!hasFilters && summaryData?.kpiSummary) {
      const ks = summaryData.kpiSummary;
      return {
        total: getKPI(ks, 'Total Tickets'),
        closed: getKPI(ks, 'Closed Tickets'),
        pending: getKPI(ks, 'Pending Customer Response'),
        avgCSAT: getKPI(ks, 'Average CSAT'),
        avgServiceHours: getKPI(ks, 'Average Response-to-Resolution Hours'),
        durationCoverage: getKPI(ks, 'Closed Ticket Duration Coverage (%)'),
        open: getKPI(ks, 'Open Tickets'),
      };
    }
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      const computed = computeFilteredKPIs(filtered);
      return {
        total: computed.total,
        closed: computed.closed,
        pending: computed.pending,
        avgCSAT: computed.avgCSAT,
        avgServiceHours: computed.avgServiceHours,
        durationCoverage: computed.durationCoverage,
        open: computed.open,
      };
    }
    return null;
  }, [summaryData, tickets, filters, hasFilters]);

  const chartData = useMemo(() => {
    if (!tickets) return null;
    const filtered = hasFilters ? filterTickets(tickets, filters) : tickets;
    if (filtered.length === 0) return null;

    const statusData = aggregateBy(filtered, 'ticket_status')
      .map(d => ({ name: d.label, value: d.total }));

    const priorityData = aggregateBy(filtered, 'ticket_priority')
      .sort((a, b) => {
        const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        return (order[a.label] ?? 99) - (order[b.label] ?? 99);
      })
      .map(d => ({ name: d.label, value: d.total }));

    const channelData = aggregateBy(filtered, 'ticket_channel')
      .map(d => ({ name: d.label, value: d.total }));

    // CSAT distribution from filtered
    const csatDist = {};
    filtered.forEach(t => {
      if (t.has_csat === 1 && t.customer_satisfaction_rating != null) {
        const score = Math.round(t.customer_satisfaction_rating);
        csatDist[score] = (csatDist[score] || 0) + 1;
      }
    });
    const csatData = [1, 2, 3, 4, 5].map(s => ({
      name: `${s} Star`,
      value: csatDist[s] || 0,
    }));

    return { statusData, priorityData, channelData, csatData };
  }, [tickets, filters, hasFilters]);

  if (!kpis) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading overview data...</div></div>;
  }

  return (
    <div>
      {/* ── Premium Hero / Branding Banner ── */}
      <div style={{
        position: 'relative',
        background: 'linear-gradient(135deg, #070c1a 0%, #0a1128 40%, #0d1a3a 70%, #0a1528 100%)',
        borderRadius: '16px',
        border: '1px solid rgba(59,130,246,0.25)',
        padding: '32px 36px 28px',
        marginBottom: '20px',
        overflow: 'hidden',
      }}>
        {/* Background glow orbs */}
        <div style={{
          position: 'absolute', top: '-60px', right: '-60px',
          width: '320px', height: '320px',
          background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', left: '30%',
          width: '280px', height: '280px',
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />
        {/* Subtle grid overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Top row: brand name + badge */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Icon mark */}
              <div style={{
                width: '40px', height: '40px',
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 14px rgba(59,130,246,0.45)',
                flexShrink: 0,
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#60a5fa', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Customer Support Analytics Hub
                </div>
                <div style={{ fontSize: '11.5px', color: 'rgba(148,163,184,0.75)', marginTop: '2px', letterSpacing: '0.02em' }}>
                  Service Quality &amp; Support Operations
                </div>
              </div>
            </div>
            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '6px 14px',
              border: '1px solid rgba(59,130,246,0.5)',
              borderRadius: '100px',
              background: 'rgba(59,130,246,0.08)',
              fontSize: '11.5px', fontWeight: 600,
              color: '#93c5fd',
              letterSpacing: '0.03em',
              backdropFilter: 'blur(8px)',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 0 6px #3b82f6', flexShrink: 0 }} />
              UG Level 3 &bull; Data Science &amp; BI
            </div>
          </div>

          {/* Divider line */}
          <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(59,130,246,0.4) 0%, rgba(99,102,241,0.2) 50%, transparent 100%)', marginBottom: '16px' }} />

          {/* Main title */}
          <h1 style={{
            fontSize: 'clamp(20px, 2.8vw, 30px)',
            fontWeight: 800,
            color: '#f1f5f9',
            letterSpacing: '-0.4px',
            lineHeight: 1.18,
            marginBottom: '10px',
            background: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 60%, #93c5fd 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Customer Support Analytics &amp; Service Intelligence
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '13.5px',
            color: 'rgba(148,163,184,0.85)',
            lineHeight: 1.6,
            maxWidth: '680px',
            fontWeight: 400,
          }}>
            Interactive customer-support analytics, service quality diagnostics, customer behavior insights,
            and data-driven operational intelligence.
          </p>

          {/* Bottom accent strip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '18px', flexWrap: 'wrap' }}>
            {[['Ticket Volume', 'Full Dataset'], ['CSAT Analysis', 'All Channels'], ['Resolution Metrics', 'Real-time Filters']].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }} />
                <span style={{ fontSize: '12px', color: 'rgba(148,163,184,0.7)' }}>{label}</span>
                <span style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <KPICard
          label="Total Tickets"
          value={formatNumber(kpis.total)}
          accent="var(--accent-primary)"
        />
        <KPICard
          label="Closed Tickets"
          value={formatNumber(kpis.closed)}
          accent="var(--accent-emerald)"
          context={`${kpis.total ? ((kpis.closed / kpis.total) * 100).toFixed(1) : 0}% resolution rate`}
        />
        <KPICard
          label="Pending Response"
          value={formatNumber(kpis.pending)}
          accent="var(--accent-amber)"
          context={`${kpis.total ? ((kpis.pending / kpis.total) * 100).toFixed(1) : 0}% of total`}
        />
        <KPICard
          label="Average CSAT"
          value={kpis.avgCSAT != null ? formatCSAT(kpis.avgCSAT) : 'No rating'}
          accent="var(--accent-cyan)"
          context="Closed tickets only"
        />
        <KPICard
          label="Avg Response-to-Resolution"
          value={kpis.avgServiceHours != null ? formatHours(kpis.avgServiceHours) : 'N/A'}
          accent="var(--accent-violet)"
          context="Valid durations only"
        />
        <KPICard
          label="Duration Coverage"
          value={kpis.durationCoverage != null ? formatPercent(kpis.durationCoverage) : 'N/A'}
          accent="var(--accent-orange)"
          context="Of closed tickets"
        />
      </div>

      <DataContextBanner message="Only 50.70% of closed tickets have valid chronological service-duration measurements. Average service time reflects this subset only." />

      {!chartData || chartData.statusData.length === 0 ? (
        <NoData />
      ) : (
        <div className="chart-grid">
          {/* Status Distribution */}
          <div className="card">
            <div className="card-header"><div className="card-title">Ticket Status Distribution</div></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ flex: '0 0 200px', minWidth: 180 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={chartData.statusData} cx="50%" cy="50%" innerRadius={52} outerRadius={88} paddingAngle={3} dataKey="value" label={false}>
                      {chartData.statusData.map(d => (
                        <Cell key={d.name} fill={STATUS_COLORS[d.name] || '#6366f1'} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                {(() => {
                  const total = chartData.statusData.reduce((s, d) => s + d.value, 0) || 1;
                  return chartData.statusData.map(d => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[d.name] || '#6366f1', flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 13, color: 'var(--text-secondary)' }}>{d.name}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', minWidth: 48, textAlign: 'right' }}>{d.value.toLocaleString()}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-tertiary)', minWidth: 46, textAlign: 'right' }}>{((d.value / total) * 100).toFixed(1)}%</span>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="card">
            <div className="card-header"><div className="card-title">Priority Distribution</div></div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData.priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tickets" radius={[4, 4, 0, 0]}>
                  {chartData.priorityData.map(d => (
                    <Cell key={d.name} fill={PRIORITY_COLORS[d.name] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Channel Volume */}
          <div className="card">
            <div className="card-header"><div className="card-title">Ticket Volume by Channel</div></div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData.channelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tickets" radius={[4, 4, 0, 0]}>
                  {chartData.channelData.map(d => (
                    <Cell key={d.name} fill={CHANNEL_COLORS[d.name] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* CSAT Distribution */}
          <div className="card">
            <div className="card-header"><div className="card-title">CSAT Score Distribution</div></div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData.csatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Tickets" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
