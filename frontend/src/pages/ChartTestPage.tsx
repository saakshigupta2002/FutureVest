import React, { useState } from 'react';
import styled from 'styled-components';
import SimpleCandlestickChart from '../components/SimpleCandlestickChart';
import { API_HOSTS } from '../config';

const PageContainer = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f8f9fa;
  min-height: 100vh;
`;

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: 30px;
`;

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 10px;
`;

const PageSubtitle = styled.p`
  font-size: 16px;
  color: #666;
  margin: 0;
`;

const SymbolSelector = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
`;

const SymbolButton = styled.button<{ active: boolean }>`
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: ${props => props.active ? '#007bff' : 'white'};
  color: ${props => props.active ? 'white' : '#333'};
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  &:hover {
    background: ${props => props.active ? '#0056b3' : '#f8f9fa'};
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 30px;
  
  @media (min-width: 1400px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const APIStatus = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const StatusTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 15px 0;
`;

const StatusItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
`;

const StatusLabel = styled.span`
  font-size: 14px;
  color: #666;
`;

const StatusValue = styled.span<{ type?: 'success' | 'error' | 'warning' }>`
  font-size: 14px;
  font-weight: 500;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return 'color: #00B746;';
      case 'error':
        return 'color: #EF403C;';
      case 'warning':
        return 'color: #FF9500;';
      default:
        return 'color: #333;';
    }
  }}
`;

const TestInstructions = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const InstructionsList = styled.ol`
  margin: 15px 0;
  padding-left: 20px;
  
  li {
    margin-bottom: 8px;
    font-size: 14px;
    color: #666;
  }
`;

const ChartTestPage: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [apiStatus, setApiStatus] = useState<{
    isConnected: boolean;
    responseTime: number | null;
    dataPoints: number | null;
    lastUpdated: string | null;
  }>({
    isConnected: false,
    responseTime: null,
    dataPoints: null,
    lastUpdated: null
  });

  // Popular stocks that should work with your API
  const symbols = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA', 'AMZN'];

  // Test API connectivity
  React.useEffect(() => {
    const testAPI = async () => {
      try {
        const startTime = Date.now();
        const response = await fetch(`${API_HOSTS.stocks}/stock/AAPL/chart`);
        const endTime = Date.now();
        
        if (response.ok) {
          const data = await response.json();
          setApiStatus({
            isConnected: true,
            responseTime: endTime - startTime,
            dataPoints: Array.isArray(data) ? data.length : 0,
            lastUpdated: new Date().toLocaleTimeString()
          });
        } else {
          setApiStatus(prev => ({ 
            ...prev, 
            isConnected: false,
            lastUpdated: new Date().toLocaleTimeString()
          }));
        }
      } catch (error) {
        setApiStatus(prev => ({ 
          ...prev, 
          isConnected: false,
          lastUpdated: new Date().toLocaleTimeString()
        }));
      }
    };

    testAPI();
    // Test every 30 seconds
    const interval = setInterval(testAPI, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle>📊 Candlestick Chart Test Page</PageTitle>
        <PageSubtitle>
          Testing your existing API with beautiful candlestick charts
        </PageSubtitle>
      </PageHeader>

      <APIStatus>
        <StatusTitle>🔌 API Status</StatusTitle>
        <StatusItem>
          <StatusLabel>Connection</StatusLabel>
          <StatusValue type={apiStatus.isConnected ? 'success' : 'error'}>
            {apiStatus.isConnected ? '✅ Connected' : '❌ Disconnected'}
          </StatusValue>
        </StatusItem>
        <StatusItem>
          <StatusLabel>Response Time</StatusLabel>
          <StatusValue>
            {apiStatus.responseTime !== null ? `${apiStatus.responseTime}ms` : 'N/A'}
          </StatusValue>
        </StatusItem>
        <StatusItem>
          <StatusLabel>Data Points (AAPL)</StatusLabel>
          <StatusValue>
            {apiStatus.dataPoints !== null ? `${apiStatus.dataPoints} candles` : 'N/A'}
          </StatusValue>
        </StatusItem>
        <StatusItem>
          <StatusLabel>Last Checked</StatusLabel>
          <StatusValue>
            {apiStatus.lastUpdated || 'Never'}
          </StatusValue>
        </StatusItem>
      </APIStatus>

      <TestInstructions>
        <StatusTitle>🧪 How to Test</StatusTitle>
        <InstructionsList>
          <li>Make sure your backend is running on <code>http://localhost:5000</code></li>
          <li>Click different stock symbols below to test the chart</li>
          <li>Try different timeframes (1MO, 3MO, etc.) on each chart</li>
          <li>Use the chart toolbar to zoom, pan, and download</li>
          <li>Check the API status above to monitor connectivity</li>
        </InstructionsList>
      </TestInstructions>

      <SymbolSelector>
        {symbols.map(symbol => (
          <SymbolButton
            key={symbol}
            active={selectedSymbol === symbol}
            onClick={() => setSelectedSymbol(symbol)}
          >
            {symbol}
          </SymbolButton>
        ))}
      </SymbolSelector>

      <ChartsGrid>
        <SimpleCandlestickChart 
          symbol={selectedSymbol} 
          height={500}
        />
        
        {/* Show a second chart for comparison */}
        <SimpleCandlestickChart 
          symbol={selectedSymbol === 'AAPL' ? 'MSFT' : 'AAPL'} 
          height={500}
        />
      </ChartsGrid>

      <div style={{ marginTop: '40px', textAlign: 'center', color: '#666' }}>
        <p>
          🎉 If you can see candlestick charts above, your API is working perfectly!<br/>
          The charts show Open, High, Low, Close prices as candlesticks with volume bars.
        </p>
      </div>
    </PageContainer>
  );
};

export default ChartTestPage; 