import React from "react";
import styled from "styled-components";

interface ValuationCardProps {
  title: string;
  description: string;
  showTooltip: boolean;
}

const Card = styled.div`
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 20px;
  width: 100%;
  max-width: 400px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 10px;
`;

const TooltipIcon = styled.span`
  background-color: #1e3a8a;
  color: white;
  border-radius: 50%;
  padding: 2px 8px;
  font-size: 0.9rem;
  cursor: pointer;
  position: relative;
  margin-left: 8px;

  &:hover::after {
    content: attr(data-tip);
    position: absolute;
    top: 30px;
    left: -10px;
    background: #333;
    color: #fff;
    padding: 8px;
    border-radius: 6px;
    font-size: 0.85rem;
    width: 240px;
    z-index: 10;
  }
`;

const Description = styled.p`
  font-size: 0.95rem;
  color: #555;
`;

const ValuationCard: React.FC<ValuationCardProps> = ({ title, description, showTooltip }) => {
  return (
    <Card>
      <TitleRow>
        <Title>{title}</Title>
        {showTooltip && <TooltipIcon data-tip={description}>?</TooltipIcon>}
      </TitleRow>
      {!showTooltip && <Description>{description}</Description>}
    </Card>
  );
};

export default ValuationCard;
