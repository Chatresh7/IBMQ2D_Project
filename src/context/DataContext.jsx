import { createContext, useContext, useState, useEffect } from 'react';
import { loadAllSummaryData, loadTickets } from '../data/dataService';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [summaryData, setSummaryData] = useState(null);
  const [tickets, setTickets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await loadAllSummaryData();
        setSummaryData(data);
        // Load tickets in the background after summary data
        const ticketData = await loadTickets();
        setTickets(ticketData);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <DataContext.Provider value={{ summaryData, tickets, loading, error }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
