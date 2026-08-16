import { useFilters } from '../context/FilterContext';
import { Search, X } from 'lucide-react';

const FILTER_OPTIONS = {
  purchase_year: { label: 'Year', values: [2020, 2021] },
  purchase_month_name: { label: 'Month', values: ['January','February','March','April','May','June','July','August','September','October','November','December'] },
  ticket_type: { label: 'Ticket Type', values: ['Billing Inquiry','Cancellation Request','Product Inquiry','Refund Request','Technical Issue'] },
  ticket_priority: { label: 'Priority', values: ['Critical','High','Medium','Low'] },
  ticket_channel: { label: 'Channel', values: ['Chat','Email','Phone','Social Media'] },
  ticket_status: { label: 'Status', values: ['Closed','Open','Pending Customer Response'] },
  customer_gender: { label: 'Gender', values: ['Female','Male','Other'] },
};

const PRODUCTS = [
  'Adobe Photoshop','Amazon Echo','Amazon Kindle','Apple Airpods','Asus Rog',
  'Autodesk Autocad','Bose Quietcomfort','Bose Soundlink Speaker','Canon Dslr Camera','Canon Eos',
  'Dell Xps','Dyson Vacuum Cleaner','Fitbit Charge','Fitbit Versa Smartwatch','Garmin Forerunner',
  'Google Nest','Google Pixel','Gopro Action Camera','Gopro Hero','Hp Pavilion',
  'Iphone','Lenovo Thinkpad','Lg Oled','Lg Smart Tv','Lg Washing Machine',
  'Macbook Pro','Microsoft Office','Microsoft Surface','Microsoft Xbox Controller','Nest Thermostat',
  'Nikon D','Nintendo Switch','Nintendo Switch Pro Controller','Philips Hue Lights','Playstation',
  'Roomba Robot Vacuum','Samsung Galaxy','Samsung Soundbar','Sony 4K Hdr Tv','Sony Playstation',
  'Sony Xperia','Xbox',
];

const SUBJECTS = [
  'Account access','Battery life','Cancellation request','Data loss','Delivery problem',
  'Display issue','Hardware issue','Installation support','Network problem','Payment issue',
  'Peripheral compatibility','Product compatibility','Product recommendation','Product setup',
  'Refund request','Software bug',
];

export default function FilterBar({ isOpen }) {
  const { filters, setFilter, clearFilters, removeFilter, hasFilters } = useFilters();

  if (!isOpen) return null;

  const activeFilters = Object.entries(filters).filter(([, v]) => v !== '');

  return (
    <div className="filter-bar">
      <div className="filter-bar-inner">
        {Object.entries(FILTER_OPTIONS).map(([key, opt]) => (
          <div className="filter-group" key={key}>
            <label className="filter-label">{opt.label}</label>
            <select
              className={`filter-select${filters[key] ? ' active-filter' : ''}`}
              value={filters[key]}
              onChange={e => setFilter(key, e.target.value)}
            >
              <option value="">All</option>
              {opt.values.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
        ))}

        <div className="filter-group">
          <label className="filter-label">Product</label>
          <select
            className={`filter-select${filters.product_purchased ? ' active-filter' : ''}`}
            value={filters.product_purchased}
            onChange={e => setFilter('product_purchased', e.target.value)}
          >
            <option value="">All Products</option>
            {PRODUCTS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Subject</label>
          <select
            className={`filter-select${filters.ticket_subject ? ' active-filter' : ''}`}
            value={filters.ticket_subject}
            onChange={e => setFilter('ticket_subject', e.target.value)}
          >
            <option value="">All Subjects</option>
            {SUBJECTS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="filter-group" style={{ alignSelf: 'flex-end' }}>
            <button className="clear-filters-btn" onClick={clearFilters}>
              <X size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="active-filters-strip">
          {activeFilters.map(([key, val]) => {
            const label = FILTER_OPTIONS[key]?.label || (key === 'product_purchased' ? 'Product' : key === 'ticket_subject' ? 'Subject' : key);
            return (
              <span className="active-filter-tag" key={key}>
                {label}: {val}
                <button onClick={() => removeFilter(key)} title="Remove filter">×</button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
