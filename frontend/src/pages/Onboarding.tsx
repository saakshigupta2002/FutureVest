import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const PageContainer = styled.div`
  min-height: 100vh;
  background-color: #F9FAFB;
`;

const OnboardingHeader = styled.header`
  background-color: #FFFFFF;
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #E5E7EB;
`;

const Logo = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--purple-primary);
  display: flex;
  align-items: center;
`;

const ProgressBar = styled.div`
  background-color: #E5E7EB;
  height: 4px;
  width: 300px;
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled.div<{ progress: number }>`
  height: 100%;
  width: ${props => props.progress}%;
  background-color: var(--purple-primary);
  transition: width 0.3s ease;
`;

const SkipButton = styled.button`
  background: transparent;
  color: #6B7280;
  border: none;
  font-size: 14px;
  cursor: pointer;
  
  &:hover {
    color: var(--purple-primary);
    text-decoration: underline;
  }
`;

const OnboardingContent = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 2rem;
`;

const StepTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 600;
  margin-bottom: 1rem;
  text-align: center;
  color: #111827;
`;

const StepDescription = styled.p`
  font-size: 1rem;
  color: #4B5563;
  margin-bottom: 2.5rem;
  text-align: center;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 3rem;
`;

const Button = styled.button`
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
`;

const PrimaryButton = styled(Button)`
  background: var(--purple-primary);
  color: white;
  border: 1px solid var(--purple-primary);
  
  &:hover {
    background: var(--purple-dark);
  }
`;

const SecondaryButton = styled(Button)`
  background: white;
  color: #4B5563;
  border: 1px solid #D1D5DB;
  
  &:hover {
    background: #F9FAFB;
  }
`;

const StepContentContainer = styled.div`
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  margin-bottom: 2rem;
`;

const StockGridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const StockCard = styled.div<{ selected: boolean }>`
  border: 2px solid ${props => props.selected ? 'var(--purple-primary)' : '#E5E7EB'};
  border-radius: 0.5rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  background-color: ${props => props.selected ? 'var(--purple-ultralight)' : 'white'};
  
  &:hover {
    border-color: ${props => props.selected ? 'var(--purple-primary)' : 'var(--purple-light)'};
  }
`;

const StockName = styled.div`
  font-weight: 500;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
`;

const StockTicker = styled.div`
  font-size: 0.75rem;
  color: #6B7280;
`;

const FeatureList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
`;

const FeatureCard = styled.div`
  border-radius: 0.5rem;
  border: 1px solid #E5E7EB;
  padding: 1.5rem;
  transition: all 0.2s;
  
  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    transform: translateY(-2px);
  }
`;

const FeatureIcon = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  background-color: var(--purple-ultralight);
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
  color: var(--purple-primary);
`;

const FeatureTitle = styled.h3`
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #111827;
`;

const FeatureDescription = styled.p`
  font-size: 0.875rem;
  color: #6B7280;
  line-height: 1.4;
`;

const PreferenceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
`;

const PreferenceCard = styled.div<{ selected: boolean }>`
  border: 2px solid ${props => props.selected ? 'var(--purple-primary)' : '#E5E7EB'};
  border-radius: 0.5rem;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
  background-color: ${props => props.selected ? 'var(--purple-ultralight)' : 'white'};
  
  &:hover {
    border-color: ${props => props.selected ? 'var(--purple-primary)' : 'var(--purple-light)'};
  }
`;

const PreferenceTitle = styled.h3`
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
`;

const PreferenceDescription = styled.p`
  font-size: 0.875rem;
  color: #6B7280;
`;

const StepDots = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 3rem;
`;

const StepDot = styled.div<{ active: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.active ? 'var(--purple-primary)' : '#E5E7EB'};
  transition: background-color 0.3s ease;
`;

const CelebrationContainer = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const CelebrationIcon = styled.div`
  width: 6rem;
  height: 6rem;
  background-color: var(--purple-ultralight);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: var(--purple-primary);
  font-size: 2.5rem;
