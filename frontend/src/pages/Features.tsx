import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';

const Container = styled.div`
  padding: 80px 40px;
  background-color: white;
  min-height: 100vh;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1rem;
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  color: #666;
  max-width: 700px;
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
`;

const FeatureCard = styled.div`
  background: white;
  border-radius: 0.5rem;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  transition: all 0.2s ease;
  border: 1px solid #f0f0f0;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
  }
`;

const FeatureTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #444;
  margin-bottom: 0.5rem;
`;

const FeatureDescription = styled.p`
  color: #777;
  font-size: 1rem;
`;

const Features: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container>
      <Title>Explore Our Core Features</Title>
      <Subtitle>FutureVest gives you the tools to make smart, long-term investment decisions through detailed stock insights and advanced analytics.</Subtitle>

      <FeatureGrid>
        <FeatureCard>
          <FeatureTitle>Stock Screening</FeatureTitle>
          <FeatureDescription>Filter thousands of stocks by P/E ratio, dividend yield, sector, growth rate, and more.</FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>Valuation Metrics</FeatureTitle>
          <FeatureDescription>View real-time valuation data including FutureVest Score, PEG ratio, EPS, and earnings growth.</FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>Technical Charts</FeatureTitle>
          <FeatureDescription>Interactive charts with support for SMA, EMA, RSI, MACD, and multiple timeframes.</FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>Watchlists</FeatureTitle>
          <FeatureDescription>Create and manage personal watchlists to track your favorite stocks over time.</FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>Peer Comparison</FeatureTitle>
          <FeatureDescription>Compare key stats across similar stocks to spot undervalued opportunities.</FeatureDescription>
        </FeatureCard>

        <FeatureCard>
          <FeatureTitle>Learning Center</FeatureTitle>
          <FeatureDescription>Educational guides and definitions of metrics to help you become a smarter investor.</FeatureDescription>
        </FeatureCard>
      </FeatureGrid>
    </Container>
  );
};

export default Features;