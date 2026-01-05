import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Stock } from '../types/stock';
import { scanStocks, getStockDetails } from '../services/stockService';
import AlertModal from '../components/AlertModal';
import { SkeletonStockCard, SkeletonCard } from '../components/SkeletonLoader';
import { motion, AnimatePresence } from 'framer-motion';
import MiniChart from '../components/MiniChart';
import axios from '../utils/axiosInstance';
import ReactApexChart from 'react-apexcharts';
import { formatAPIChartData } from '../components/StockChartDataModel';
import { useAlerts } from '../context/AlertsContext';
import { API_HOSTS } from '../config';
import { AuthContext } from '../context/AuthContext';

const DashboardContainer = styled.div`
  background-color: var(--background-light);
  padding: 30px;
  min-height: calc(100vh - 130px);
`;

const MainContent = styled.div`
  max-width: 1280px;
  margin: 0 auto;
`;

// Updated gradient to match the design with purple tones
const WelcomeSection = styled(motion.div)`
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--purple-medium) 100%);
  border-radius: 16px;
  padding: 24px 28px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(109, 40, 217, 0.15);
  color: var(--white);
  position: relative;
  overflow: hidden;
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 300px;
    height: 100%;
    background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 100%);
    transform: skewX(-20deg) translateX(50%);
  }
`;

const WelcomeTitle = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px;
  color: var(--white);
`;

const WelcomeSubtitle = styled.p`
  font-size: 16px;
  margin: 0 0 24px;
  opacity: 0.9;
  color: var(--white);
  max-width: 600px;
`;

const WelcomeActions = styled.div`
  display: flex;
  gap: 12px;
`;

const WelcomeButton = styled.button`
  background-color: rgba(255, 255, 255, 0.2);
  color: var(--white);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.3);
  }
  
  svg {
    width: 16px;
    height: 16px;
  }
`;

const SectionTitle = styled.h2`
  font-size: 22px;
  color: var(--text-dark);
  font-weight: 600;
  margin: 0 0 20px;
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 30px;
`;

const MarketCard = styled(motion.div)`
  background-color: var(--white);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid var(--gray-light);
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(30, 58, 138, 0.08);
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const CardTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
`;

const TabsContainer = styled.div`
  display: flex;
  gap: 8px;
`;

const Tab = styled.button<{ active: boolean }>`
  background-color: ${props => props.active ? 'var(--blue-primary)' : 'var(--gray-light)'};
  color: ${props => props.active ? 'var(--white)' : 'var(--text-medium)'};
  border: none;
  border-radius: 15px;
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
`;

const StockList = styled.div`
  border-top: 1px solid var(--gray-light);
`;

const StockItem = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid var(--gray-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StockSymbol = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
`;

const StockName = styled.div`
  font-size: 14px;
  color: var(--text-medium);
  flex: 1;
  margin-left: 12px;
`;

const StockChange = styled.div<{ positive: boolean }>`
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.positive ? 'var(--success)' : 'var(--danger)'};
`;

const ScoreCircle = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--blue-ultralight);
  border: 2px solid var(--success);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--success);
`;

const WideSection = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
`;

const ChartContainer = styled.div`
  background-color: var(--white);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--gray-light);
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--gray-light);
  padding-bottom: 12px;
`;

const EventsContainer = styled.div`
  background-color: var(--white);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--gray-light);
`;

const EventsHeader = styled.div`
  margin-bottom: 20px;
  border-bottom: 1px solid var(--gray-light);
  padding-bottom: 12px;
`;

const EventCard = styled.div`
  background-color: var(--background-light);
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 12px;
`;

const EventTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
`;

const EventDate = styled.div`
  font-size: 12px;
  color: var(--text-medium);
  margin-bottom: 4px;
`;

const EventDetails = styled.div`
  font-size: 12px;
  color: var(--text-medium);
`;

const ViewAllButton = styled.button`
  background: none;
  border: none;
  color: var(--purple-primary);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:hover {
    text-decoration: underline;
  }
  
  svg {
    width: 14px;
    height: 14px;
  }
