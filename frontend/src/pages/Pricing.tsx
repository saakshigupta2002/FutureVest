import React from 'react';
import styled from 'styled-components';

const PageWrapper = styled.div`
  padding: 70px 30px;
  background: white;
  min-height: 100vh;
`;

const Heading = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  text-align: center;
  color: #333;
`;

const Subheading = styled.p`
  font-size: 1.125rem;
  text-align: center;
  color: #666;
  margin-bottom: 3rem;
`;

const PricingGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2rem;
`;

const PricingCard = styled.div`
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 8px rgba(0,0,0,0.03);
  padding: 2rem;
  max-width: 320px;
  border: 1px solid #f0f0f0;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0,0,0,0.05);
  }
`;

const PlanTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
`;

const Price = styled.p`
  font-size: 2rem;
  font-weight: 700;
  color: #444;
  margin: 0.5rem 0 1.5rem;
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 2rem 0;
`;

const FeatureItem = styled.li`
  font-size: 1rem;
  color: #666;
  margin-bottom: 0.75rem;

  &::before {
    content: '✔';
    color: #36B37E;
    margin-right: 0.5rem;
  }
`;

const Button = styled.button`
  background: #f5f5f5;
  color: #444;
  font-weight: 600;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #eee;
    box-shadow: 0 4px 8px rgba(0,0,0,0.05);
  }
`;

const Pricing: React.FC = () => {
  return (
    <PageWrapper>
      <Heading>Flexible Pricing Plans</Heading>
      <Subheading>Start investing smarter — pick a plan that fits your goals</Subheading>

      <PricingGrid>
        <PricingCard>
          <PlanTitle>Free</PlanTitle>
          <Price>$0/month</Price>
          <FeatureList>
            <FeatureItem>Search & view stock info</FeatureItem>
            <FeatureItem>Basic watchlist support</FeatureItem>
            <FeatureItem>Access to valuation models</FeatureItem>
          </FeatureList>
          <Button>Get Started</Button>
        </PricingCard>

        <PricingCard>
          <PlanTitle>Pro</PlanTitle>
          <Price>$9.99/month</Price>
          <FeatureList>
            <FeatureItem>Advanced stock screening</FeatureItem>
            <FeatureItem>Unlimited watchlists</FeatureItem>
            <FeatureItem>Email alerts & reminders</FeatureItem>
          </FeatureList>
          <Button>Upgrade to Pro</Button>
        </PricingCard>

        <PricingCard>
          <PlanTitle>Enterprise</PlanTitle>
          <Price>Contact us</Price>
          <FeatureList>
            <FeatureItem>Team dashboards</FeatureItem>
            <FeatureItem>Custom API access</FeatureItem>
            <FeatureItem>Dedicated support</FeatureItem>
          </FeatureList>
          <Button>Contact Sales</Button>
        </PricingCard>
      </PricingGrid>
    </PageWrapper>
  );
};

export default Pricing;
