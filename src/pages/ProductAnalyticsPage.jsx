import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  formatNumber, formatPercent, formatHours,
  filterTickets, aggregateBy, CHART_COLORS,
} from '../data/dataService';
import { SectionTitle, InsightCard, NoData, DataContextBanner } from '../components/UIComponents';
import DataTable from '../components/DataTable';

function RankTooltip({ active, payload, label, metric, unit }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      <div className="value" style={{ color: payload[0]?.color }}>
        {metric}: {typeof payload[0]?.value === 'number' ? payload[0].value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : payload[0]?.value}{unit}
      </div>
      {entry?.tickets != null && (
        <div className="value" style={{ color: 'var(--text-tertiary)' }}>
          Tickets: {entry.tickets.toLocaleString()}
        </div>
      )}
    </div>
  );
}

export default function ProductAnalyticsPage() {
  const { summaryData, tickets } = useData();
  const { filters, hasFilters } = useFilters();
  const [rankMetric, setRankMetric] = useState('volume');

  const productData = useMemo(() => {
    if (!hasFilters && summaryData?.productPerformance) return summaryData.productPerformance;
    if (tickets) {
      const filtered = filterTickets(tickets, filters);
      return aggregateBy(filtered, 'product_purchased').map(d => ({
        product_purchased: d.label,
        total_tickets: d.total,
        closed_tickets: d.closed,
        pending_tickets: d.pending,
        pending_rate: d.pendingRate,
        avg_csat: d.avgCSAT,
        avg_service_hours: d.avgServiceHours,
        resolution_rate: d.resolutionRate,
        valid_service_tickets: d.serviceCount,
        service_duration_coverage: d.closed > 0 ? ((d.serviceCount / d.closed) * 100) : null,
        rated_tickets: d.csatCount,
      }));
    }
    return [];
  }, [summaryData, tickets, filters, hasFilters]);

  // Compute insights dynamically
  const insights = useMemo(() => {
    if (!productData || productData.length === 0) return [];
    const sorted = [...productData].sort((a, b) => (b.total_tickets || 0) - (a.total_tickets || 0));
    const top = sorted[0];
    const withCSAT = productData.filter(d => d.avg_csat != null && (d.rated_tickets || d.closed_tickets) > 0);
    const bestCSAT = withCSAT.length > 0 ? withCSAT.reduce((b, c) => (c.avg_csat ?? 0) > (b.avg_csat ?? 0) ? c : b, withCSAT[0]) : null;
    const worstCSAT = withCSAT.length > 0 ? withCSAT.reduce((w, c) => (c.avg_csat ?? Infinity) < (w.avg_csat ?? Infinity) ? c : w, withCSAT[0]) : null;
    const withService = productData.filter(d => d.avg_service_hours != null);
    const fastest = withService.length > 0 ? withService.reduce((b, c) => (c.avg_service_hours ?? Infinity) < (b.avg_service_hours ?? Infinity) ? c : b, withService[0]) : null;
    const slowest = withService.length > 0 ? withService.reduce((w, c) => (c.avg_service_hours ?? 0) > (w.avg_service_hours ?? 0) ? c : w, withService[0]) : null;

    const res = [
      `${top.product_purchased} has the highest observed ticket volume (${formatNumber(top.total_tickets)} tickets).`,
    ];
    if (worstCSAT) res.push(`${worstCSAT.product_purchased} has the lowest observed product-level CSAT (${(worstCSAT.avg_csat ?? 0).toFixed(2)} / 5).`);
    if (bestCSAT) res.push(`${bestCSAT.product_purchased} has the highest observed product-level CSAT (${(bestCSAT.avg_csat ?? 0).toFixed(2)} / 5).`);
    if (slowest) res.push(`${slowest.product_purchased} has the slowest observed service time (${(slowest.avg_service_hours ?? 0).toFixed(2)} hrs).`);
    if (fastest) res.push(`${fastest.product_purchased} has the fastest observed service time (${(fastest.avg_service_hours ?? 0).toFixed(2)} hrs).`);
    return res;
  }, [productData]);

  const topByVolume = useMemo(() =>
    [...productData].sort((a, b) => (b.total_tickets || 0) - (a.total_tickets || 0)).slice(0, 10)
      .map(d => ({ name: d.product_purchased, value: d.total_tickets, tickets: d.total_tickets })),
    [productData]
  );

  const bottomCSAT = useMemo(() =>
    [...productData].filter(d => d.avg_csat != null).sort((a, b) => (a.avg_csat ?? 99) - (b.avg_csat ?? 99)).slice(0, 10)
      .map(d => ({ name: d.product_purchased, value: d.avg_csat, tickets: d.rated_tickets || d.closed_tickets })),
    [productData]
  );

  const slowestWithCount = useMemo(() =>
    [...productData].filter(d => d.avg_service_hours != null).sort((a, b) => (b.avg_service_hours ?? 0) - (a.avg_service_hours ?? 0)).slice(0, 10)
      .map(d => ({ name: d.product_purchased, value: d.avg_service_hours, tickets: d.valid_service_tickets || d.total_tickets })),
    [productData]
  );

  if (!productData || productData.length === 0) {
    return <NoData />;
  }

  return (
    <div>
      <DataContextBanner message="CSAT values are based on closed tickets only. Service time coverage varies by product. Small sample sizes should be interpreted with caution." />

      {/* Ranking Chart with Metric Selector */}
      <SectionTitle>Top Products by Metric</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {[
              { key: 'volume', label: 'Ticket Volume' },
              { key: 'lowest_csat', label: 'Lowest CSAT' },
              { key: 'highest_service', label: 'Highest Service Time' },
            ].map(opt => (
              <button
                key={opt.key}
                className={`tab-btn${rankMetric === opt.key ? ' active' : ''}`}
                onClick={() => setRankMetric(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Top 10 products</span>
        </div>

        {rankMetric === 'volume' && (
          <>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={topByVolume} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={170} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<RankTooltip metric="Tickets" unit="" />} />
                <Bar dataKey="value" name="Tickets" fill={CHART_COLORS[0]} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {rankMetric === 'lowest_csat' && (
          <>
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8 }}>
              Products with the lowest observed average CSAT. Ticket counts shown for sample-size context.
            </div>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={bottomCSAT} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis type="number" domain={[0, 5]} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={170} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<RankTooltip metric="Avg CSAT" unit=" / 5" />} />
                <Bar dataKey="value" name="Avg CSAT" fill={CHART_COLORS[4]} radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="tickets" position="right" formatter={v => `${v} rated`} style={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {rankMetric === 'highest_service' && (
          <>
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8 }}>
              Products with the highest observed average service time. Ticket counts shown for sample-size context.
            </div>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={slowestWithCount} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={170} tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                <Tooltip content={<RankTooltip metric="Avg Service Time" unit=" hrs" />} />
                <Bar dataKey="value" name="Avg Service Hrs" fill={CHART_COLORS[3]} radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="tickets" position="right" formatter={v => `${v} tickets`} style={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}
      </div>

      {/* Full Product Table */}
      <hr className="section-divider" />
      <SectionTitle>Full Product Performance</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <DataTable
          data={productData}
          searchable={true}
          searchPlaceholder="Search products..."
          searchKeys={['product_purchased']}
          pageSize={15}
          columns={[
            { key: 'product_purchased', label: 'Product', render: v => <span style={{ fontWeight: 500 }}>{v}</span> },
            { key: 'total_tickets', label: 'Total', render: v => formatNumber(v) },
            { key: 'closed_tickets', label: 'Closed', render: v => formatNumber(v) },
            { key: 'pending_tickets', label: 'Pending', render: v => formatNumber(v) },
            { key: 'pending_rate', label: 'Pending Rate', render: v => formatPercent(v) },
            { key: 'avg_csat', label: 'Avg CSAT', render: (v, row) => v != null ? <span>{v.toFixed(2)} / 5 <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>({formatNumber(row.rated_tickets || row.closed_tickets)} rated)</span></span> : 'No rating' },
            { key: 'avg_service_hours', label: 'Avg Svc Hrs', render: v => v != null ? formatHours(v) : 'N/A' },
            { key: 'resolution_rate', label: 'Resolution', render: v => formatPercent(v) },
            { key: 'service_duration_coverage', label: 'Svc Coverage', render: v => v != null ? formatPercent(v) : 'N/A' },
          ]}
        />
      </div>

      {/* Insights */}
      <hr className="section-divider" />
      <SectionTitle>Observed Insights</SectionTitle>
      {insights.map((text, i) => (
        <InsightCard key={i} area="Product" text={text} />
      ))}
    </div>
  );
}
