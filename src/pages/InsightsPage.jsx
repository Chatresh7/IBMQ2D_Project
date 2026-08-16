import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { SectionTitle, InsightCard } from '../components/UIComponents';

const AREAS = ['All', 'Channel', 'Ticket Type', 'Product', 'Ticket Subject', 'Time', 'Customer'];

export default function InsightsPage() {
  const { summaryData } = useData();
  const [activeArea, setActiveArea] = useState('All');

  const insights = summaryData?.insights;

  const filtered = useMemo(() => {
    if (!insights) return [];
    if (activeArea === 'All') return insights;
    return insights.filter(i => i.Area === activeArea);
  }, [insights, activeArea]);

  if (!insights) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading insights...</div></div>;
  }

  return (
    <div>
      <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, marginBottom: 20 }}>
        These insights are derived from the processed analytics data. All observations use cautious language — no causal claims are made.
      </p>

      {/* Area Tabs */}
      <div className="tabs">
        {AREAS.map(area => (
          <button
            key={area}
            className={`tab-btn${activeArea === area ? ' active' : ''}`}
            onClick={() => setActiveArea(area)}
          >
            {area}
            {area !== 'All' && (
              <span style={{ marginLeft: 6, opacity: 0.7 }}>
                ({insights.filter(i => i.Area === area).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Insight Cards */}
      {filtered.length === 0 ? (
        <div className="no-data">
          <p>No insights available for this category.</p>
        </div>
      ) : (
        filtered.map((insight, i) => (
          <InsightCard
            key={i}
            area={insight.Area}
            text={
              <span>
                <strong>{insight.Metric}</strong> — {insight.Entity}: {
                  typeof insight.Value === 'number'
                    ? insight.Metric.includes('CSAT') ? `${insight.Value.toFixed(2)} / 5`
                    : insight.Metric.includes('Service') || insight.Metric.includes('service') ? `${insight.Value.toFixed(2)} hrs`
                    : insight.Value.toLocaleString()
                    : insight.Value
                }. {insight.Interpretation}
              </span>
            }
          />
        ))
      )}
    </div>
  );
}
