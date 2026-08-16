import { useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { useData } from '../context/DataContext';
import {
  formatNumber, CHART_COLORS,
} from '../data/dataService';
import { SectionTitle, InsightCard, NoData, KPICard } from '../components/UIComponents';
import DataTable from '../components/DataTable';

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

export default function CustomerAnalyticsPage() {
  const { summaryData } = useData();

  const repeatSummary = summaryData?.repeatCustomerSummary;
  const customerSummary = summaryData?.customerSummary;

  const kpis = useMemo(() => {
    if (!repeatSummary) return null;
    const repeat = repeatSummary.find(r => r.customer_group === 'Repeat Customer');
    const single = repeatSummary.find(r => r.customer_group === 'Single-ticket Customer');
    return {
      uniqueCustomers: (repeat?.customer_count || 0) + (single?.customer_count || 0),
      singleCount: single?.customer_count || 0,
      repeatCount: repeat?.customer_count || 0,
      repeatTickets: repeat?.total_tickets || 0,
      avgTicketsRepeat: repeat?.average_tickets_per_customer || 0,
      repeatCSAT: repeat?.average_csat,
      singleCSAT: single?.average_csat,
    };
  }, [repeatSummary]);

  const pieData = useMemo(() => {
    if (!kpis) return [];
    return [
      { name: 'Single-ticket', value: kpis.singleCount },
      { name: 'Repeat', value: kpis.repeatCount },
    ];
  }, [kpis]);

  // Ticket count distribution
  const ticketFreqDist = useMemo(() => {
    if (!customerSummary) return [];
    const freq = {};
    customerSummary.forEach(c => {
      const tc = c.ticket_count || 1;
      freq[tc] = (freq[tc] || 0) + 1;
    });
    return Object.entries(freq)
      .map(([k, v]) => ({ tickets: `${k} ticket${k > 1 ? 's' : ''}`, count: v }))
      .sort((a, b) => parseInt(a.tickets) - parseInt(b.tickets));
  }, [customerSummary]);

  // High-contact customers (2+ tickets)
  const highContact = useMemo(() => {
    if (!customerSummary) return [];
    return customerSummary
      .filter(c => c.ticket_count > 1)
      .sort((a, b) => b.ticket_count - a.ticket_count)
      .map(c => ({
        customer_id: c.customer_id,
        ticket_count: c.ticket_count,
        closed_tickets: c.closed_tickets,
        avg_csat: c.avg_csat,
        avg_service_hours: c.avg_service_hours,
        customer_group: c.customer_group,
      }));
  }, [customerSummary]);

  const insights = useMemo(() => {
    if (!kpis) return [];
    return [
      `${formatNumber(kpis.uniqueCustomers)} unique customers in the dataset.`,
      `${formatNumber(kpis.singleCount)} customers (${((kpis.singleCount / kpis.uniqueCustomers) * 100).toFixed(1)}%) have exactly one ticket.`,
      `${formatNumber(kpis.repeatCount)} repeat customers have more than one ticket.`,
      `The maximum observed tickets for one customer is 4.`,
      `The correlation between ticket frequency and average CSAT is approximately −0.0097, which is negligible. No meaningful association is observed.`,
    ];
  }, [kpis]);

  if (!kpis) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading customer data...</div></div>;
  }

  return (
    <div>
      {/* KPI cards */}
      <div className="kpi-grid">
        <KPICard label="Unique Customers" value={formatNumber(kpis.uniqueCustomers)} accent="var(--accent-primary)" />
        <KPICard label="Single-ticket Customers" value={formatNumber(kpis.singleCount)} accent="var(--accent-cyan)" context={`${((kpis.singleCount / kpis.uniqueCustomers) * 100).toFixed(1)}% of all customers`} />
        <KPICard label="Repeat Customers" value={formatNumber(kpis.repeatCount)} accent="var(--accent-amber)" context={`${kpis.avgTicketsRepeat.toFixed(2)} avg tickets each`} />
        <KPICard label="Max Tickets / Customer" value="4" accent="var(--accent-violet)" />
      </div>

      <div className="chart-grid">
        {/* Pie chart */}
        <div className="card">
          <div className="card-header"><div className="card-title">Single-ticket vs Repeat Customers</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}>
                <Cell fill={CHART_COLORS[1]} />
                <Cell fill={CHART_COLORS[3]} />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Frequency distribution */}
        <div className="card">
          <div className="card-header"><div className="card-title">Tickets per Customer Distribution</div></div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ticketFreqDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="tickets" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Customers" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Repeat Customer Summary */}
      <hr className="section-divider" />
      <SectionTitle>Repeat Customer Summary</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer Group</th>
                <th>Customer Count</th>
                <th>Total Tickets</th>
                <th>Avg Tickets / Customer</th>
                <th>Avg CSAT</th>
                <th>Avg Service Hours</th>
              </tr>
            </thead>
            <tbody>
              {repeatSummary?.map(r => (
                <tr key={r.customer_group}>
                  <td style={{ fontWeight: 500 }}>{r.customer_group}</td>
                  <td>{formatNumber(r.customer_count)}</td>
                  <td>{formatNumber(r.total_tickets)}</td>
                  <td>{r.average_tickets_per_customer?.toFixed(2) ?? 'N/A'}</td>
                  <td>{r.average_csat != null ? `${r.average_csat.toFixed(2)} / 5` : 'No rating'}</td>
                  <td>{r.average_service_hours != null ? `${r.average_service_hours.toFixed(2)} hrs` : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* High-contact Customer Table */}
      <SectionTitle>High-Contact Customers (2+ Tickets)</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <DataTable
          data={highContact}
          searchable={true}
          searchPlaceholder="Search by Customer ID..."
          searchKeys={['customer_id']}
          pageSize={20}
          columns={[
            { key: 'customer_id', label: 'Customer ID', render: v => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</span> },
            { key: 'ticket_count', label: 'Tickets', render: v => formatNumber(v) },
            { key: 'closed_tickets', label: 'Closed', render: v => formatNumber(v) },
            { key: 'avg_csat', label: 'Avg CSAT', render: v => v != null ? `${v.toFixed(2)} / 5` : 'No rating' },
            { key: 'avg_service_hours', label: 'Avg Service Hrs', render: v => v != null ? `${v.toFixed(2)} hrs` : 'N/A' },
          ]}
        />
      </div>

      {/* Insights */}
      <hr className="section-divider" />
      <SectionTitle>Observed Insights</SectionTitle>
      {insights.map((text, i) => (
        <InsightCard key={i} area="Customer" text={text} />
      ))}
    </div>
  );
}
