import React, { useEffect } from 'react';
import Navigation from './components/Navigation';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Home from './pages/Home';
import StockDetail from './pages/StockDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import TechnicalAnalysis from './pages/TechnicalAnalysis';
import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import ValuationModels from './pages/ValuationModels';
import LearningCenter from './pages/LearningCenter';
import PeerComparison from './pages/PeerComparison';
import StockSearch from './pages/StockSearch';
import StockScanner from './pages/StockScanner';
import Watchlist from './pages/Watchlist';
import News from './pages/News';
import AccountSettings from './pages/AccountSettings';
import ProfileSettings from './pages/ProfileSettings';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Education from './pages/Education';
import About from './pages/About';
import Settings from './pages/Settings';
import Alerts from './pages/Alerts';
import ChartTest from './components/ChartTest';
import ChartTestPage from './pages/ChartTestPage';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import { AlertsProvider } from './context/AlertsContext';

const PageLayout = styled.div<{showSidebar: boolean}>`
  width: 100%;
  display: flex;
  padding: 0;
  margin: 0;
`;

const MainContent = styled.div<{showSidebar: boolean}>`
  width: 100%;
  margin-left: ${props => props.showSidebar ? '0' : '0'};
  transition: margin-left 0.3s ease;
`;

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: var(--background-light);
`;

const TopNavbar = styled.nav`
  background-color: var(--primary-color);
  color: var(--white);
  padding: 0.75rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 200;
  height: 52px;
`;

const MainNav = styled.nav`
  background-color: var(--white);
  padding: 1rem 2rem;
  border-bottom: 1px solid var(--gray-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
  top: 52px;
  left: 0;
  right: 0;
  z-index: 150;
  height: 78px;
`;

const Logo = styled(Link)`
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--white);
  text-decoration: none;
`;

const MainLogo = styled(Link)`
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary-color);
  text-decoration: none;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 20px;
`;

const MainNavLinks = styled.div`
  display: flex;
  gap: 20px;
`;

const NavLink = styled(Link)`
  color: var(--white);
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.2s;
  font-weight: 500;

  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const MainNavLink = styled(Link)`
  color: var(--text-medium);
  text-decoration: none;
  padding: 8px 16px;
  transition: all 0.2s;
  font-weight: 500;

  &:hover {
    color: var(--primary-color);
  }
`;

const SearchButton = styled.button`
  background-color: var(--primary-ultralight);
  color: var(--primary-color);
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: var(--primary-light);
    color: var(--white);
  }
`;

const UserActions = styled.div`
  display: flex;
  gap: 15px;
`;

const ActionButton = styled(Link)`
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
  text-decoration: none;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const PrimaryButton = styled(ActionButton)`
  background-color: var(--primary-color);
  color: var(--white);

  &:hover {
    box-shadow: 0 4px 8px rgba(30, 58, 138, 0.2);
    background-color: var(--primary-dark);
  }
`;

const SecondaryButton = styled(ActionButton)`
  color: var(--text-medium);
  border: 1px solid var(--gray-light);
  
  &:hover {
    background-color: var(--primary-ultralight);
    color: var(--primary-color);
  }
`;

const LogoutButton = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
  border: 1px solid var(--gray-light);
  background: white;
  color: var(--text-medium);
  cursor: pointer;
  &:hover {
    background-color: var(--primary-ultralight);
    color: var(--primary-color);
    transform: translateY(-2px);
  }
`;

// Wrapper component to determine if the sidebar should be shown
const AppContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { username, logout } = useContext(AuthContext);
  
  // Initialize layout density from localStorage
  useEffect(() => {
    const savedDensity = localStorage.getItem('layoutDensity');
    if (savedDensity) {
      // Remove all layout classes first
      document.body.classList.remove('compact-layout', 'normal-layout', 'spacious-layout');
      // Add the selected layout class
      document.body.classList.add(`${savedDensity}-layout`);
    } else {
      // Default to normal layout if no preference saved
      document.body.classList.add('normal-layout');
    }
  }, []);
  
  const isDashboardPage = 
    location.pathname === '/dashboard' || 
    location.pathname === '/search' || 
    location.pathname === '/scanner' || 
    location.pathname === '/stock-scanner' || 
    location.pathname === '/stock-search' || 
    location.pathname === '/watchlist' || 
    location.pathname === '/comparison' || 
    location.pathname === '/valuation-models' || 
    location.pathname === '/charts' || 
    location.pathname.startsWith('/charts/') || 
    location.pathname === '/news' || 
    location.pathname === '/learning' || 
    location.pathname === '/account' || 
    location.pathname === '/settings' || 
    location.pathname === '/alerts' || 
    location.pathname === '/explore' || 
    location.pathname === '/profile-settings';

  // Logout
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Route guard: redirect to login for protected pages when not logged in
  useEffect(() => {
    const protectedRoutes = ['/dashboard', '/watchlist', '/account', '/settings', '/alerts'];
    if (protectedRoutes.some(route => location.pathname.startsWith(route)) && !username) {
      navigate('/login');
    }
  }, [location, username, navigate]);

  return (
    <AppContainer>
      <TopNavbar>
        <Logo to="/">FutureVest</Logo>
        <NavLinks>
          <NavLink to="/news">News</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </NavLinks>
      </TopNavbar>
      
      <MainNav>
        <MainNavLinks>
          <MainNavLink to="/">Home</MainNavLink>
          <MainNavLink to="/dashboard">Dashboard</MainNavLink>
          <MainNavLink to="/features">Features</MainNavLink>
          <MainNavLink to="/pricing">Pricing</MainNavLink>
        </MainNavLinks>
        
        <UserActions>
          {username ? (
            <>
              <span style={{marginRight: 12, fontWeight: 500}}>{username}</span>
              <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
            </>
          ) : (
            <>
              <SecondaryButton to="/login">Login</SecondaryButton>
              <PrimaryButton to="/register">Sign Up</PrimaryButton>
            </>
          )}
        </UserActions>
      </MainNav>
      
      <PageLayout showSidebar={isDashboardPage}>
        {isDashboardPage && <Navigation />}
        <MainContent showSidebar={isDashboardPage}>
          <div className={`page-container ${isDashboardPage ? 'dashboard-page' : ''}`}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/stock/:ticker" element={<StockDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/features" element={<Features />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/education" element={<Education />} />
              <Route path="/about" element={<About />} />
              <Route path="/search" element={<StockSearch />} />
              <Route path="/stock-search" element={<StockSearch />} />
              <Route path="/stock-search/:symbol" element={<StockSearch />} />
              <Route path="/scanner" element={<StockScanner />} />
              <Route path="/stock-scanner" element={<StockScanner />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/comparison" element={<PeerComparison />} />
              <Route path="/charts" element={<TechnicalAnalysis />} />
              <Route path="/charts/:ticker" element={<TechnicalAnalysis />} />
              <Route path="/news" element={<News />} />
              <Route path="/learning" element={<LearningCenter />} />
              <Route path="/account" element={<AccountSettings />} />
              <Route path="/valuation-models" element={<ValuationModels />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/chart-test" element={<ChartTest />} />
              <Route path="/profile-settings" element={<ProfileSettings />} />
              <Route path="/charttestpage" element={<ChartTestPage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </MainContent>
      </PageLayout>
    </AppContainer>
  );
};

function App() {
  return (
    <AuthProvider>
      <AlertsProvider>
        <Router>
          <AppContent />
        </Router>
      </AlertsProvider>
    </AuthProvider>
  );
}

export default App;