`;

const RightArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

const ScannerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

const WatchlistIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
  </svg>
);

const AlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

// Market Overview Chart wrapper
const MarketOverviewChart: React.FC<{ sp500: any[]; nasdaq: any[] }> = ({ sp500, nasdaq }) => {
  // Format data
  const spData = formatAPIChartData(sp500);
  const nsdData = formatAPIChartData(nasdaq);
  // Assemble series
  const series = [
    {
      name: 'S&P 500',
      data: spData.map(d => ({ x: new Date(d.Date).getTime(), y: d.Close }))
    },
    {
      name: 'NASDAQ',
      data: nsdData.map(d => ({ x: new Date(d.Date).getTime(), y: d.Close }))
    }
  ];
  // Configuration options
  const options = {
    chart: {
      type: 'line' as const,
      height: 300,
      toolbar: { show: false },
      zoom: { enabled: false }
    },
    stroke: { width: 2, curve: 'smooth' as const },
    grid: { show: true, borderColor: '#eee' },
    xaxis: {
      type: 'datetime' as const,
      labels: { datetimeUTC: false, style: { fontSize: '11px' } },
      axisBorder: { show: true, color: '#e0e0e0' },
      axisTicks: { show: true, color: '#e0e0e0' }
    },
    yaxis: {
      labels: { style: { fontSize: '11px' } },
      axisBorder: { show: true, color: '#e0e0e0' },
      axisTicks: { show: true, color: '#e0e0e0' }
    },
    legend: {
      show: true,
      position: 'top' as const,
      horizontalAlign: 'right' as const,
      fontSize: '13px',
      markers: { size: 8 }
    },
    tooltip: { enabled: true, x: { format: 'yyyy-MM-dd' } },
    colors: ['#36B37E', '#222']
  };
  return <ReactApexChart options={options} series={series} type="line" height={300} />;
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [marketMoversTab, setMarketMoversTab] = useState<'gainers'|'losers'>('gainers');
  const [marketMovers, setMarketMovers] = useState<{gainers: any[]; losers: any[]}>({ gainers: [], losers: [] });
  const [scoreLeaders, setScoreLeaders] = useState<any[]>([]);
  const [watchlistStocks, setWatchlistStocks] = useState<any[]>([]);
  const [marketChart, setMarketChart] = useState<any>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { addAlert } = useAlerts();
  const { username: contextUsername } = React.useContext(AuthContext);
  const username = contextUsername || localStorage.getItem('username') || 'guest';

  useEffect(() => {
    setLoading(true);
    setError(null);
    // 1. Fetch all stock data
    axios.post(`${API_HOSTS.stocks}/api/stocks/scan`, {
      marketCapRange: [0, 2_000_000_000_000],
      peRatioRange: [0, 100],
      minEarningsGrowth: 0
    }).then(res => {
      const allStocks = res.data || [];
      // 按涨跌幅百分比排序
      const withChange = allStocks.map((stock: any) => ({
        ...stock,
        changePercent: stock.previousClose ? ((stock.currentPrice - stock.previousClose) / stock.previousClose) * 100 : 0
      }));
      const gainers = [...withChange]
        .sort((a, b) => b.changePercent - a.changePercent)
        .slice(0, 3);
      const losers = [...withChange]
        .sort((a, b) => a.changePercent - b.changePercent)
        .slice(0, 3);
      const scores = [...allStocks]
        .sort((a, b) => (b.futureVestScore ?? 0) - (a.futureVestScore ?? 0))
        .slice(0, 3);
      setMarketMovers({ gainers, losers });
      setScoreLeaders(scores);
      setLoading(false);
    }).catch(e => {
      setError('Failed to load dashboard data');
      setLoading(false);
    });
    // 2. Fetch watchlist groups and details
    axios.get(`${API_HOSTS.watchlist}/api/watchlist/groups?username=${encodeURIComponent(username)}`)
      .then(async res => {
        const groups = res.data || [];
        if (!groups.length || !groups[0].items.length) return setWatchlistStocks([]);
        const items = groups[0].items.slice(0, 3);
        const details = await Promise.all(items.map((item: any) => axios.get(`${API_HOSTS.stocks}/api/stocks/stock/${item.symbol}`)));
        setWatchlistStocks(details.map(d => d.data));
      });
    // 3. Fetch index market data
    Promise.all([
      axios.get(`${API_HOSTS.stocks}/api/stocks/stock/^GSPC/chart?interval=1d&period=1mo`),
      axios.get(`${API_HOSTS.stocks}/api/stocks/stock/^IXIC/chart?interval=1d&period=1mo`)
    ]).then(([sp, nsd]) => {
      setMarketChart({ sp500: sp.data, nasdaq: nsd.data });
    });
    // 4. Event mock
    setUpcomingEvents([
      {
        title: 'CrowdStrike Holdings Q1 2026 Earnings Release',
        date: 'June 3, 2025 • After Market Close',
        details: 'Symbol: CRWD | No EPS estimate released'
      },
      {
        title: 'Dollar General Q1 2025 Earnings Release',
        date: 'June 3, 2025 • Before Market Open',
        details: 'Symbol: DG | No EPS estimate released'
      },
      {
        title: 'Hewlett Packard Enterprise Q2 2025 Earnings Release',
        date: 'June 3, 2025 • After Market Close',
        details: 'Symbol: HPE | No EPS estimate released'
      },
      {
        title: 'NIO Q1 2025 Earnings Release',
        date: 'June 3, 2025 • Before Market Open',
        details: 'Symbol: NIO | No EPS estimate released'
      },
      {
        title: 'MongoDB Q1 2026 Earnings Release',
        date: 'June 4, 2025 • Estimated',
        details: 'Symbol: MDB | No EPS estimate released'
      },
      {
        title: 'Broadcom Q2 2025 Earnings Release',
        date: 'June 5, 2025 • After Market Close',
        details: 'Symbol: AVGO | No EPS estimate released'
      },
      {
        title: 'GameStop Q1 2025 Earnings Release',
        date: 'June 5, 2025 • Estimated',
        details: 'Symbol: GME | No EPS estimate released'
      }
    ]);
  }, []);

  const handleSelectStock = (stock: Stock) => {
    navigate(`/stock/${stock.ticker}`);
  };
  
  const handleCreateAlert = (stock: Stock) => {
    const stockWithSymbol = {
      ...stock,
      symbol: stock.ticker,
      name: stock.companyName
    };
    setSelectedStock(stockWithSymbol);
    setShowAlertModal(true);
  };
  
  const handleCloseAlertModal = () => {
    setShowAlertModal(false);
    setSelectedStock(null);
  };
  
  const navigateTo = (path: string) => {
    navigate(path);
  };
  
  const getCurrentDate = () => {
    const date = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };
  
  const handleSaveAlert = (alertData: any) => {
    // Build alert object from alertData and selectedStock
    const newAlert = {
      id: Date.now().toString(),
      stockSymbol: alertData.stockSymbol,
      stockName: alertData.stockName,
      type: alertData.type,
      condition: alertData.condition,
      value: Number(alertData.value),
      notificationMethod: alertData.notificationMethod,
      duration: alertData.duration,
      createdAt: new Date().toISOString(),
      isActive: true
    };
    addAlert(newAlert);
    setShowAlertModal(false);
    setSelectedStock(null);
  };

  const marketIndices = [
    {
      name: 'S&P 500',
      value: '4,932.15',
      change: '+0.74%',
      positive: true,
      icon: 'chart-bar'
    },
    {
      name: 'DOW',
      value: '38,432.69',
      change: '+0.56%',
      positive: true,
      icon: 'chart-line'
    },
    {
      name: 'NASDAQ',
      value: '17,345.72',
      change: '+1.12%',
      positive: true,
      icon: 'chart-pie'
    }
  ];

  // Icon components
  const ArrowUpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"></line>
      <polyline points="5 12 12 5 19 12"></polyline>
    </svg>
  );
  
  const ArrowDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <polyline points="19 12 12 19 5 12"></polyline>
    </svg>
  );
  
  const ChartBarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"></line>
      <line x1="12" y1="20" x2="12" y2="4"></line>
      <line x1="6" y1="20" x2="6" y2="14"></line>
    </svg>
  );
  
  const ChartLineIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18"></path>
      <path d="M18.4 7.8l-8.5 8.4L5 12"></path>
    </svg>
  );
  
  const ChartPieIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
      <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
    </svg>
  );
  
  const getMarketIcon = (iconName: string) => {
    switch (iconName) {
      case 'chart-bar':
        return <ChartBarIcon />;
      case 'chart-line':
        return <ChartLineIcon />;
      case 'chart-pie':
        return <ChartPieIcon />;
      default:
        return <ChartBarIcon />;
    }
  };
  
  const getChangeIcon = (positive: boolean) => {
    return positive ? <ArrowUpIcon /> : <ArrowDownIcon />;
  };

  const generateChartData = () => {
    return {
      sp500: [750, 730, 740, 720, 700, 710, 690, 650, 640, 620, 630, 610, 590, 570, 550],
      nasdaq: [700, 710, 695, 705, 715, 695, 685, 670, 680, 660, 650, 640, 625, 615, 600]
    };
  };

  return (
    <DashboardContainer>
      <MainContent>
        <WelcomeSection
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <WelcomeTitle>Welcome to FutureVest</WelcomeTitle>
          <WelcomeSubtitle>
            Your personalized investment dashboard. Track markets, discover opportunities, and make informed decisions.
          </WelcomeSubtitle>
          <WelcomeActions>
            <WelcomeButton onClick={() => navigateTo('/stock-scanner')}>
              <ScannerIcon />
              Stock Scanner
            </WelcomeButton>
            <WelcomeButton onClick={() => navigateTo('/watchlist')}>
              <WatchlistIcon />
              Watchlists
            </WelcomeButton>
          </WelcomeActions>
        </WelcomeSection>
        
        <DashboardGrid>
          {/* Market Movers Card */}
          <MarketCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <CardHeader>
              <CardTitle>Market Movers</CardTitle>
              <TabsContainer>
                <Tab 
                  active={marketMoversTab === 'gainers'} 
                  onClick={() => setMarketMoversTab('gainers')}
                >
                  Gainers
                </Tab>
                <Tab 
                  active={marketMoversTab === 'losers'} 
                  onClick={() => setMarketMoversTab('losers')}
                >
                  Losers
                </Tab>
              </TabsContainer>
            </CardHeader>
            
            <StockList>
              {loading ? (
                <>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                </>
              ) : error ? (
                <StockItem><StockName>{error}</StockName></StockItem>
              ) : (marketMovers[marketMoversTab].length === 0 ? (
                <StockItem><StockName>No data</StockName></StockItem>
              ) : (
                marketMovers[marketMoversTab].map((stock, index) => (
                  <StockItem key={index} onClick={() => navigate(`/stock/${stock.symbol}`)}>
                    <StockSymbol>{stock.symbol}</StockSymbol>
                    <StockName>{stock.name}</StockName>
                    <StockChange positive={true}>{stock.currentPrice?.toFixed(2)}</StockChange>
                  </StockItem>
                ))
              ))}
            </StockList>
          </MarketCard>
          
          {/* Your Watchlist Card */}
          <MarketCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <CardHeader>
              <CardTitle>Your Watchlist</CardTitle>
              <ViewAllButton onClick={() => navigateTo('/watchlist')}>
                View All
                <RightArrowIcon />
              </ViewAllButton>
            </CardHeader>
            
            <StockList>
              {loading ? (
                <>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><StockName>Loading...</StockName><StockChange positive={true}>---</StockChange></StockItem>
                </>
              ) : error ? (
                <StockItem><StockName>{error}</StockName></StockItem>
              ) : (watchlistStocks.length === 0 ? (
                <StockItem><StockName>No data</StockName></StockItem>
              ) : (
                watchlistStocks.map((stock, index) => (
                  <StockItem key={index} onClick={() => navigate(`/stock/${stock.symbol}`)}>
                    <StockSymbol>{stock.symbol}</StockSymbol>
                    <StockName>{stock.companyName || stock.name}</StockName>
                    <StockChange positive={true}>{stock.price?.price?.toFixed(2) ?? '--'}</StockChange>
                  </StockItem>
                ))
              ))}
            </StockList>
          </MarketCard>
          
          {/* FutureVest Score Leaders */}
          <MarketCard
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <CardHeader>
              <CardTitle>FutureVest Score Leaders</CardTitle>
            </CardHeader>
            
            <StockList>
              {loading ? (
                <>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><div style={{ flex: 1 }}></div><ScoreCircle>--</ScoreCircle></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><div style={{ flex: 1 }}></div><ScoreCircle>--</ScoreCircle></StockItem>
                  <StockItem><StockSymbol style={{opacity:0.3}}>---</StockSymbol><div style={{ flex: 1 }}></div><ScoreCircle>--</ScoreCircle></StockItem>
                </>
              ) : error ? (
                <StockItem><StockName>{error}</StockName></StockItem>
              ) : (scoreLeaders.length === 0 ? (
                <StockItem><StockName>No data</StockName></StockItem>
              ) : (
                scoreLeaders.map((stock, index) => (
                  <StockItem key={index} onClick={() => navigate(`/stock/${stock.symbol}`)}>
                    <StockSymbol>{stock.symbol}</StockSymbol>
                    <div style={{ flex: 1 }}></div>
                    <ScoreCircle>{stock.futureVestScore}</ScoreCircle>
                  </StockItem>
                ))
              ))}
            </StockList>
          </MarketCard>
        </DashboardGrid>
        
        <WideSection>
          {/* Market Overview Chart */}
          <ChartContainer>
            <ChartHeader>
              <CardTitle>Market Overview</CardTitle>
            </ChartHeader>
            
            <div style={{ height: '300px' }}>
              {loading ? (
                <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-light)',border:'1px dashed var(--gray-light)',borderRadius:'8px'}}>Loading...</div>
              ) : error ? (
                <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--danger)',border:'1px dashed var(--gray-light)',borderRadius:'8px'}}>{error}</div>
              ) : !marketChart ? (
                <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-light)',border:'1px dashed var(--gray-light)',borderRadius:'8px'}}>No data</div>
              ) : (
                <MarketOverviewChart sp500={marketChart.sp500} nasdaq={marketChart.nasdaq} />
              )}
            </div>
          </ChartContainer>
          
          {/* Upcoming Events */}
          <EventsContainer>
            <EventsHeader>
              <CardTitle>Upcoming Events</CardTitle>
            </EventsHeader>
            
            {loading ? (
              <EventCard>Loading...</EventCard>
            ) : error ? (
              <EventCard>{error}</EventCard>
            ) : (upcomingEvents.length === 0 ? (
              <EventCard>No data</EventCard>
            ) : (
              upcomingEvents.map((event, index) => (
                <EventCard key={index}>
                  <EventTitle>{event.title}</EventTitle>
                  <EventDate>{event.date}</EventDate>
                  <EventDetails>{event.details}</EventDetails>
                </EventCard>
              ))
            ))}
          </EventsContainer>
        </WideSection>
      </MainContent>
      
      <AnimatePresence>
        {showAlertModal && selectedStock && (
          <AlertModal
            isOpen={showAlertModal}
            stock={{
              symbol: selectedStock.ticker || '',
              name: selectedStock.companyName || ''
            }}
            onClose={handleCloseAlertModal}
            onSave={handleSaveAlert}
          />
        )}
      </AnimatePresence>
    </DashboardContainer>
  );
};

export default Dashboard; 
