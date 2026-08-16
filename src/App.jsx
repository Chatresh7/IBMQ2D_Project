import { useState } from 'react';
import {
  LayoutDashboard, HeadphonesIcon, AlertCircle, Package, TrendingUp,
  Users, ShieldCheck, Search, Lightbulb, Filter, Menu, X,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { FilterProvider, useFilters } from './context/FilterContext';
import { DataProvider } from './context/DataContext';
import FilterBar from './components/FilterBar';
import OverviewPage from './pages/OverviewPage';
import SupportPerformancePage from './pages/SupportPerformancePage';
import IssueAnalysisPage from './pages/IssueAnalysisPage';
import ProductAnalyticsPage from './pages/ProductAnalyticsPage';
import TrendsPage from './pages/TrendsPage';
import CustomerAnalyticsPage from './pages/CustomerAnalyticsPage';
import DataQualityPage from './pages/DataQualityPage';
import TicketExplorerPage from './pages/TicketExplorerPage';
import InsightsPage from './pages/InsightsPage';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, title: 'Customer Support Analytics Hub', subtitle: 'Service Quality & Support Operations' },
  { id: 'support', label: 'Support Performance', icon: HeadphonesIcon, title: 'Support Channel Performance', subtitle: 'Channel-level service quality analysis' },
  { id: 'issues', label: 'Issue Analysis', icon: AlertCircle, title: 'Issue & Priority Analytics', subtitle: 'Ticket type, priority, and subject analysis' },
  { id: 'products', label: 'Product Analytics', icon: Package, title: 'Product Support Analytics', subtitle: 'Product-level support performance' },
  { id: 'trends', label: 'Trends', icon: TrendingUp, title: 'Support Trends', subtitle: 'Ticket volume and metrics by purchase month' },
  { id: 'customers', label: 'Customer Analytics', icon: Users, title: 'Customer Support Behavior', subtitle: 'Anonymous customer-level analytics' },
  { id: 'insights', label: 'Observed Insights', icon: Lightbulb, title: 'Observed Insights', subtitle: 'Key findings from the analytics data' },
  { id: 'explorer', label: 'Ticket Explorer', icon: Search, title: 'Ticket Detail Explorer', subtitle: 'Searchable ticket-level detail view' },
  { id: 'quality', label: 'Data Quality', icon: ShieldCheck, title: 'Data Quality & Methodology', subtitle: 'Data limitations, quality metrics, and processing methodology' },
];

function AppContent() {
  const [activePage, setActivePage] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const { activeFilterCount } = useFilters();

  const currentNav = NAV_ITEMS.find(n => n.id === activePage) || NAV_ITEMS[0];

  const handleNav = (id) => {
    setActivePage(id);
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return <OverviewPage />;
      case 'support': return <SupportPerformancePage />;
      case 'issues': return <IssueAnalysisPage />;
      case 'products': return <ProductAnalyticsPage />;
      case 'trends': return <TrendsPage />;
      case 'customers': return <CustomerAnalyticsPage />;
      case 'insights': return <InsightsPage />;
      case 'explorer': return <TicketExplorerPage />;
      case 'quality': return <DataQualityPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}${sidebarCollapsed ? ' collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">SQ</div>
            <div className={`sidebar-logo-text-wrap${sidebarCollapsed ? ' hidden' : ''}`}>
              <div className="sidebar-logo-text">Analytics Hub</div>
              <div className="sidebar-logo-sub">Customer Support</div>
            </div>
          </div>
          <button
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(c => !c)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item${activePage === item.id ? ' active' : ''}${sidebarCollapsed ? ' icon-only' : ''}`}
              onClick={() => handleNav(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <item.icon className="nav-icon" size={18} />
              {!sidebarCollapsed && item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {!sidebarCollapsed && 'Problem Statement #26'}
        </div>
      </aside>

      {/* Re-open tab — visible only when sidebar is collapsed on desktop */}
      {sidebarCollapsed && (
        <button
          className="sidebar-reopen-tab"
          onClick={() => setSidebarCollapsed(false)}
          title="Open sidebar"
        >
          <ChevronRight size={14} />
        </button>
      )}

      {/* Main */}
      <main className="main-content">
        <div className={`page-header${activePage === 'overview' ? ' page-header-slim' : ''}`}>
          <div className="page-header-row">
            {activePage !== 'overview' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                    <Menu size={20} />
                  </button>
                  <h1 className="page-title">{currentNav.title}</h1>
                </div>
                <p className="page-subtitle">{currentNav.subtitle}</p>
              </div>
            )}
            {activePage === 'overview' && (
              <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Menu size={20} />
              </button>
            )}
            <button
              className={`filter-toggle-btn${activeFilterCount > 0 ? ' has-filters' : ''}`}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              <Filter size={14} />
              Filters
              {activeFilterCount > 0 && (
                <span style={{ background: 'var(--accent-primary)', color: 'white', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <FilterBar isOpen={filterOpen} />

        <div className="page-body">
          {renderPage()}
        </div>

        <footer className="app-footer">
          Analytics prepared from the Customer Support Ticket Dataset.
          Data engineering and KPI preparation performed in Google Colab.
          {' | '}
          <a onClick={() => { setActivePage('quality'); window.scrollTo(0, 0); }}>Methodology</a>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <FilterProvider>
        <AppContent />
      </FilterProvider>
    </DataProvider>
  );
}
