import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title as ChartTitle,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  ChartOptions
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';
// Now we can import the plugins
import annotationPlugin from 'chartjs-plugin-annotation';
import zoomPlugin from 'chartjs-plugin-zoom';
import InfoTooltip from '../components/InfoTooltip';
import EnhancedStockChart from '../components/EnhancedStockChart';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  TimeScale,
  ChartTitle,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin,
  zoomPlugin
);

// Styled Components
const PageContainer = styled.div`
  background-color: var(--background-light);
  padding: 30px;
  padding-left: 260px;
  min-height: calc(100vh - 130px);
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const StockInfo = styled.div``;

const StockSymbol = styled.h1`
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
  color: var(--text-dark);
  display: flex;
  align-items: center;
`;

const StockPrice = styled.div`
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const PriceChange = styled.span<{ positive: boolean }>`
  color: ${props => props.positive ? 'var(--success)' : 'var(--danger)'};
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const Button = styled.button`
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const PrimaryButton = styled(Button)`
  background-color: var(--purple-primary);
  color: white;
  border: none;
  
  &:hover {
    background-color: var(--purple-dark);
    box-shadow: 0 4px 8px rgba(75, 46, 131, 0.15);
  }
`;

const SecondaryButton = styled(Button)`
  background-color: white;
  color: var(--purple-primary);
  border: 1px solid var(--purple-light);
  
  &:hover {
    background-color: var(--purple-ultralight);
  }
`;

const ChartContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const ChartControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

const ControlGroup = styled.div`
  display: flex;
  gap: 2px;
  border: 1px solid var(--gray-light);
  border-radius: 6px;
  overflow: hidden;
`;

const ControlButton = styled.button<{ active?: boolean }>`
  padding: 8px 12px;
  background: ${props => props.active ? 'var(--purple-primary)' : 'white'};
  color: ${props => props.active ? 'white' : 'var(--text-medium)'};
  border: none;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? 'var(--purple-dark)' : 'var(--purple-ultralight)'};
    color: ${props => props.active ? 'white' : 'var(--purple-primary)'};
  }
`;

const ChartWrapper = styled.div`
  height: 500px;
  position: relative;
`;

const CanvasContainer = styled.div`
  width: 100%;
  height: 100%;
`;

const IndicatorsPanel = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--gray-light);
`;

const IndicatorTag = styled.div<{ active: boolean }>`
  padding: 6px 12px;
  border-radius: 20px;
  background: ${props => props.active ? 'var(--purple-ultralight)' : 'white'};
  color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-medium)'};
  border: 1px solid ${props => props.active ? 'var(--purple-light)' : 'var(--gray-light)'};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:hover {
    background: var(--purple-ultralight);
    color: var(--purple-primary);
    transform: translateY(-2px);
  }
`;

const DrawingToolsPanel = styled.div`
  position: absolute;
  top: 16px;
  left: 16px;
  background: white;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 10;
`;

const DrawingToolButton = styled.button<{ active?: boolean }>`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: ${props => props.active ? 'var(--purple-ultralight)' : 'white'};
  color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-medium)'};
  border: 1px solid ${props => props.active ? 'var(--purple-light)' : 'var(--gray-light)'};
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--purple-ultralight);
    color: var(--purple-primary);
  }
  
  svg {
    width: 20px;
    height: 20px;
  }
`;

const TechnicalStats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 24px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  flex: 1;
  min-width: 220px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const StatTitle = styled.h3`
  font-size: 14px;
  color: var(--text-medium);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

const StatItem = styled.div``;

const StatLabel = styled.div`
  font-size: 13px;
  color: var(--text-light);
  margin-bottom: 4px;
`;

const StatValue = styled.div<{ highlight?: boolean }>`
  font-size: 15px;
  font-weight: 600;
  color: ${props => props.highlight ? 'var(--purple-primary)' : 'var(--text-dark)'};
`;

// Types
type TimeRange = '1d' | '1w' | '1m' | '3m' | '1y' | '5y';
type ChartType = 'line' | 'candlestick' | 'bar' | 'area';
type Indicator = 'SMA' | 'EMA' | 'MACD' | 'RSI' | 'Bollinger' | 'Volume' | 'VWAP';
type DrawingTool = 'trendline' | 'horizontalLine' | 'fibonacciRetracement' | 'rectangle' | 'circle';

