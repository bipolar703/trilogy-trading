/**
 * Alpha Vantage Commodity Data Service
 * 
 * Maps Trilogy products to live global commodity indices.
 */

const API_KEY = import.meta.env.VITE_ALPHA_VANTAGE_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

export type CommodityType = 
  | 'WTI' 
  | 'BRENT' 
  | 'NATURAL_GAS' 
  | 'COPPER' 
  | 'ALUMINUM' 
  | 'WHEAT' 
  | 'CORN' 
  | 'COTTON' 
  | 'SUGAR' 
  | 'COFFEE';

export interface CommodityPrice {
  value: string;
  unit: string;
  date: string;
  change?: number; // Percent change from previous day
}

// Map our internal product categories to Alpha Vantage keys
export const PRODUCT_TO_COMMODITY_MAP: Record<string, CommodityType[]> = {
  metals: ['ALUMINUM', 'COPPER'],
  energy: ['BRENT', 'NATURAL_GAS'],
  petrochemicals: ['WTI'],
  fertilizers: ['NATURAL_GAS'], // Natural gas is the primary feedstock for Urea
  construction: ['ALUMINUM'], // Proximity to architectural profile demand
};

/**
 * Fetch the latest price for a given commodity
 */
export async function fetchCommodityPrice(commodity: CommodityType): Promise<CommodityPrice | null> {
  // If no API key provided, supply realistic mock data so the premium UI renders
  if (!API_KEY || API_KEY === 'YOUR_KEY') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockPrices: Record<CommodityType, CommodityPrice> = {
          'WTI': { value: '82.45', unit: 'USD/BBL', date: new Date().toISOString().split('T')[0], change: 1.2 },
          'BRENT': { value: '86.10', unit: 'USD/BBL', date: new Date().toISOString().split('T')[0], change: -0.8 },
          'NATURAL_GAS': { value: '2.85', unit: 'USD/MMBtu', date: new Date().toISOString().split('T')[0], change: 3.4 },
          'COPPER': { value: '4.15', unit: 'USD/LB', date: new Date().toISOString().split('T')[0], change: 0.5 },
          'ALUMINUM': { value: '2450', unit: 'USD/MT', date: new Date().toISOString().split('T')[0], change: -1.1 },
          'WHEAT': { value: '640', unit: 'USD/BU', date: new Date().toISOString().split('T')[0], change: 2.1 },
          'CORN': { value: '430', unit: 'USD/BU', date: new Date().toISOString().split('T')[0], change: -0.5 },
          'COTTON': { value: '85.20', unit: 'USd/LB', date: new Date().toISOString().split('T')[0], change: 0.8 },
          'SUGAR': { value: '22.30', unit: 'USd/LB', date: new Date().toISOString().split('T')[0], change: 1.5 },
          'COFFEE': { value: '185.50', unit: 'USd/LB', date: new Date().toISOString().split('T')[0], change: -2.3 },
        };
        resolve(mockPrices[commodity] || null);
      }, 1200); // Simulate network latency for the loading pulse
    });
  }

  try {
    const url = `${BASE_URL}?function=${commodity}&interval=monthly&apikey=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.data && data.data.length > 0) {
      const latest = data.data[0];
      const previous = data.data[1];
      
      let change = 0;
      if (previous && latest.value !== '.' && previous.value !== '.') {
        const currentVal = parseFloat(latest.value);
        const prevVal = parseFloat(previous.value);
        change = ((currentVal - prevVal) / prevVal) * 100;
      }

      return {
        value: latest.value === '.' ? '---' : latest.value,
        unit: data.unit || 'USD',
        date: latest.date,
        change: parseFloat(change.toFixed(2))
      };
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch commodity price:', error);
    return null;
  }
}

/**
 * Get multi-index data for a product category
 */
export async function getMarketPulse(productId: string): Promise<Record<string, CommodityPrice> | null> {
  const commodities = PRODUCT_TO_COMMODITY_MAP[productId];
  if (!commodities) return null;

  const results: Record<string, CommodityPrice> = {};
  
  for (const commodity of commodities) {
    const price = await fetchCommodityPrice(commodity);
    if (price) {
      results[commodity] = price;
    }
  }

  return Object.keys(results).length > 0 ? results : null;
}
