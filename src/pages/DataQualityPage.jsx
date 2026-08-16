import { useState } from 'react';
import { useData } from '../context/DataContext';
import { formatNumber, formatPercent } from '../data/dataService';
import { SectionTitle, KPICard } from '../components/UIComponents';
import { ChevronDown, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const METHODOLOGY_STEPS = [
  'Data inspection',
  'Data quality audit',
  'Datatype standardization',
  'Text/categorical cleaning',
  'Missing-value analysis',
  'Duplicate checks',
  'Timestamp validation',
  'Invalid timestamp handling',
  'Numeric validation',
  'Privacy-safe customer IDs',
  'Time feature engineering',
  'Service feature engineering',
  'KPI engineering',
  'Exploratory Data Analysis',
  'Dashboard data modeling',
  'Final QA',
];

const LIMITATIONS = [
  'No agent identifier — agent-level performance cannot be calculated.',
  'No ticket-created timestamp — trends are based on Date of Purchase.',
  '1,365 invalid timestamp sequences — resolution timestamps precede first-response timestamps in these records.',
  '1,404 valid service-time records — response-to-resolution duration is only available for this subset.',
  '50.70% closed-ticket service-time coverage — average service time does not represent all closed tickets.',
  'CSAT is available only for closed tickets — missing CSAT is not treated as zero.',
  'Customer PII (names, emails) has been removed from dashboard-facing data.',
];

export default function DataQualityPage() {
  const { summaryData } = useData();
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  const dq = summaryData?.dataQuality;
  const metadata = summaryData?.metadata;

  const getVal = (metric) => {
    const row = dq?.find(r => r.metric === metric);
    return row?.value;
  };

  if (!dq) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading data quality information...</div></div>;
  }

  return (
    <div>
      {/* KPI cards */}
      <div className="kpi-grid">
        <KPICard label="Total Tickets" value={formatNumber(getVal('Total Tickets'))} accent="var(--accent-primary)" />
        <KPICard label="Closed Tickets" value={formatNumber(getVal('Closed Tickets'))} accent="var(--accent-emerald)" />
        <KPICard label="Invalid Timestamp Sequences" value={formatNumber(getVal('Invalid Timestamp Sequences'))} accent="var(--accent-rose)" context={`${formatPercent(getVal('Invalid Timestamp Rate (%)'))} of all tickets`} />
        <KPICard label="Valid Service Duration Records" value={formatNumber(getVal('Valid Service Duration Records'))} accent="var(--accent-cyan)" />
        <KPICard label="Closed Ticket Duration Coverage" value={formatPercent(getVal('Closed Ticket Duration Coverage (%)'))} accent="var(--accent-amber)" context="Of closed tickets with valid service duration" />
        <KPICard label="CSAT Records" value={formatNumber(getVal('CSAT Records'))} accent="var(--accent-violet)" context="Closed tickets with satisfaction rating" />
        <KPICard label="Tickets with First Response" value={formatNumber(getVal('Tickets with First Response'))} accent="var(--accent-blue)" />
      </div>

      {/* Dataset Limitations */}
      <SectionTitle><AlertTriangle size={18} color="var(--warning)" /> Dataset Limitations</SectionTitle>
      <div className="card" style={{ marginBottom: 24 }}>
        <ul className="limitations-list">
          {LIMITATIONS.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>
      </div>

      {/* Important Data Notes from metadata */}
      {metadata?.important_data_notes && (
        <>
          <SectionTitle><Info size={18} color="var(--accent-cyan)" /> Data Processing Notes</SectionTitle>
          <div className="card" style={{ marginBottom: 24 }}>
            <ul className="limitations-list">
              {metadata.important_data_notes.map((note, i) => (
                <li key={i} style={{ borderLeftColor: 'var(--accent-cyan)', background: 'var(--accent-cyan-bg)' }}>{note}</li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* Methodology (expandable) */}
      <div className="expandable">
        <button
          className={`expandable-header${methodologyOpen ? ' open' : ''}`}
          onClick={() => setMethodologyOpen(!methodologyOpen)}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle size={18} color="var(--accent-emerald)" />
            Data Engineering Methodology
          </span>
          <ChevronDown size={18} />
        </button>
        {methodologyOpen && (
          <div className="expandable-body">
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>
              Data engineering and KPI preparation were performed in Google Colab. The following steps were applied:
            </p>
            <div className="methodology-steps">
              {METHODOLOGY_STEPS.map((step, i) => (
                <div className="methodology-step" key={i}>
                  <div className="methodology-step-number">{i + 1}</div>
                  <div className="methodology-step-text">{step}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Data Tables in the package */}
      {metadata?.tables && (
        <>
          <hr className="section-divider" />
          <SectionTitle>Processed Data Tables</SectionTitle>
          <div className="card">
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Table</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(metadata.tables).map(([name, info]) => (
                    <tr key={name}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{name}</td>
                      <td>{info.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