`;

interface Stock {
  id: string;
  name: string;
  ticker: string;
  selected: boolean;
}

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [stocks, setStocks] = useState<Stock[]>([
    { id: '1', name: 'Apple Inc.', ticker: 'AAPL', selected: false },
    { id: '2', name: 'Microsoft Corp.', ticker: 'MSFT', selected: false },
    { id: '3', name: 'Amazon.com Inc.', ticker: 'AMZN', selected: false },
    { id: '4', name: 'Alphabet Inc.', ticker: 'GOOGL', selected: false },
    { id: '5', name: 'Tesla Inc.', ticker: 'TSLA', selected: false },
    { id: '6', name: 'NVIDIA Corp.', ticker: 'NVDA', selected: false },
    { id: '7', name: 'Meta Platforms Inc.', ticker: 'META', selected: false },
    { id: '8', name: 'Berkshire Hathaway', ticker: 'BRK.B', selected: false }
  ]);
  const [preferences, setPreferences] = useState({
    analysisType: '',
    emailFrequency: ''
  });
  
  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;
  
  const handleStockSelection = (id: string) => {
    setStocks(stocks.map(stock => 
      stock.id === id ? { ...stock, selected: !stock.selected } : stock
    ));
  };
  
  const handlePreferenceSelection = (type: string, value: string) => {
    setPreferences({
      ...preferences,
      [type]: value
    });
  };
  
  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleSkip = () => {
    // Navigate to dashboard
    navigate('/dashboard');
  };
  
  const handleFinish = () => {
    // Save user preferences and navigate to dashboard
    navigate('/dashboard');
  };
  
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <StepTitle>Welcome to FutureVest!</StepTitle>
            <StepDescription>
              Let's set up your account to help you get the most out of our platform and find investment opportunities that match your goals.
            </StepDescription>
            
            <StepContentContainer>
              <h2 style={{ marginBottom: '1.5rem' }}>Key Features You'll Love</h2>
              
              <FeatureList>
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Advanced Stock Screening</FeatureTitle>
                  <FeatureDescription>
                    Find potential investments matching your criteria with our powerful filters and sorting tools.
                  </FeatureDescription>
                </FeatureCard>
                
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Technical Analysis</FeatureTitle>
                  <FeatureDescription>
                    Chart patterns, indicators, and historical data analysis to identify optimal entry and exit points.
                  </FeatureDescription>
                </FeatureCard>
                
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 0 1-2.031.352 5.988 5.988 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Valuation Models</FeatureTitle>
                  <FeatureDescription>
                    Our proprietary FutureVest Score combines multiple valuation methods to identify undervalued stocks.
                  </FeatureDescription>
                </FeatureCard>
                
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Market News & Updates</FeatureTitle>
                  <FeatureDescription>
                    Stay informed with the latest market news, earnings reports, and economic data that impact your investments.
                  </FeatureDescription>
                </FeatureCard>
              </FeatureList>
            </StepContentContainer>
          </>
        );
      
      case 2:
        return (
          <>
            <StepTitle>Create Your Watchlist</StepTitle>
            <StepDescription>
              Select companies you'd like to track. You can add or remove stocks from your watchlist at any time.
            </StepDescription>
            
            <StepContentContainer>
              <h2 style={{ marginBottom: '1.5rem' }}>Popular Stocks</h2>
              
              <StockGridContainer>
                {stocks.map(stock => (
                  <StockCard 
                    key={stock.id} 
                    selected={stock.selected}
                    onClick={() => handleStockSelection(stock.id)}
                  >
                    <StockName>{stock.name}</StockName>
                    <StockTicker>{stock.ticker}</StockTicker>
                  </StockCard>
                ))}
              </StockGridContainer>
              
              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                {stocks.filter(s => s.selected).length} stocks selected
              </div>
            </StepContentContainer>
          </>
        );
      
      case 3:
        return (
          <>
            <StepTitle>Customize Your Experience</StepTitle>
            <StepDescription>
              Set your preferences to get personalized insights and notifications.
            </StepDescription>
            
            <StepContentContainer>
              <h2 style={{ marginBottom: '1.5rem' }}>Analysis Preferences</h2>
              
              <PreferenceGrid>
                <PreferenceCard 
                  selected={preferences.analysisType === 'technical'} 
                  onClick={() => handlePreferenceSelection('analysisType', 'technical')}
                >
                  <PreferenceTitle>Technical Analysis</PreferenceTitle>
                  <PreferenceDescription>
                    Focus on chart patterns, indicators, and price movements.
                  </PreferenceDescription>
                </PreferenceCard>
                
                <PreferenceCard 
                  selected={preferences.analysisType === 'fundamental'} 
                  onClick={() => handlePreferenceSelection('analysisType', 'fundamental')}
                >
                  <PreferenceTitle>Fundamental Analysis</PreferenceTitle>
                  <PreferenceDescription>
                    Focus on company financials, valuation metrics, and growth potential.
                  </PreferenceDescription>
                </PreferenceCard>
              </PreferenceGrid>
              
              <h2 style={{ margin: '2rem 0 1.5rem' }}>Email Preferences</h2>
              
              <PreferenceGrid>
                <PreferenceCard 
                  selected={preferences.emailFrequency === 'daily'} 
                  onClick={() => handlePreferenceSelection('emailFrequency', 'daily')}
                >
                  <PreferenceTitle>Daily Updates</PreferenceTitle>
                  <PreferenceDescription>
                    Receive daily market updates and watchlist alerts.
                  </PreferenceDescription>
                </PreferenceCard>
                
                <PreferenceCard 
                  selected={preferences.emailFrequency === 'weekly'} 
                  onClick={() => handlePreferenceSelection('emailFrequency', 'weekly')}
                >
                  <PreferenceTitle>Weekly Digest</PreferenceTitle>
                  <PreferenceDescription>
                    Get a weekly summary of market movements and your watchlist performance.
                  </PreferenceDescription>
                </PreferenceCard>
              </PreferenceGrid>
            </StepContentContainer>
          </>
        );
      
      case 4:
        return (
          <>
            <StepTitle>You're All Set!</StepTitle>
            <StepDescription>
              Your account is now ready. Start exploring FutureVest to discover investment opportunities.
            </StepDescription>
            
            <CelebrationContainer>
              <CelebrationIcon>
                🎉
              </CelebrationIcon>
              
              <h2>Welcome aboard!</h2>
              <p style={{ marginTop: '1rem', color: '#4B5563' }}>
                We're excited to have you join our community of smart investors.
              </p>
            </CelebrationContainer>
            
            <StepContentContainer>
              <h2 style={{ marginBottom: '1.5rem' }}>Next Steps</h2>
              
              <FeatureList>
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Explore the Dashboard</FeatureTitle>
                  <FeatureDescription>
                    Get a quick overview of market trends, your watchlist performance, and recommended stocks.
                  </FeatureDescription>
                </FeatureCard>
                
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Research a Stock</FeatureTitle>
                  <FeatureDescription>
                    Use our comprehensive analysis tools to evaluate potential investments.
                  </FeatureDescription>
                </FeatureCard>
                
                <FeatureCard>
                  <FeatureIcon>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width="24" height="24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                    </svg>
                  </FeatureIcon>
                  <FeatureTitle>Complete Your Profile</FeatureTitle>
                  <FeatureDescription>
                    Add more details to your investment profile for better personalized recommendations.
                  </FeatureDescription>
                </FeatureCard>
              </FeatureList>
            </StepContentContainer>
          </>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <PageContainer>
      <OnboardingHeader>
        <Logo>FutureVest</Logo>
        <ProgressBar>
          <ProgressFill progress={progress} />
        </ProgressBar>
        <SkipButton onClick={handleSkip}>Skip</SkipButton>
      </OnboardingHeader>
      
      <OnboardingContent>
        <StepDots>
          {[...Array(totalSteps)].map((_, index) => (
            <StepDot key={index} active={currentStep === index + 1} />
          ))}
        </StepDots>
        
        {renderStepContent()}
        
        <ButtonGroup>
          {currentStep > 1 && (
            <SecondaryButton onClick={prevStep}>Back</SecondaryButton>
          )}
          
          {currentStep < totalSteps ? (
            <PrimaryButton onClick={nextStep}>Continue</PrimaryButton>
          ) : (
            <PrimaryButton onClick={handleFinish}>Go to Dashboard</PrimaryButton>
          )}
        </ButtonGroup>
      </OnboardingContent>
    </PageContainer>
  );
};

export default Onboarding; 