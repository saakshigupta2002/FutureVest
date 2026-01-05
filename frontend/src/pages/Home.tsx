import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import SearchBar from '../components/SearchBar';
import StockCard from '../components/StockCard';
import { Stock } from '../types/stock';
import { scanStocks } from '../services/stockService';

const PageContainer = styled.div`
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  color: #333;
  min-height: 100vh;
  background-color: white;
`;

const HeroSection = styled.section`
  padding: 4rem 2rem 6rem;
  background: white;
  display: flex;
  flex-direction: column;
  
  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 4rem 6rem 6rem;
  }
`;

const HeroContent = styled.div`
  max-width: 36rem;
  margin-bottom: 3rem;
  
  @media (min-width: 1024px) {
    margin-bottom: 0;
    margin-right: 3rem;
    flex-shrink: 0;
  }
`;

const HeroTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.025em;
  margin-bottom: 1.5rem;
  color: var(--purple-primary);
  
  @media (min-width: 768px) {
    font-size: 3.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  line-height: 1.5;
  color: #666;
  margin-bottom: 2rem;
`;

const HeroButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
`;

const PrimaryButton = styled.button`
  background: var(--purple-primary);
  color: white;
  padding: 0.875rem 2rem;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: 1px solid var(--purple-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--purple-dark);
  }
`;

const SecondaryButton = styled.button`
  background: white;
  color: var(--purple-primary);
  padding: 0.875rem 2rem;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  border: 1px solid #e8e8e8;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f9f9f9;
  }
`;

const HeroImage = styled.div`
  width: 100%;
  max-width: 580px;
  position: relative;
  display: flex;
  justify-content: center;
`;

const QuoteSection = styled.section`
  padding: 5rem 2rem;
  background: #f9f9f9;
  color: #333;
  
  @media (min-width: 1024px) {
    padding: 5rem 6rem;
  }
`;

const QuoteCard = styled.div`
  max-width: 48rem;
  margin: 0 auto;
  text-align: center;
`;

const QuoteText = styled.blockquote`
  font-size: 1.5rem;
  font-weight: 300;
  font-style: italic;
  line-height: 1.6;
  margin: 0 0 2rem;
  position: relative;
  color: #444;
  
  &:before {
    content: '"';
    position: absolute;
    top: -2rem;
    left: -1rem;
    font-size: 6rem;
    opacity: 0.1;
    font-family: Georgia, serif;
    color: var(--purple-primary);
  }
`;

const QuoteCitation = styled.cite`
  font-size: 1.125rem;
  font-weight: 500;
  font-style: normal;
  color: #666;
`;

const CTASECTION = styled.section`
  padding: 5rem 2rem;
  background: white;
  text-align: center;
  
  @media (min-width: 1024px) {
    padding: 5rem 6rem;
  }
`;

const CTATitle = styled.h2`
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: var(--purple-primary);
`;

const CTADescription = styled.p`
  font-size: 1.25rem;
  line-height: 1.5;
  color: #666;
  margin-bottom: 2.5rem;
  max-width: 36rem;
  margin-left: auto;
  margin-right: auto;
`;

const FooterSection = styled.footer`
  padding: 4rem 2rem;
  background: #f9f9f9;
  color: #444;
  
  @media (min-width: 1024px) {
    padding: 4rem 6rem;
  }
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  
  @media (min-width: 768px) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const FooterBrand = styled.div`
  margin-bottom: 2rem;
  
  @media (min-width: 768px) {
    margin-bottom: 0;
    margin-right: 4rem;
  }
`;

const FooterLogo = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--purple-primary);
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
`;

const LogoIcon = styled.div`
  font-size: 1.75rem;
  margin-right: 0.5rem;
  color: var(--purple-primary);
  display: flex;
  align-items: center;
`;

const FooterDescription = styled.p`
  font-size: 0.875rem;
  line-height: 1.5;
  color: #666;
  max-width: 20rem;
`;

const FooterLinks = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const FooterLinkGroup = styled.div``;

const FooterLinkGroupTitle = styled.h3`
  font-size: 0.875rem;
  font-weight: 600;
  color: #444;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const FooterLinksList = styled.ul`
  list-style-type: none;
  padding: 0;
  margin: 0;
`;

const FooterLink = styled.li`
  margin-bottom: 0.5rem;
  
  a {
    color: #666;
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.2s ease;
    cursor: pointer;
    
    &:hover {
      color: var(--purple-primary);
    }
  }
`;

const FooterBottom = styled.div`
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  @media (min-width: 768px) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const FooterCopyright = styled.p`
  font-size: 0.875rem;
  color: #666;
  margin-bottom: 1rem;
  
  @media (min-width: 768px) {
    margin-bottom: 0;
  }
`;

const FooterSocial = styled.div`
  display: flex;
  gap: 1rem;
`;

const SocialLink = styled.a`
  color: #666;
  transition: color 0.2s ease;
  
  &:hover {
    color: var(--purple-primary);
  }
  
  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

const TrendingSection = styled.section`
  padding: 5rem 2rem;
  background: white;
  
  @media (min-width: 1024px) {
    padding: 5rem 6rem;
  }
`;

const SectionTitle = styled.h2`
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-align: center;
  color: var(--purple-primary);
`;

const SectionSubtitle = styled.p`
  font-size: 1.25rem;
  line-height: 1.5;
  color: #666;
  margin-bottom: 3rem;
  text-align: center;
  max-width: 36rem;
  margin-left: auto;
  margin-right: auto;
`;

const TrendingStocksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 1.5rem;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [trendingStocks, setTrendingStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Comment out auto scanStocks useEffect
  // useEffect(() => {
  //   const fetchTrendingStocks = async () => {
  //     setLoading(true);
  //     try {
  //       // Fetch stocks with high FutureVest scores
  //       const stocks = await scanStocks({
  //         marketCapRange: [0, Infinity],
  //         peRatioRange: [0, 100],
  //         hasDividend: false,
  //         minEarningsGrowth: 0
  //       });
  //       
  //       // Sort by FutureVest score and take top 6
  //       const sorted = [...stocks].sort((a, b) => b.futureVestScore - a.futureVestScore);
  //       setTrendingStocks(sorted.slice(0, 6));
  //     } catch (error) {
  //       console.error('Error fetching trending stocks:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  //   fetchTrendingStocks();
  // }, []);

  const handleSelectStock = (stock: Stock) => {
    navigate(`/stock/${stock.ticker}`);
  };

  return (
    <PageContainer>
      <HeroSection>
        <HeroContent>
          <HeroTitle>Invest smarter with data-driven insights</HeroTitle>
          <HeroSubtitle>
            FutureVest helps you discover undervalued companies with strong growth potential through advanced analytics and valuation tools.
          </HeroSubtitle>
          <HeroButtons>
            <PrimaryButton onClick={() => navigate('/dashboard')}>Go to Dashboard</PrimaryButton>
            <SecondaryButton onClick={() => navigate('/learning')}>Learn More</SecondaryButton>
          </HeroButtons>
        </HeroContent>
        
        <HeroImage>
          <img 
            src="https://placehold.co/600x400/f9f9f9/51247A?text=FutureVest+Insights" 
            alt="FutureVest Dashboard Preview" 
            style={{ width: '100%', height: 'auto', borderRadius: '0.75rem', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)' }}
          />
        </HeroImage>
      </HeroSection>

      <QuoteSection>
        <QuoteCard>
          <QuoteText>
            "FutureVest has transformed how I research stocks. The valuation tools and analytical insights have helped me identify several undervalued companies with strong growth potential."
          </QuoteText>
          <QuoteCitation>
            — Michael C., Professional Investor
          </QuoteCitation>
        </QuoteCard>
      </QuoteSection>

      <TrendingSection>
        <SectionTitle>Trending Stocks</SectionTitle>
        <SectionSubtitle>Discover high-potential investment opportunities</SectionSubtitle>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading trending stocks...</div>
        ) : (
          <TrendingStocksGrid>
            {trendingStocks.map((stock) => (
              <StockCard 
                key={stock.id} 
                stock={stock} 
                onClick={() => handleSelectStock(stock)}
              />
            ))}
          </TrendingStocksGrid>
        )}
      </TrendingSection>

      <CTASECTION>
        <CTATitle>Ready to start your investment journey?</CTATitle>
        <CTADescription>
          Join thousands of investors who use FutureVest to discover high-potential investment opportunities.
        </CTADescription>
        <PrimaryButton onClick={() => navigate('/register')}>Create Free Account</PrimaryButton>
      </CTASECTION>

      <FooterSection>
        <FooterContent>
          <FooterBrand>
            <FooterLogo>
              <LogoIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75ZM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 0 1-1.875-1.875V8.625ZM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 0 1 3 19.875v-6.75Z" />
                </svg>
              </LogoIcon>
              FutureVest
            </FooterLogo>
            <FooterDescription>
              Advanced stock valuation and growth analysis for long-term investors.
            </FooterDescription>
          </FooterBrand>
          
          <FooterLinks>
            <FooterLinkGroup>
              <FooterLinkGroupTitle>Product</FooterLinkGroupTitle>
              <FooterLinksList>
                <FooterLink><a onClick={() => navigate('/features')}>Features</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/pricing')}>Pricing</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/dashboard')}>Dashboard</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/charts')}>Technical Analysis</a></FooterLink>
              </FooterLinksList>
            </FooterLinkGroup>
            
            <FooterLinkGroup>
              <FooterLinkGroupTitle>Resources</FooterLinkGroupTitle>
              <FooterLinksList>
                <FooterLink><a onClick={() => navigate('/learning')}>Learning Center</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/news')}>Market News</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/api')}>API</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/support')}>Support</a></FooterLink>
              </FooterLinksList>
            </FooterLinkGroup>
            
            <FooterLinkGroup>
              <FooterLinkGroupTitle>Company</FooterLinkGroupTitle>
              <FooterLinksList>
                <FooterLink><a onClick={() => navigate('/about')}>About</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/team')}>Team</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/press')}>Press</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/careers')}>Careers</a></FooterLink>
              </FooterLinksList>
            </FooterLinkGroup>
            
            <FooterLinkGroup>
              <FooterLinkGroupTitle>Legal</FooterLinkGroupTitle>
              <FooterLinksList>
                <FooterLink><a onClick={() => navigate('/privacy')}>Privacy Policy</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/terms')}>Terms of Service</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/cookies')}>Cookie Policy</a></FooterLink>
                <FooterLink><a onClick={() => navigate('/security')}>Security</a></FooterLink>
              </FooterLinksList>
            </FooterLinkGroup>
          </FooterLinks>
        </FooterContent>
        
        <FooterBottom>
          <FooterCopyright>
            © {new Date().getFullYear()} FutureVest. All rights reserved.
          </FooterCopyright>
          
          <FooterSocial>
            <SocialLink href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </SocialLink>
            <SocialLink href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </SocialLink>
            <SocialLink href="https://github.com" target="_blank" rel="noopener noreferrer">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </SocialLink>
          </FooterSocial>
        </FooterBottom>
      </FooterSection>
    </PageContainer>
  );
};

export default Home; 