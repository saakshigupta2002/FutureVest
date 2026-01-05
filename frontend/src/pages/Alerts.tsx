import React, { useState } from 'react';
import styled from 'styled-components';
import AlertModal, { AlertFormData } from '../components/AlertModal';
import { v4 as uuidv4 } from 'uuid';
import { useAlerts } from '../context/AlertsContext';

// Alert types and notification methods
export type AlertType = 'price' | 'earnings' | 'futureVestScore';
export type NotificationMethod = 'email' | 'push' | 'sms';
export type AlertDuration = '1day' | '1week' | '1month' | 'indefinite';

export interface Alert {
  id: string;
  stockSymbol: string;
  stockName: string;
  type: AlertType;
  condition: string;
  value: number;
  notificationMethod: NotificationMethod[];
  duration: AlertDuration;
  createdAt: string;
  isActive: boolean;
}

const Container = styled.div`
  padding: 24px;
  background-color: var(--background-light);
  min-height: calc(100vh - 130px);
`;

const Content = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
`;

const Subtitle = styled.p`
  color: var(--text-medium);
  margin: 8px 0 0;
  font-size: 14px;
`;

const CreateButton = styled.button`
  display: flex;
  align-items: center;
  background-color: var(--purple-primary);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  gap: 8px;
  
  &:hover {
    background-color: var(--purple-dark);
  }
  
  svg {
    width: 16px;
    height: 16px;
  }
`;

const TabBar = styled.div`
  display: flex;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  margin-bottom: 24px;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 12px 20px;
  background: transparent;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-medium)'};
  cursor: pointer;
  position: relative;
  transition: all 0.15s ease;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background-color: var(--purple-primary);
    opacity: ${props => props.active ? 1 : 0};
    transition: opacity 0.15s ease;
  }
  
  &:hover {
    color: var(--purple-primary);
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: var(--text-medium);
  
  svg {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    color: var(--gray-light);
  }
  
  h3 {
    font-size: 18px;
    font-weight: 500;
    margin: 0 0 8px;
    color: var(--text-dark);
  }
  
  p {
    font-size: 14px;
    margin: 0;
    text-align: center;
    max-width: 400px;
  }
`;

const AlertsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const AlertCard = styled.div`
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  padding: 16px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: center;
  transition: all 0.15s ease;
  
  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
`;

const IconWrapper = styled.div<{ type: AlertType }>`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${props => {
    switch(props.type) {
      case 'price': return 'rgba(98, 70, 234, 0.08)';
      case 'earnings': return 'rgba(12, 175, 130, 0.08)';
      case 'futureVestScore': return 'rgba(255, 170, 0, 0.08)';
      default: return 'rgba(98, 70, 234, 0.08)';
    }
  }};
  
  svg {
    width: 20px;
    height: 20px;
    color: ${props => {
      switch(props.type) {
        case 'price': return 'var(--purple-primary)';
        case 'earnings': return '#0CAF82';
        case 'futureVestScore': return '#FFAA00';
        default: return 'var(--purple-primary)';
      }
    }};
  }
`;

const AlertInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const StockName = styled.div`
  font-weight: 600;
  font-size: 15px;
  color: var(--text-dark);
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StockSymbol = styled.span`
  color: var(--text-medium);
  font-size: 13px;
  font-weight: 400;
`;

const AlertDetails = styled.div`
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: var(--text-medium);
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  
  svg {
    width: 14px;
    height: 14px;
    opacity: 0.5;
  }
`;

const Condition = styled.span`
  color: var(--text-dark);
  font-weight: 500;
`;

const AlertControls = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ToggleButton = styled.button<{ active: boolean }>`
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background-color: ${props => props.active ? 'var(--purple-primary)' : 'rgba(0, 0, 0, 0.1)'};
  position: relative;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
  
  &::after {
    content: '';
    position: absolute;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background-color: white;
    top: 4px;
    left: ${props => props.active ? 'calc(100% - 20px)' : '4px'};
    transition: left 0.15s ease;
  }
`;

const ActionButton = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-medium);
  transition: all 0.15s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.04);
    color: var(--text-dark);
  }
  
  svg {
    width: 16px;
    height: 16px;
  }
