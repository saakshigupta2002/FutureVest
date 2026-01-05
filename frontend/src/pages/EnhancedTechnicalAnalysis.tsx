import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import annotationPlugin from 'chartjs-plugin-annotation';
import zoomPlugin from 'chartjs-plugin-zoom';
import 'chartjs-adapter-date-fns';
import styled from 'styled-components';

// Register the components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  annotationPlugin,
  zoomPlugin
);

const PageContainer = styled.div`
  padding: 24px 32px;
  max-width: 1400px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const StockInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const StockSymbol = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: var(--text-dark);
  margin: 0;
`;

const StockPrice = styled.div`
  display: flex;
  align-items: center;
  margin-top: 8px;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const PrimaryButton = styled.button`
  background: var(--purple-primary);
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--purple-dark);
  }
`;

const SecondaryButton = styled.button`
  background: white;
  color: var(--purple-primary);
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  border: 1px solid var(--purple-primary);
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--purple-ultralight);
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
  margin-bottom: 20px;
  align-items: center;
`;

const StockTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: var(--text-dark);
`;

const TimeframeSelector = styled.div`
  display: flex;
  gap: 2px;
  border: 1px solid var(--gray-light);
  border-radius: 6px;
  overflow: hidden;
`;

const TimeButton = styled.button<{ active: boolean }>`
  padding: 8px 16px;
  background: ${props => props.active ? 'var(--purple-primary)' : 'white'};
  color: ${props => props.active ? 'white' : 'var(--text-medium)'};
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? 'var(--purple-dark)' : 'var(--purple-ultralight)'};
  }
`;

const ChartWrapper = styled.div`
  height: 400px;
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
  
  &:hover {
    background: var(--purple-ultralight);
    transform: translateY(-2px);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
  margin-top: 24px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const StatTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: var(--text-dark);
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

// Chart Type Selector
const ChartTypeSelector = styled.div`
  display: flex;
  gap: 2px;
  border: 1px solid var(--gray-light);
  border-radius: 6px;
  overflow: hidden;
  margin-left: 16px;
`;

const ChartTypeButton = styled.button<{ active: boolean }>`
  padding: 8px 16px;
  background: ${props => props.active ? 'var(--purple-primary)' : 'white'};
  color: ${props => props.active ? 'white' : 'var(--text-medium)'};
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: ${props => props.active ? 'var(--purple-dark)' : 'var(--purple-ultralight)'};
  }
