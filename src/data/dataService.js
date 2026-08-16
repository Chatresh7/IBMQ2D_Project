import Papa from 'papaparse';

const DATA_DIR = '/telecom_support_dashboard_data/';
const cache = {};

function parseCSV(text) {
  const result = Papa.parse(text.trim(), {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return result.data;
}

async function loadCSV(filename) {
  if (cache[filename]) return cache[filename];
  const response = await fetch(`${DATA_DIR}${filename}`);
  const text = await response.text();
  const data = parseCSV(text);
  cache[filename] = data;
  return data;
}

async function loadJSON(filename) {
  if (cache[filename]) return cache[filename];
  const response = await fetch(`${DATA_DIR}${filename}`);
  const data = await response.json();
  cache[filename] = data;
  return data;
}

export async function loadKPISummary() {
  return loadCSV('kpi_summary.csv');
}

export async function loadChannelPerformance() {
  return loadCSV('channel_performance.csv');
}

export async function loadTicketTypePerformance() {
  return loadCSV('ticket_type_performance.csv');
}

export async function loadPriorityPerformance() {
  return loadCSV('priority_performance.csv');
}

export async function loadProductPerformance() {
  return loadCSV('product_performance.csv');
}

export async function loadSubjectPerformance() {
  return loadCSV('subject_performance.csv');
}

export async function loadMonthlyTrends() {
  return loadCSV('monthly_trends.csv');
}

export async function loadCSATAnalysis() {
  return loadCSV('csat_analysis.csv');
}

export async function loadServiceTimeAnalysis() {
  return loadCSV('service_time_analysis.csv');
}

export async function loadTicketTypePriority() {
  return loadCSV('ticket_type_priority.csv');
}

export async function loadTicketTypeChannel() {
  return loadCSV('ticket_type_channel.csv');
}

export async function loadTicketTypeChannelCSAT() {
  return loadCSV('ticket_type_channel_csat.csv');
}

export async function loadTicketTypeChannelService() {
  return loadCSV('ticket_type_channel_service.csv');
}

export async function loadCustomerSummary() {
  return loadCSV('customer_summary.csv');
}

export async function loadRepeatCustomerSummary() {
  return loadCSV('repeat_customer_summary.csv');
}

export async function loadInsights() {
  return loadCSV('insights.csv');
}

export async function loadDataQuality() {
  return loadCSV('data_quality.csv');
}

export async function loadTickets() {
  return loadCSV('tickets.csv');
}

export async function loadMetadata() {
  return loadJSON('metadata.json');
}

export async function loadAllSummaryData() {
  const [
    kpiSummary,
    channelPerformance,
    ticketTypePerformance,
    priorityPerformance,
    productPerformance,
    subjectPerformance,
    monthlyTrends,
    csatAnalysis,
    serviceTimeAnalysis,
    ticketTypePriority,
    ticketTypeChannel,
    ticketTypeChannelCSAT,
    ticketTypeChannelService,
    customerSummary,
    repeatCustomerSummary,
    insights,
    dataQuality,
    metadata,
  ] = await Promise.all([
    loadKPISummary(),
    loadChannelPerformance(),
    loadTicketTypePerformance(),
    loadPriorityPerformance(),
    loadProductPerformance(),
    loadSubjectPerformance(),
    loadMonthlyTrends(),
    loadCSATAnalysis(),
    loadServiceTimeAnalysis(),
    loadTicketTypePriority(),
    loadTicketTypeChannel(),
    loadTicketTypeChannelCSAT(),
    loadTicketTypeChannelService(),
    loadCustomerSummary(),
    loadRepeatCustomerSummary(),
    loadInsights(),
    loadDataQuality(),
    loadMetadata(),
  ]);

  return {
    kpiSummary,
    channelPerformance,
    ticketTypePerformance,
    priorityPerformance,
    productPerformance,
    subjectPerformance,
    monthlyTrends,
    csatAnalysis,
    serviceTimeAnalysis,
    ticketTypePriority,
    ticketTypeChannel,
    ticketTypeChannelCSAT,
    ticketTypeChannelService,
    customerSummary,
    repeatCustomerSummary,
    insights,
    dataQuality,
    metadata,
  };
}

// Helper: get KPI value by name
export function getKPI(kpiSummary, name) {
  const row = kpiSummary.find(r => r.kpi === name);
  return row ? row.value : null;
}

// Number formatters
export function formatNumber(n) {
  if (n === null || n === undefined || isNaN(n)) return 'N/A';
  return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatDecimal(n, digits = 2) {
  if (n === null || n === undefined || isNaN(n)) return 'N/A';
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatPercent(n, digits = 1) {
  if (n === null || n === undefined || isNaN(n)) return 'N/A';
  return `${Number(n).toFixed(digits)}%`;
}

export function formatCSAT(n) {
  if (n === null || n === undefined || isNaN(n)) return 'No rating';
  return `${Number(n).toFixed(2)} / 5`;
}

export function formatHours(n) {
  if (n === null || n === undefined || isNaN(n)) return 'N/A';
  return `${Number(n).toFixed(2)} hrs`;
}

// Filter tickets data
export function filterTickets(tickets, filters) {
  return tickets.filter(t => {
    if (filters.purchase_year && t.purchase_year !== filters.purchase_year) return false;
    if (filters.purchase_month_name && t.purchase_month_name !== filters.purchase_month_name) return false;
    if (filters.ticket_type && t.ticket_type !== filters.ticket_type) return false;
    if (filters.ticket_subject && t.ticket_subject !== filters.ticket_subject) return false;
    if (filters.ticket_priority && t.ticket_priority !== filters.ticket_priority) return false;
    if (filters.ticket_channel && t.ticket_channel !== filters.ticket_channel) return false;
    if (filters.product_purchased && t.product_purchased !== filters.product_purchased) return false;
    if (filters.ticket_status && t.ticket_status !== filters.ticket_status) return false;
    if (filters.customer_gender && t.customer_gender !== filters.customer_gender) return false;
    return true;
  });
}

// Compute KPIs from filtered ticket data
export function computeFilteredKPIs(tickets) {
  const total = tickets.length;
  const closed = tickets.filter(t => t.is_closed === 1).length;
  const pending = tickets.filter(t => t.is_pending_customer_response === 1).length;
  const open = tickets.filter(t => t.is_open === 1).length;

  const rated = tickets.filter(t => t.has_csat === 1 && t.customer_satisfaction_rating != null);
  const avgCSAT = rated.length > 0
    ? rated.reduce((s, t) => s + t.customer_satisfaction_rating, 0) / rated.length
    : null;

  const validService = tickets.filter(t => t.has_valid_service_duration === 1 && t.response_to_resolution_hours != null);
  const avgServiceHours = validService.length > 0
    ? validService.reduce((s, t) => s + t.response_to_resolution_hours, 0) / validService.length
    : null;

  const durationCoverage = closed > 0 ? (validService.length / closed) * 100 : null;

  return {
    total, closed, pending, open,
    avgCSAT, avgServiceHours,
    validServiceCount: validService.length,
    durationCoverage,
    ratedCount: rated.length,
  };
}

// Aggregate tickets by a dimension
export function aggregateBy(tickets, key) {
  const groups = {};
  tickets.forEach(t => {
    const val = t[key] || 'Unknown';
    if (!groups[val]) {
      groups[val] = { label: val, total: 0, closed: 0, open: 0, pending: 0, csatSum: 0, csatCount: 0, serviceSum: 0, serviceCount: 0 };
    }
    const g = groups[val];
    g.total++;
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
  return Object.values(groups).map(g => ({
    ...g,
    avgCSAT: g.csatCount > 0 ? g.csatSum / g.csatCount : null,
    avgServiceHours: g.serviceCount > 0 ? g.serviceSum / g.serviceCount : null,
    pendingRate: g.total > 0 ? (g.pending / g.total) * 100 : 0,
    resolutionRate: g.total > 0 ? (g.closed / g.total) * 100 : 0,
  }));
}

// CHART_COLORS
export const CHART_COLORS = [
  '#6366f1', '#06b6d4', '#10b981', '#f59e0b',
  '#f43f5e', '#8b5cf6', '#3b82f6', '#f97316',
];

export const STATUS_COLORS = {
  'Closed': '#10b981',
  'Open': '#3b82f6',
  'Pending Customer Response': '#f59e0b',
};

export const PRIORITY_COLORS = {
  'Critical': '#f43f5e',
  'High': '#f97316',
  'Medium': '#f59e0b',
  'Low': '#06b6d4',
};

export const CHANNEL_COLORS = {
  'Chat': '#6366f1',
  'Email': '#06b6d4',
  'Phone': '#10b981',
  'Social Media': '#f59e0b',
};