interface ChartPoint {
  x: Date;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

interface Annotation {
  id: string;
  type: string;
  points: { x: number; y: number }[];
  color: string;
}

// Type definition for chart dataset
interface ChartDataset {
  label: string;
  data: (number | null)[];
  borderColor: string;
  backgroundColor?: string;
  borderWidth: number;
  pointRadius: number;
  pointHoverRadius: number;
  tension: number;
  fill: boolean | number | string;
}

// Define type for chart options
type TechnicalChartOptions = ChartOptions<'line'>;

// Chart options with proper typing
const chartOptions: TechnicalChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: '', // Will be set dynamically
    },
    tooltip: {
      mode: 'index',
      intersect: false,
    }
  },
  scales: {
    y: {
      ticks: {
        callback: function(value) {
          return `$${value}`;
        },
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
  interaction: {
    mode: 'index',
    intersect: false,
  },
};

// Mock data for the chart
const generateMockData = (days: number) => {
  const data = [];
  const labels = [];
  let price = 150; // Starting price
  
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i));
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    const change = (Math.random() - 0.5) * 5;
    price += change;
    data.push(price);
  }
  
  return { labels, data };
};

// Mock technical indicators
const calculateSMA = (data: number[], period: number): (number | null)[] => {
  const result: (number | null)[] = [];
  
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(null);
      continue;
    }
    
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j];
    }
    result.push(sum / period);
  }
  
  return result;
};

const calculateEMA = (data: number[], period: number): (number | null)[] => {
  const result: (number | null)[] = [];
  const k = 2 / (period + 1);
  
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      result.push(data[0]);
      continue;
    }
    
    if (i < period) {
      result.push(null);
      continue;
    }
    
    const prevEMA = result[i - 1];
    if (prevEMA === null) {
      result.push(data[i]);
    } else {
      result.push(data[i] * k + prevEMA * (1 - k));
    }
  }
  
  return result;
};

const calculateBollingerBands = (data: number[], period: number, stdDev: number) => {
  const middle = calculateSMA(data, period);
  const upper = middle.map((value, index) => {
    if (value === null) return null;
    
    // Calculate standard deviation
    let sum = 0;
    for (let i = 0; i < period; i++) {
      if (index - i >= 0) {
        sum += Math.pow(data[index - i] - value, 2);
      }
    }
    const std = Math.sqrt(sum / period);
    
    return value + (std * stdDev);
  });
  
  const lower = middle.map((value, index) => {
    if (value === null) return null;
    
    // Calculate standard deviation
    let sum = 0;
    for (let i = 0; i < period; i++) {
      if (index - i >= 0) {
        sum += Math.pow(data[index - i] - value, 2);
      }
    }
    const std = Math.sqrt(sum / period);
    
    return value - (std * stdDev);
  });
  
  return { middle, upper, lower };
};

const calculateRSI = (data: number[], period: number): (number | null)[] => {
  const result: (number | null)[] = [];
  const changes: number[] = [];
  
  // Calculate price changes
  for (let i = 1; i < data.length; i++) {
    changes.push(data[i] - data[i - 1]);
  }
  
  // Calculate RSI
  for (let i = 0; i < data.length; i++) {
    if (i < period) {
      result.push(null);
      continue;
    }
    
    let avgGain = 0;
    let avgLoss = 0;
    
    for (let j = 0; j < period; j++) {
      const change = changes[i - j - 1];
      if (change > 0) {
        avgGain += change;
      } else {
        avgLoss += Math.abs(change);
      }
    }
    
    avgGain = avgGain / period;
    avgLoss = avgLoss / period;
    
    if (avgLoss === 0) {
      result.push(100);
    } else {
      const rs = avgGain / avgLoss;
      result.push(100 - (100 / (1 + rs)));
    }
  }
  
  return result;
};

const TechnicalAnalysis: React.FC = () => {
  const { ticker = 'AAPL' } = useParams<{ ticker?: string }>();
  const navigate = useNavigate();

  return (
    <PageContainer>
      <PageHeader>
        <StockInfo>
          <StockSymbol>{ticker}</StockSymbol>
          <StockPrice>
            {/* Price placeholder */}
          </StockPrice>
        </StockInfo>
        <ActionButtons>
          <PrimaryButton>Buy</PrimaryButton>
          <SecondaryButton>Sell</SecondaryButton>
        </ActionButtons>
      </PageHeader>
      
      <EnhancedStockChart 
        symbol={ticker}
        timeframe="1d"
        chartType="candlestick"
        activeIndicators={['SMA']}
      />
    </PageContainer>
  );
};

export default TechnicalAnalysis; 