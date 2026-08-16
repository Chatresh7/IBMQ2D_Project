import { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown } from 'lucide-react';

export default function DataTable({
  data,
  columns,
  searchable = false,
  searchPlaceholder = 'Search...',
  pageSize = 20,
  searchKeys = [],
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let rows = data;
    if (search && searchKeys.length > 0) {
      const q = search.toLowerCase();
      rows = rows.filter(r =>
        searchKeys.some(k => String(r[k] ?? '').toLowerCase().includes(q))
      );
    }
    if (sortKey) {
      rows = [...rows].sort((a, b) => {
        let va = a[sortKey], vb = b[sortKey];
        if (va == null) return 1;
        if (vb == null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') {
          return sortDir === 'asc' ? va - vb : vb - va;
        }
        va = String(va).toLowerCase();
        vb = String(vb).toLowerCase();
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return rows;
  }, [data, search, searchKeys, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const pageData = filtered.slice(page * pageSize, (page + 1) * pageSize);

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(0);
  }

  return (
    <div>
      {searchable && (
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            className="search-input"
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }}
          />
        </div>
      )}
      <div className="table-container" style={{ maxHeight: '500px', overflowY: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={sortKey === col.key ? 'sorted' : ''}
                  onClick={() => handleSort(col.key)}
                  style={col.width ? { width: col.width } : {}}
                >
                  {col.label}
                  {sortKey === col.key && (
                    sortDir === 'asc'
                      ? <ChevronUp size={12} style={{ marginLeft: 4, verticalAlign: 'middle' }} />
                      : <ChevronDown size={12} style={{ marginLeft: 4, verticalAlign: 'middle' }} />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-tertiary)' }}>
                  No data available for the selected filters.
                </td>
              </tr>
            ) : (
              pageData.map((row, i) => (
                <tr key={i}>
                  {columns.map(col => (
                    <td key={col.key} style={col.style || {}}>
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? 'N/A')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="pagination">
          <span>
            Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length.toLocaleString()}
          </span>
          <div className="pagination-btns">
            <button className="pagination-btn" disabled={page === 0} onClick={() => setPage(0)}>First</button>
            <button className="pagination-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pg;
              if (totalPages <= 5) {
                pg = i;
              } else if (page < 3) {
                pg = i;
              } else if (page > totalPages - 4) {
                pg = totalPages - 5 + i;
              } else {
                pg = page - 2 + i;
              }
              return (
                <button
                  key={pg}
                  className={`pagination-btn${pg === page ? ' active' : ''}`}
                  onClick={() => setPage(pg)}
                >
                  {pg + 1}
                </button>
              );
            })}
            <button className="pagination-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
            <button className="pagination-btn" disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}>Last</button>
          </div>
        </div>
      )}
    </div>
  );
}