`;

const Alerts: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState<Alert | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'price' | 'earnings' | 'score'>('all');
  const { alerts, addAlert, toggleAlertActive, deleteAlert, updateAlert } = useAlerts();

  const filteredAlerts = activeTab === 'all' 
    ? alerts 
    : alerts.filter(alert => {
        if (activeTab === 'price') return alert.type === 'price';
        if (activeTab === 'earnings') return alert.type === 'earnings';
        if (activeTab === 'score') return alert.type === 'futureVestScore';
        return true;
      });

  const handleSaveAlert = (formData: AlertFormData) => {
    if (editingAlert) {
      // Update existing alert
      updateAlert({ ...editingAlert, ...formData, value: Number(formData.value) });
    } else {
      // Add new alert
      const newAlert: Alert = {
        id: uuidv4(),
        stockSymbol: formData.stockSymbol,
        stockName: formData.stockName,
        type: formData.type,
        condition: formData.condition,
        value: Number(formData.value),
        notificationMethod: formData.notificationMethod,
        duration: formData.duration,
        createdAt: new Date().toISOString(),
        isActive: true
      };
      addAlert(newAlert);
    }
    setShowModal(false);
    setEditingAlert(null);
  };

  // Icons
  const PlusIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );

  const PriceIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="22"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  );

  const EarningsIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      <polyline points="7.5 4.21 12 6.81 16.5 4.21"></polyline>
      <polyline points="7.5 19.79 7.5 14.6 3 12"></polyline>
      <polyline points="21 12 16.5 14.6 16.5 19.79"></polyline>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
      <line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  );

  const ScoreIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20"></path>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  );

  const DeleteIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );

  const EditIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  );

  const EmptyIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
      <line x1="12" y1="9" x2="12" y2="13"></line>
      <line x1="12" y1="17" x2="12.01" y2="17"></line>
    </svg>
  );

  const CalendarIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  );

  const BellIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  );

  const getAlertTypeIcon = (type: AlertType) => {
    switch(type) {
      case 'price': return <PriceIcon />;
      case 'earnings': return <EarningsIcon />;
      case 'futureVestScore': return <ScoreIcon />;
      default: return <PriceIcon />;
    }
  };

  const getConditionText = (alert: Alert) => {
    if (alert.type === 'price') {
      return `${alert.condition === 'above' ? 'Above' : 'Below'} $${alert.value.toFixed(2)}`;
    } else if (alert.type === 'earnings') {
      return `${alert.condition === 'beats' ? 'Beats by' : 'Misses by'} ${alert.value}%`;
    } else {
      return `${alert.condition === 'above' ? 'Above' : 'Below'} ${alert.value} points`;
    }
  };

  const getDurationText = (duration: AlertDuration) => {
    switch(duration) {
      case '1day': return '1 Day';
      case '1week': return '1 Week';
      case '1month': return '1 Month';
      case 'indefinite': return 'Indefinite';
      default: return 'Indefinite';
    }
  };

  const getNotificationText = (methods: NotificationMethod[]) => {
    if (methods.length === 1) return methods[0].charAt(0).toUpperCase() + methods[0].slice(1);
    return `${methods.length} methods`;
  };

  return (
    <Container>
      <Content>
        <Header>
          <div>
            <Title>Stock Alerts</Title>
            <Subtitle>Get notified when stocks meet your criteria</Subtitle>
          </div>
          <CreateButton onClick={() => setShowModal(true)}>
            <PlusIcon /> Create New Alert
          </CreateButton>
        </Header>
        
        <TabBar>
          <Tab 
            active={activeTab === 'all'} 
            onClick={() => setActiveTab('all')}
          >
            All Alerts
          </Tab>
          <Tab 
            active={activeTab === 'price'} 
            onClick={() => setActiveTab('price')}
          >
            Price Alerts
          </Tab>
          <Tab 
            active={activeTab === 'earnings'} 
            onClick={() => setActiveTab('earnings')}
          >
            Earnings Alerts
          </Tab>
          <Tab 
            active={activeTab === 'score'} 
            onClick={() => setActiveTab('score')}
          >
            Score Alerts
          </Tab>
        </TabBar>
        
        {filteredAlerts.length === 0 ? (
          <EmptyState>
            <EmptyIcon />
            <h3>No alerts found</h3>
            <p>Create a new alert to get notified when stocks meet your criteria</p>
          </EmptyState>
        ) : (
          <AlertsList>
            {filteredAlerts.map(alert => (
              <AlertCard key={alert.id}>
                <IconWrapper type={alert.type}>
                  {getAlertTypeIcon(alert.type)}
                </IconWrapper>
                
                <AlertInfo>
                  <StockName>
                    {alert.stockName} <StockSymbol>{alert.stockSymbol}</StockSymbol>
                  </StockName>
                  
                  <AlertDetails>
                    <DetailItem>
                      <Condition>{getConditionText(alert)}</Condition>
                    </DetailItem>
                    
                    <DetailItem>
                      <CalendarIcon />
                      {getDurationText(alert.duration)}
                    </DetailItem>
                    
                    <DetailItem>
                      <BellIcon />
                      {getNotificationText(alert.notificationMethod)}
                    </DetailItem>
                  </AlertDetails>
                </AlertInfo>
                
                <AlertControls>
                  <ToggleButton 
                    active={alert.isActive}
                    onClick={() => toggleAlertActive(alert.id)}
                    aria-label={alert.isActive ? 'Deactivate alert' : 'Activate alert'}
                  />
                  <ActionButton aria-label="Edit alert" onClick={() => { setEditingAlert(alert); setShowModal(true); }}>
                    <EditIcon />
                  </ActionButton>
                  <ActionButton 
                    onClick={() => deleteAlert(alert.id)}
                    aria-label="Delete alert"
                  >
                    <DeleteIcon />
                  </ActionButton>
                </AlertControls>
              </AlertCard>
            ))}
          </AlertsList>
        )}
      </Content>
      
      {showModal && (
        <AlertModal 
          isOpen={true}
          onClose={() => { setShowModal(false); setEditingAlert(null); }}
          onSave={handleSaveAlert}
          initialData={editingAlert ? {
            stockSymbol: editingAlert.stockSymbol,
            stockName: editingAlert.stockName,
            type: editingAlert.type,
            condition: editingAlert.condition,
            value: editingAlert.value.toString(),
            notificationMethod: editingAlert.notificationMethod,
            duration: editingAlert.duration
          } : undefined}
          isEdit={!!editingAlert}
        />
      )}
    </Container>
  );
};

export default Alerts; 
