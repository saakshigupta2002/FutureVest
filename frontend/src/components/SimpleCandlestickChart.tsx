import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { API_HOSTS } from '../config';

// Types based on your exact API response
interface ChartDataPoint {
  Close: number;
  Date: string;
  Dividends: number;
  High: number;
  Low: number;
  Open: number;
  "Stock Splits": number;
  Volume: number;
}

interface SimpleCandlestickChartProps {
  symbol: string;
  height?: number;
}

// Styled Components
const ChartWrapper = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin: 20px 0;
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ChartTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
`;

const TimeframeButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const TimeframeButton = styled.button<{ active: boolean }>`
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background: ${props => props.active ? '#007bff' : '#f8f9fa'};
  color: ${props => props.active ? 'white' : '#666'};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.active ? '#0056b3' : '#e9ecef'};
  }
`;

const StatusMessage = styled.div<{ type: 'loading' | 'error' | 'success' }>`
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
  
  ${props => {
    switch (props.type) {
      case 'loading':
        return 'background: #e3f2fd; color: #1976d2; border-left: 4px solid #1976d2;';
      case 'error':
        return 'background: #ffebee; color: #c62828; border-left: 4px solid #c62828;';
      case 'success':
        return 'background: #e8f5e8; color: #2e7d32; border-left: 4px solid #2e7d32;';
    }
  }}
`;

const ChartContainer = styled.div<{ height: number }>`
  height: ${props => props.height}px;
  width: 100%;
`;

const DataInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  font-size: 12px;
  color: #666;
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
`;

export const SimpleCandlestickChart: React.FC<SimpleCandlestickChartProps> = ({
  symbol,
  height = 400
}) => {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<string>('1mo');
  const [chartType, setChartType] = useState<'candlestick' | 'line' | 'volume'>('candlestick');

  useEffect(() => {
    fetchChartData();
  }, [symbol, timeframe]);

  const fetchChartData = async () => {
    if (!symbol) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_HOSTS.stocks}/stock/${symbol}/chart?interval=1d`);
      if (!response.ok) throw new Error('Failed to fetch chart data');
      const data: ChartDataPoint[] = await response.json();
      setChartData(data);
    } catch (err) {
      setError('Failed to fetch chart data');
    } finally {
      setLoading(false);
    }
  };

  // Data validation helpers
  const isValidCandlestick = (d: ChartDataPoint) =>
    d && typeof d.Open === 'number' && typeof d.High === 'number' && typeof d.Low === 'number' && typeof d.Close === 'number' && typeof d.Date === 'string';
  const isValidLine = (d: ChartDataPoint) =>
    d && typeof d.Close === 'number' && typeof d.Date === 'string';
  const isValidVolume = (d: ChartDataPoint) =>
    d && typeof d.Volume === 'number' && typeof d.Date === 'string';

  // Data transformation for ApexCharts
  const getSeries = () => {
    if (chartType === 'candlestick') {
      const filtered = chartData.filter(isValidCandlestick).map(d => ({
        x: d.Date,
        y: [d.Open, d.High, d.Low, d.Close]
      })).filter(point =>
        Array.isArray(point.y) &&
        point.y.length === 4 &&
        point.y.every(val => typeof val === 'number' && !isNaN(val))
      );
      return [{ data: filtered }];
    } else if (chartType === 'line') {
      return [{
        name: 'Close',
        data: chartData.filter(isValidLine).map(d => ({ x: d.Date, y: d.Close }))
      }];
    } else if (chartType === 'volume') {
      return [{
        name: 'Volume',
        data: chartData.filter(isValidVolume).map(d => ({ x: d.Date, y: d.Volume }))
      }];
    }
    return [];
  };

  const getOptions = (): ApexOptions => {
    return {
      chart: {
        type: chartType === 'volume' ? 'bar' : chartType,
        height,
        toolbar: { show: true }
      },
      xaxis: {
        type: 'category',
        labels: { rotate: -45 }
      },
      yaxis: {
        title: {
          text: chartType === 'volume' ? 'Volume' : 'Price'
        }
      },
      title: {
        text: symbol,
        align: 'left',
        style: { fontSize: '16px', fontWeight: 600 }
      },
      tooltip: {
        enabled: true
      }
    };
  };

  // Data validation for rendering
  let dataError: string | null = null;
  let validCandlestickData: any[] = [];
  let candlestickSeries = getSeries();
  if (!loading && !error && chartData.length > 0) {
    if (chartType === 'candlestick') {
      validCandlestickData = candlestickSeries[0]?.data || [];
      if (validCandlestickData.length === 0) {
        dataError = 'No valid candlestick data to display.';
        console.error('Invalid candlestick data:', chartData);
      }
    } else if (chartType === 'line' && chartData.filter(isValidLine).length === 0) {
      dataError = 'Chart data is missing required fields for line chart.';
      console.error('Invalid line chart data:', chartData);
    } else if (chartType === 'volume' && chartData.filter(isValidVolume).length === 0) {
      dataError = 'Chart data is missing required fields for volume chart.';
      console.error('Invalid volume chart data:', chartData);
    }
  }

  return (
    <ChartWrapper>
      <ChartHeader>
        <ChartTitle>{symbol} Chart</ChartTitle>
        <TimeframeButtons>
          <TimeframeButton active={chartType === 'candlestick'} onClick={() => setChartType('candlestick')}>Candlestick</TimeframeButton>
          <TimeframeButton active={chartType === 'line'} onClick={() => setChartType('line')}>Line</TimeframeButton>
          <TimeframeButton active={chartType === 'volume'} onClick={() => setChartType('volume')}>Volume</TimeframeButton>
        </TimeframeButtons>
      </ChartHeader>
      {loading ? (
        <StatusMessage type="loading">Loading chart data...</StatusMessage>
      ) : error ? (
        <StatusMessage type="error">{error}</StatusMessage>
      ) : chartData.length === 0 ? (
        <StatusMessage type="error">No chart data available for {symbol}.</StatusMessage>
      ) : dataError ? (
        <StatusMessage type="error">{dataError}</StatusMessage>
      ) : (chartType === 'candlestick' && (validCandlestickData.length === 0 || !Array.isArray(validCandlestickData))) ? (
        <StatusMessage type="error">No valid candlestick data to display.</StatusMessage>
      ) : (
        <ChartContainer height={height}>
          <ReactApexChart
            options={getOptions()}
            series={getSeries()}
            type={chartType === 'volume' ? 'bar' : chartType}
            height={height}
          />
        </ChartContainer>
      )}
    </ChartWrapper>
  );
};

export default SimpleCandlestickChart; 