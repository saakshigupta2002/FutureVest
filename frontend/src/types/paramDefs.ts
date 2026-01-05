// Parameter type definitions
export interface Parameter {
  id: string;
  type: string;
  name: string;
  value: any;
  options?: any;
}

export interface ScanTemplate {
  id: string;
  name: string;
  parameters: Parameter[];
}

export interface Category {
  id: string;
  name: string;
  parameters: string[];
}

export const PARAM_DEFS: Record<string, Parameter> = {
  'market-cap-range': {
    id: 'market-cap-range',
    type: 'range',
    name: 'Market Cap Range',
    value: { min: 1, max: 2000 },
    options: {}
  },
  'dividend-presence': {
    id: 'dividend-presence',
    type: 'toggle',
    name: 'Dividend Presence',
    value: false,
    options: {}
  },
  'pe-ratio-range': {
    id: 'pe-ratio-range',
    type: 'range',
    name: 'P/E Ratio Range',
    value: { min: 5, max: 30 },
    options: {}
  },
  'ttm-earnings-growth': {
    id: 'ttm-earnings-growth',
    type: 'min',
    name: 'TTM Earnings Growth',
    value: 0,
    options: {}
  }
}; 