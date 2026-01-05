import React from 'react';
import styled from 'styled-components';
import Header from '../components/Header';
import Navigation from '../components/Navigation';

const PageContainer = styled.div`
  margin-left: 0;
  padding-top: 60px;
  min-height: 100vh;
  background-color: var(--background-light);
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 30px;
`;

const HeroSection = styled.div`
  text-align: center;
  margin-bottom: 60px;
`;

const PageHeading = styled.h1`
  font-size: 40px;
  font-weight: 800;
  color: var(--text-dark);
  margin-bottom: 16px;
`;

const Subheading = styled.p`
  font-size: 18px;
  color: var(--text-medium);
  max-width: 700px;
  margin: 0 auto 30px;
  line-height: 1.6;
`;

const MissionSection = styled.div`
  background: var(--white);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 60px;
  display: flex;
  flex-direction: column;
  
  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const MissionImage = styled.div`
  height: 300px;
  background-image: url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80');
  background-size: cover;
  background-position: center;
  
  @media (min-width: 768px) {
    width: 50%;
    height: auto;
  }
`;

const MissionContent = styled.div`
  padding: 40px;
  flex: 1;
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: var(--text-dark);
  margin-bottom: 16px;
`;

const SectionText = styled.p`
  font-size: 16px;
  color: var(--text-medium);
  line-height: 1.7;
  margin-bottom: 24px;
`;

const ValuesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 24px;
  margin-bottom: 60px;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const ValueCard = styled.div`
  background: var(--white);
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s;
  
  &:hover {
    transform: translateY(-5px);
  }
`;

const ValueIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: var(--purple-ultralight);
  color: var(--purple-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-bottom: 20px;
`;

const ValueTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 12px;
`;

const ValueText = styled.p`
  font-size: 14px;
  color: var(--text-medium);
  line-height: 1.6;
`;

const StatsSection = styled.div`
  background: linear-gradient(135deg, var(--purple-primary) 0%, var(--purple-medium) 100%);
  border-radius: 16px;
  padding: 60px 40px;
  margin-bottom: 60px;
  color: white;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 30px;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

const StatCard = styled.div`
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 42px;
  font-weight: 700;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  font-size: 16px;
  opacity: 0.9;
`;

const JoinSection = styled.div`
  background: var(--white);
  border-radius: 16px;
  padding: 60px 40px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
`;

const JoinButton = styled.a`
  display: inline-block;
  background: var(--purple-primary);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 14px 30px;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: var(--purple-dark);
  }
`;

const About: React.FC = () => {
  return (
    <>
      <Header />
      <Navigation />
      <PageContainer>
        <ContentWrapper>
          <HeroSection>
            <PageHeading>About FutureVest</PageHeading>
            <Subheading>
              Empowering everyday investors with tools to discover undervalued stocks and long-term growth opportunities.
            </Subheading>
          </HeroSection>
          
          <MissionSection>
            <MissionContent>
              <SectionTitle>Our Mission</SectionTitle>
              <SectionText>
                At FutureVest, we believe investing shouldn't be intimidating. We're building a platform that simplifies stock
                research by combining intuitive design with powerful data tools. Whether you're a beginner or an experienced investor,
                we aim to provide insights that help you make confident, data-driven decisions.
              </SectionText>
              <SectionText>
                Too often, investors rely on hype or guesswork. We created FutureVest to offer a smarter alternative—where
                valuation models, earnings data, and meaningful metrics guide your journey toward financial growth.
              </SectionText>
            </MissionContent>
            <MissionImage />
          </MissionSection>
          
          <SectionTitle style={{ textAlign: 'center', marginBottom: '30px' }}>Our Core Values</SectionTitle>
          
          <ValuesGrid>
            <ValueCard>
              <ValueIcon>💡</ValueIcon>
              <ValueTitle>Financial Education</ValueTitle>
              <ValueText>
                We believe that quality financial education should be accessible to everyone. Our platform is designed to empower users with knowledge and tools to make informed investment decisions.
              </ValueText>
            </ValueCard>
            
            <ValueCard>
              <ValueIcon>📊</ValueIcon>
              <ValueTitle>Data-Driven Insights</ValueTitle>
              <ValueText>
                We transform complex financial data into actionable insights, helping you see beyond market noise to make decisions based on solid fundamentals and technical analysis.
              </ValueText>
            </ValueCard>
            
            <ValueCard>
              <ValueIcon>🔒</ValueIcon>
              <ValueTitle>Transparency</ValueTitle>
              <ValueText>
                We're committed to transparency in all aspects of our service. From our valuation methodologies to how we present data, we make sure you understand what you're seeing.
              </ValueText>
            </ValueCard>
            
            <ValueCard>
              <ValueIcon>🚀</ValueIcon>
              <ValueTitle>Long-Term Focus</ValueTitle>
              <ValueText>
                While we track daily market movements, our tools and recommendations focus on long-term value creation and sustainable investment strategies.
              </ValueText>
            </ValueCard>
            
            <ValueCard>
              <ValueIcon>🌐</ValueIcon>
              <ValueTitle>Global Perspective</ValueTitle>
              <ValueText>
                Markets are interconnected globally. Our analysis considers international trends, currency impacts, and global economic factors that influence stock performance.
              </ValueText>
            </ValueCard>
            
            <ValueCard>
              <ValueIcon>🤝</ValueIcon>
              <ValueTitle>Community</ValueTitle>
              <ValueText>
                We foster a supportive community where investors of all experience levels can learn, share insights, and grow together in their financial journey.
              </ValueText>
            </ValueCard>
          </ValuesGrid>
          
          <StatsSection>
            <StatsGrid>
              <StatCard>
                <StatNumber>2.5M+</StatNumber>
                <StatLabel>Active Users</StatLabel>
              </StatCard>
              
              <StatCard>
                <StatNumber>8,500+</StatNumber>
                <StatLabel>Stocks Covered</StatLabel>
              </StatCard>
              
              <StatCard>
                <StatNumber>92%</StatNumber>
                <StatLabel>User Satisfaction</StatLabel>
              </StatCard>
              
              <StatCard>
                <StatNumber>27+</StatNumber>
                <StatLabel>Global Markets</StatLabel>
              </StatCard>
            </StatsGrid>
          </StatsSection>
          
          <JoinSection>
            <SectionTitle>Join Our Growing Community</SectionTitle>
            <SectionText style={{ maxWidth: '700px', margin: '0 auto 30px' }}>
              Ready to start making smarter investment decisions? Join thousands of investors who are already using FutureVest to discover opportunities and build their portfolios.
            </SectionText>
            <JoinButton href="/register">Sign Up For Free</JoinButton>
          </JoinSection>
        </ContentWrapper>
      </PageContainer>
    </>
  );
};

export default About;
