import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useFilters } from '../context/FilterContext';
import {
  filterTickets, formatNumber, formatHours,
} from '../data/dataService';
import { NoData, DataContextBanner } from '../components/UIComponents';
import DataTable from '../components/DataTable';

export default function TicketExplorerPage() {
  const { tickets } = useData();
  const { filters, hasFilters } = useFilters();

  const filtered = useMemo(() => {
    if (!tickets) return [];
    return hasFilters ? filterTickets(tickets, filters) : tickets;
  }, [tickets, filters, hasFilters]);

  if (!tickets) {
    return <div className="loading-container"><div className="loading-spinner" /><div className="loading-text">Loading ticket data...</div></div>;
  }

  const columns = [
    { key: 'ticket_id', label: 'Ticket ID', render: v => <span style={{ fontWeight: 600 }}>#{v}</span> },
    { key: 'customer_id', label: 'Customer ID', render: v => <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{v}</span> },
    { key: 'date_of_purchase', label: 'Purchase Date', render: v => v || 'N/A' },
    { key: 'product_purchased', label: 'Product', render: v => v || 'N/A' },
    { key: 'ticket_type', label: 'Type' },
    { key: 'ticket_subject', label: 'Subject' },
    { key: 'ticket_status', label: 'Status', render: v => {
      const colors = { Closed: 'positive', Open: 'info', 'Pending Customer Response': 'warning' };
      return <span className={`badge badge-${colors[v] || 'neutral'}`}>{v}</span>;
    }},
    { key: 'ticket_priority', label: 'Priority', render: v => {
      const colors = { Critical: 'negative', High: 'warning', Medium: 'neutral', Low: 'info' };
      return <span className={`badge badge-${colors[v] || 'neutral'}`}>{v}</span>;
    }},
    { key: 'ticket_channel', label: 'Channel' },
    { key: 'customer_satisfaction_rating', label: 'CSAT', render: (v, row) => {
      if (row.has_csat !== 1 || v == null) return <span style={{ color: 'var(--text-muted)' }}>No rating</span>;
      return `${v} / 5`;
    }},
    { key: 'response_to_resolution_hours', label: 'Service Hrs', render: (v, row) => {
      if (row.invalid_timestamp_sequence === true || row.invalid_timestamp_sequence === 1) return <span style={{ color: 'var(--text-muted)' }}>Invalid seq.</span>;
      if (v == null || row.has_valid_service_duration !== 1) return <span style={{ color: 'var(--text-muted)' }}>N/A</span>;
      return formatHours(v);
    }},
    { key: 'timestamp_sequence_status', label: 'Timestamp Status', render: v => {
      if (v === 'Valid') return <span className="badge badge-positive">Valid</span>;
      if (v === 'Invalid Sequence') return <span className="badge badge-negative">Invalid Seq.</span>;
      return <span style={{ color: 'var(--text-muted)' }}>{v || 'N/A'}</span>;
    }},
  ];

  return (
    <div>
      <DataContextBanner message="Customer names and emails are excluded for privacy. Missing values are displayed as 'N/A' or 'No rating' — they are NOT treated as zero." />

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            Ticket Detail Explorer
            <span style={{ fontWeight: 400, fontSize: 13, color: 'var(--text-tertiary)', marginLeft: 12 }}>
              {formatNumber(filtered.length)} tickets
            </span>
          </div>
        </div>
        {filtered.length === 0 ? (
          <NoData />
        ) : (
          <DataTable
            data={filtered}
            searchable={true}
            searchPlaceholder="Search by Ticket ID, Customer ID, Product, Subject..."
            searchKeys={['ticket_id', 'customer_id', 'product_purchased', 'ticket_subject', 'ticket_type', 'ticket_channel']}
            pageSize={25}
            columns={columns}
          />
        )}
      </div>
    </div>
  );
}
