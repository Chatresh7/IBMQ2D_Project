import { AlertTriangle } from 'lucide-react';

export function KPICard({ label, value, context, accent }) {
  return (
    <div className="kpi-card" style={{ '--kpi-accent': accent }}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {context && <div className="kpi-context">{context}</div>}
    </div>
  );
}

export function DataContextBanner({ message }) {
  return (
    <div className="data-context-banner">
      <AlertTriangle size={16} />
      <span>{message}</span>
    </div>
  );
}

export function SectionTitle({ children, icon }) {
  return (
    <h2 className="section-title">
      {icon}
      {children}
    </h2>
  );
}

export function NoData({ message = 'No data available for the selected filters.' }) {
  return (
    <div className="no-data">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <p>{message}</p>
    </div>
  );
}

export function InsightCard({ area, text, color }) {
  const areaColors = {
    Channel: '#6366f1',
    'Ticket Type': '#06b6d4',
    Product: '#10b981',
    'Ticket Subject': '#f59e0b',
    Time: '#8b5cf6',
    Customer: '#f43f5e',
  };
  const c = color || areaColors[area] || '#6366f1';
  return (
    <div className="insight-card" style={{ borderLeftColor: c }}>
      <span className="insight-area-badge" style={{ background: `${c}20`, color: c }}>
        {area}
      </span>
      {text}
    </div>
  );
}

export function Badge({ type, children }) {
  return <span className={`badge badge-${type}`}>{children}</span>;
}