`;

const ControlsWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const EnhancedTechnicalAnalysis: React.FC = () => {
  const { ticker = 'AAPL' } = useParams<{ ticker?: string }>();
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<'1d' | '1w' | '1m' | '3m' | '1y' | '5y'>('1m');
  const [chartType, setChartType] = useState<'line' | 'candlestick' | 'area'>('line');
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['SMA']);
  const chartRef = useRef<any>(null);
  
  // Simulate loading chart data
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    setLoading(true);
    
    // Simulate API call for chart data
    setTimeout(() => {
      const dates: Date[] = [];
      const opens: number[] = [];
      const highs: number[] = [];
      const lows: number[] = [];
      const closes: number[] = [];
      const volumes: number[] = [];
      const sma20: (number | null)[] = [];
      const ema9: (number | null)[] = [];
      const rsi: number[] = [];
      
      // Generate mock data
      const today = new Date();
      let price = 150;
      
      for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        dates.push(date);
        
        // Generate OHLC data
        const change = (Math.random() - 0.5) * 5;
        const open = price;
        price = price + change;
        const close = price;
        const high = Math.max(open, close) + Math.random() * 2;
        const low = Math.min(open, close) - Math.random() * 2;
        
        opens.push(open);
        closes.push(close);
        highs.push(high);
        lows.push(low);
        
        // Generate volume
        volumes.push(Math.random() * 10000000 + 5000000);
        
        // Add SMA 20
        if (i <= 20) {
          const sum = closes.slice(-20).reduce((a: number, b: number) => a + b, 0);
          sma20.push(sum / 20);
        } else {
          sma20.push(null);
        }
        
        // Add EMA 9
        if (i <= 9) {
          const sum = closes.slice(-9).reduce((a: number, b: number) => a + b, 0);
          ema9.push(sum / 9);
        } else {
          ema9.push(null);
        }
        
        // Add RSI (simplified)
        rsi.push(Math.random() * 40 + 30);
      }
      
      setChartData({
        dates,
        opens,
        highs,
        lows,
        closes,
        volumes,
        sma20,
        ema9,
        rsi
      });
      
      setLoading(false);
    }, 1000);
  }, [timeframe, ticker]);
  
  const toggleIndicator = (indicator: string) => {
    if (activeIndicators.includes(indicator)) {
      setActiveIndicators(activeIndicators.filter(i => i !== indicator));
    } else {
      setActiveIndicators([...activeIndicators, indicator]);
    }
  };
  
  // Format chart data for Chart.js
  const getChartData = () => {
    if (!chartData) return { datasets: [] };
    
    const datasets: any[] = [];
    
    // For candlestick chart
    if (chartType === 'candlestick') {
      datasets.push({
        label: ticker,
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          o: chartData.opens[i],
          h: chartData.highs[i],
          l: chartData.lows[i],
          c: chartData.closes[i]
        })),
        type: 'candlestick',
        borderColor: function(context: any) {
          const index = context.dataIndex;
          const value = context.dataset.data[index];
          return value.o > value.c ? 'rgb(235, 83, 83)' : 'rgb(75, 192, 112)';
        },
        borderWidth: 1,
        color: {
          up: 'rgb(75, 192, 112)',
          down: 'rgb(235, 83, 83)',
          unchanged: 'rgb(90, 90, 90)',
        }
      });
    } else {
      // For line chart
      datasets.push({
        label: ticker,
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          y: chartData.closes[i]
        })),
        borderColor: 'var(--purple-primary)',
        backgroundColor: chartType === 'area' ? 'rgba(81, 36, 122, 0.2)' : undefined,
        fill: chartType === 'area',
        tension: 0.1,
      });
    }
    
    // Add technical indicators
    if (activeIndicators.includes('SMA')) {
      datasets.push({
        label: 'SMA (20)',
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          y: chartData.sma20[i]
        })),
        borderColor: 'rgb(53, 162, 235)',
        borderWidth: 1.5,
        pointRadius: 0,
        borderDash: [],
      });
    }
    
    if (activeIndicators.includes('EMA')) {
      datasets.push({
        label: 'EMA (9)',
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          y: chartData.ema9[i]
        })),
        borderColor: 'rgb(255, 159, 64)',
        borderWidth: 1.5,
        pointRadius: 0,
        borderDash: [5, 5],
      });
    }
    
    if (activeIndicators.includes('Volume')) {
      datasets.push({
        label: 'Volume',
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          y: chartData.volumes[i]
        })),
        backgroundColor: 'rgba(81, 36, 122, 0.3)',
        borderColor: 'rgba(81, 36, 122, 0.5)',
        borderWidth: 1,
        yAxisID: 'volume',
        type: 'bar',
      });
    }
    
    if (activeIndicators.includes('RSI')) {
      datasets.push({
        label: 'RSI (14)',
        data: chartData.dates.map((date: Date, i: number) => ({
          x: date,
          y: chartData.rsi[i]
        })),
        borderColor: 'rgb(255, 99, 132)',
        borderWidth: 1.5,
        pointRadius: 0,
        yAxisID: 'rsi',
      });
    }
    
    return { datasets };
  };
  
  // Chart options
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            if (context.parsed.y !== null) {
              return `${label}: $${context.parsed.y.toFixed(2)}`;
            }
            return label;
          }
        }
      },
      zoom: {
        pan: {
          enabled: true,
          mode: 'x' as const,
        },
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true,
          },
          mode: 'x' as const,
        },
      },
    },
    scales: {
      x: {
        type: 'time' as const,
        time: {
          unit: timeframe === '1d' ? 'hour' as const :
               timeframe === '1w' ? 'day' as const :
               timeframe === '1m' ? 'day' as const :
               timeframe === '3m' ? 'week' as const :
               'month' as const,
        },
        grid: {
          display: false,
        }
      },
      y: {
        position: 'right' as const,
        beginAtZero: false,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        }
      },
      ...(activeIndicators.includes('Volume') ? {
        volume: {
          position: 'left' as const,
          beginAtZero: true,
          grid: {
            display: false,
          },
        }
      } : {}),
      ...(activeIndicators.includes('RSI') ? {
        rsi: {
          position: 'left' as const,
          min: 0,
          max: 100,
          grid: {
            display: false,
          },
        }
      } : {})
    },
  };
  
  // Calculate support and resistance levels
  const getSupportResistanceLevels = () => {
    if (!chartData || !chartData.closes) return { support: 0, resistance: 0 };
    
    const prices = [...chartData.closes].sort((a: number, b: number) => a - b);
    const supportIdx = Math.floor(prices.length * 0.2);
    const resistanceIdx = Math.floor(prices.length * 0.8);
    
    return {
      support: prices[supportIdx],
      resistance: prices[resistanceIdx],
    };
  };
  
  const { support, resistance } = chartData ? getSupportResistanceLevels() : { support: 0, resistance: 0 };
  
  // Reset zoom
  const handleResetZoom = () => {
    if (chartRef.current) {
      chartRef.current.resetZoom();
    }
  };

  return (
    <PageContainer className="page-container dashboard-page">
      <PageHeader>
        <StockInfo>
          <StockSymbol>{ticker}</StockSymbol>
          <StockPrice>
            {chartData && (
              <>
                <span className="text-2xl font-bold">${chartData.closes[chartData.closes.length - 1].toFixed(2)}</span>
                <span className="ml-2 text-sm font-medium text-green-600">+2.34 (+1.27%)</span>
              </>
            )}
          </StockPrice>
        </StockInfo>
        <ActionButtons>
          <PrimaryButton>Buy</PrimaryButton>
          <SecondaryButton>Sell</SecondaryButton>
        </ActionButtons>
      </PageHeader>
      
      <ChartContainer>
        <ChartHeader>
          <StockTitle>{ticker} Price Chart</StockTitle>
          <ControlsWrapper>
            <TimeframeSelector>
              {(['1d', '1w', '1m', '3m', '1y', '5y'] as const).map(tf => (
                <TimeButton
                  key={tf}
                  active={timeframe === tf}
                  onClick={() => setTimeframe(tf)}
                >
                  {tf.toUpperCase()}
                </TimeButton>
              ))}
            </TimeframeSelector>
            
            <ChartTypeSelector>
              {(['line', 'candlestick', 'area'] as const).map(type => (
                <ChartTypeButton
                  key={type}
                  active={chartType === type}
                  onClick={() => setChartType(type)}
                >
                  {type === 'line' ? 'Line' : type === 'candlestick' ? 'Candle' : 'Area'}
                </ChartTypeButton>
              ))}
            </ChartTypeSelector>
          </ControlsWrapper>
        </ChartHeader>
        
        <ChartWrapper>
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-gray-500">Loading chart data...</div>
            </div>
          ) : (
            <Chart
              ref={chartRef}
              type="line"
              options={options}
              data={getChartData()}
            />
          )}
        </ChartWrapper>
        
        <IndicatorsPanel>
          {['SMA', 'EMA', 'Bollinger', 'RSI', 'MACD', 'Volume', 'VWAP'].map(indicator => (
            <IndicatorTag
              key={indicator}
              active={activeIndicators.includes(indicator)}
              onClick={() => toggleIndicator(indicator)}
            >
              {indicator}
            </IndicatorTag>
          ))}
        </IndicatorsPanel>
      </ChartContainer>
      
      <StatsGrid>
        <StatCard>
          <StatTitle>Key Price Levels</StatTitle>
          <StatGrid>
            <StatItem>
              <StatLabel>Support</StatLabel>
              <StatValue highlight>${support.toFixed(2)}</StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>Resistance</StatLabel>
              <StatValue highlight>${resistance.toFixed(2)}</StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>Current</StatLabel>
              <StatValue>
                ${chartData?.closes[chartData.closes.length - 1]?.toFixed(2) || 'N/A'}
              </StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>Day Range</StatLabel>
              <StatValue>
                ${chartData ? Math.min(...chartData.lows).toFixed(2) : '0'} - 
                ${chartData ? Math.max(...chartData.highs).toFixed(2) : '0'}
              </StatValue>
            </StatItem>
          </StatGrid>
        </StatCard>
        
        <StatCard>
          <StatTitle>Moving Averages</StatTitle>
          <StatGrid>
            <StatItem>
              <StatLabel>SMA (20)</StatLabel>
              <StatValue>
                ${chartData?.sma20[chartData.sma20.length - 1]?.toFixed(2) || 'N/A'}
              </StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>EMA (9)</StatLabel>
              <StatValue>
                ${chartData?.ema9[chartData.ema9.length - 1]?.toFixed(2) || 'N/A'}
              </StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>SMA (50)</StatLabel>
              <StatValue>N/A</StatValue>
            </StatItem>
            
            <StatItem>
              <StatLabel>EMA (21)</StatLabel>
              <StatValue>N/A</StatValue>
            </StatItem>
          </StatGrid>
        </StatCard>
        
        <StatCard>
          <StatTitle>Technical Signals</StatTitle>
          <div className="flex items-center justify-center h-20">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">Strong Buy</div>
              <div className="text-sm text-gray-500 mt-1">16 bullish, 6 bearish indicators</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">RSI (14)</div>
              <div className="text-sm font-medium text-gray-800">56.2</div>
            </div>
            <div className="flex justify-between items-center mt-2">
              <div className="text-sm text-gray-500">MACD</div>
              <div className="text-sm font-medium text-green-600">Bullish</div>
            </div>
          </div>
        </StatCard>
      </StatsGrid>
    </PageContainer>
  );
};

export default EnhancedTechnicalAnalysis; 