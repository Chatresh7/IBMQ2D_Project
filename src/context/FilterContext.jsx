import { createContext, useContext, useState, useCallback } from 'react';

const FilterContext = createContext();

const INITIAL_FILTERS = {
  purchase_year: '',
  purchase_month_name: '',
  ticket_type: '',
  ticket_subject: '',
  ticket_priority: '',
  ticket_channel: '',
  product_purchased: '',
  ticket_status: '',
  customer_gender: '',
};

export function FilterProvider({ children }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const removeFilter = useCallback((key) => {
    setFilters(prev => ({ ...prev, [key]: '' }));
  }, []);

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  const hasFilters = activeFilterCount > 0;

  return (
    <FilterContext.Provider value={{ filters, setFilter, clearFilters, removeFilter, activeFilterCount, hasFilters }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  return useContext(FilterContext);
}
