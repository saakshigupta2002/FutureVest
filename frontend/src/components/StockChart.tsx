import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { TimeRange, StockChartData } from '../types/stock';
import { getStockChartData } from '../services/stockService';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface StockChartProps {
  ticker: string;
}

const ChartContainer = styled.div`
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin: 20px 0;
`;

const TimeRangeSelector = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
`;

const TimeButton = styled.button<{ active: boolean }>`
  padding: 8px 16px;
  margin: 0 5px;
  border: none;
  border-radius: 4px;
  background-color: ${({ active }) => active ? '#3498db' : '#f1f2f6'};
  color: ${({ active }) => active ? 'white' : '#2c3e50'};
  font-weight: ${({ active }) => active ? 'bold' : 'normal'};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${({ active }) => active ? '#2980b9' : '#e5e7eb'};
  }
`;

const LoadingOverlay = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  font-size: 1.1rem;
  color: #7f8c8d;
`;

const StockChart: React.FC<StockChartProps> = ({ ticker }) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('1m');
  const [chartData, setChartData] = useState<StockChartData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const data = await getStockChartData(ticker, selectedTimeRange);
        setChartData(data);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [ticker, selectedTimeRange]);

  const timeRanges: TimeRange[] = ['1d', '1w', '1m', '1y'];

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `${ticker} Stock Price - ${selectedTimeRange.toUpperCase()}`,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  return (
    <ChartContainer>
      <TimeRangeSelector>
        {timeRanges.map((range) => (
          <TimeButton
            key={range}
            active={selectedTimeRange === range}
            onClick={() => setSelectedTimeRange(range)}
          >
            {range.toUpperCase()}
          </TimeButton>
        ))}
      </TimeRangeSelector>

      {loading ? (
        <LoadingOverlay>Loading chart data...</LoadingOverlay>
      ) : chartData ? (
        <Line options={options} data={chartData} />
      ) : (
        <LoadingOverlay>No chart data available</LoadingOverlay>
      )}
    </ChartContainer>
  );
};

export default StockChart; 