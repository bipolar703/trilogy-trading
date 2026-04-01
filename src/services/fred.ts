/**
 * FRED (Federal Reserve Economic Data) Service
 * 
 * Specialized for fertilizer and agrochemical price indexing.
 * API Documentation: https://fred.stlouisfed.org/docs/api/fred/
 */

const API_KEY = import.meta.env.VITE_FRED_API_KEY;
const BASE_URL = 'https://api.stlouisfed.org/fred';

export interface FredDataPoint {
  date: string;
  value: string;
}

export interface FredSeriesInfo {
  id: string;
  title: string;
  units: string;
  lastUpdated: string;
  latestValue: string;
  change: number;
}

// Map our internal product categories to FRED series IDs
export const FRED_SERIES_MAP: Record<string, string[]> = {
  fertilizers: ['WPU0651', 'PCU325311325311'], // Nitrogenous Fertilizer PPI
};

const SERIES_TITLES: Record<string, string> = {
  'WPU0651': 'Nitrogenous Fertilizer PPI',
  'PCU325311325311': 'Fertilizer Manufacturing',
};

/**
 * Fetch the latest values for a FRED series
 */
export async function fetchFredSeries(seriesId: string): Promise<FredSeriesInfo | null> {
  // If no API key provided, supply realistic mock data so the premium UI renders
  if (!API_KEY || API_KEY === 'YOUR_KEY') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData: Record<string, FredSeriesInfo> = {
          'WPU0651': {
            id: 'WPU0651',
            title: SERIES_TITLES['WPU0651'],
            units: 'Index (Base 100)',
            lastUpdated: new Date().toISOString().split('T')[0],
            latestValue: '315.2',
            change: -2.4
          },
          'PCU325311325311': {
            id: 'PCU325311325311',
            title: SERIES_TITLES['PCU325311325311'],
            units: 'Index (Base 100)',
            lastUpdated: new Date().toISOString().split('T')[0],
            latestValue: '280.5',
            change: 1.1
          }
        };
        // Add random slight variation to mock data for demo purposes if not found exactly
        resolve(mockData[seriesId] || {
          id: seriesId,
          title: SERIES_TITLES[seriesId] || `Index ${seriesId}`,
          units: 'Index',
          lastUpdated: new Date().toISOString().split('T')[0],
          latestValue: (Math.random() * 100 + 100).toFixed(2),
          change: parseFloat(((Math.random() * 5) - 2.5).toFixed(2))
        });
      }, 1500); // Simulate network latency
    });
  }

  try {
    // Add &file_type=json to the request
    const url = `${BASE_URL}/series/observations?series_id=${seriesId}&api_key=${API_KEY}&file_type=json&sort_order=desc&limit=2`;
    
    // Note: FRED API doesn't support CORS. In a real production app, this would be proxied.
    // For local dev with Vite proxy or if user provides a key, we'll try it.
    const response = await fetch(url);
    const data = await response.json();

    if (data.observations && data.observations.length >= 2) {
      const latest = data.observations[0];
      const previous = data.observations[1];
      
      const currentVal = parseFloat(latest.value);
      const prevVal = parseFloat(previous.value);
      const change = ((currentVal - prevVal) / prevVal) * 100;

      return {
        id: seriesId,
        title: SERIES_TITLES[seriesId] || seriesId,
        units: 'Index (Base 100)',
        lastUpdated: latest.date,
        latestValue: latest.value,
        change: parseFloat(change.toFixed(2))
      };
    }
    return null;
  } catch (error) {
    console.error(`Failed to fetch FRED series ${seriesId}:`, error);
    return null;
  }
}

/**
 * Get economic data for a product category
 */
export async function getEconomicPulse(productId: string): Promise<FredSeriesInfo[] | null> {
  const seriesIds = FRED_SERIES_MAP[productId];
  if (!seriesIds) return null;

  const results: FredSeriesInfo[] = [];
  
  for (const id of seriesIds) {
    const info = await fetchFredSeries(id);
    if (info) results.push(info);
  }

  return results.length > 0 ? results : null;
}
