// components/PriceAlertModal.tsx
import React, { useState } from 'react';
import styled from 'styled-components';

interface Stock {
  symbol: string;
  name: string;
  currentPrice: number;
}

interface Props {
  stock: Stock;
  onClose: () => void;
}

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(3px);
`;

const ModalCard = styled.div`
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
  width: 400px;
  overflow: hidden;
  animation: fadeIn 0.2s ease-out;
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
`;

const Title = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
`;

const Subtitle = styled.p`
  font-size: 14px;
  color: var(--text-medium);
  margin: 6px 0 0 0;
`;

const ModalContent = styled.div`
  padding: 24px;
`;

const PriceInfoSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
`;

const PriceLabel = styled.div`
  font-size: 14px;
  color: var(--text-medium);
`;

const CurrentPrice = styled.div`
  font-size: 20px;
  font-weight: 600;
  color: var(--text-dark);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
`;

const InputGroup = styled.div`
  margin-bottom: 24px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-dark);
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 15px;
  color: var(--text-dark);
  background-color: white;
  transition: all 0.15s ease;
  
  &:focus {
    outline: none;
    border-color: var(--purple-primary);
    box-shadow: 0 0 0 3px rgba(98, 70, 234, 0.1);
  }
  
  &::placeholder {
    color: var(--text-light);
  }
`;

const AlertDirection = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
`;

const DirectionButton = styled.button<{ active: boolean }>`
  flex: 1;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background-color: ${props => props.active ? 'var(--purple-ultralight)' : 'white'};
  color: ${props => props.active ? 'var(--purple-primary)' : 'var(--text-medium)'};
  border-color: ${props => props.active ? 'var(--purple-light)' : 'rgba(0, 0, 0, 0.08)'};
  transition: all 0.15s ease;
  
  &:hover {
    background-color: ${props => props.active ? 'var(--purple-ultralight)' : 'rgba(0, 0, 0, 0.02)'};
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const Button = styled.button<{ primary?: boolean }>`
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  
  background-color: ${props => props.primary ? 'var(--purple-primary)' : 'transparent'};
  color: ${props => props.primary ? 'white' : 'var(--text-medium)'};
  border: 1px solid ${props => props.primary ? 'var(--purple-primary)' : 'transparent'};
  
  &:hover {
    background-color: ${props => props.primary ? 'var(--purple-dark)' : 'rgba(0, 0, 0, 0.04)'};
  }
`;

const PriceAlertModal: React.FC<Props> = ({ stock, onClose }) => {
  const [price, setPrice] = useState(stock.currentPrice.toString());
  const [direction, setDirection] = useState<'above' | 'below'>('above');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(`Set price alert for ${stock.symbol} when price goes ${direction} $${price}`);
    onClose();
  };

  return (
    <Overlay onClick={(e) => e.target === e.currentTarget && onClose()}>
      <ModalCard>
        <ModalHeader>
          <Title>Price Alert</Title>
          <Subtitle>{stock.name} ({stock.symbol})</Subtitle>
        </ModalHeader>
        
        <ModalContent>
          <PriceInfoSection>
            <PriceLabel>Current Price</PriceLabel>
            <CurrentPrice>${stock.currentPrice.toFixed(2)}</CurrentPrice>
          </PriceInfoSection>
          
          <Form onSubmit={handleSubmit}>
            <AlertDirection>
              <DirectionButton 
                type="button"
                active={direction === 'above'} 
                onClick={() => setDirection('above')}
              >
                Price Above
              </DirectionButton>
              <DirectionButton 
                type="button"
                active={direction === 'below'} 
                onClick={() => setDirection('below')}
              >
                Price Below
              </DirectionButton>
            </AlertDirection>
            
            <InputGroup>
              <Label htmlFor="price-target">Alert Price ($)</Label>
              <Input
                id="price-target"
                type="number"
                step="0.01"
                min="0"
                placeholder="Enter target price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </InputGroup>
            
            <Actions>
              <Button type="button" onClick={onClose}>Cancel</Button>
              <Button type="submit" primary>Create Alert</Button>
            </Actions>
          </Form>
        </ModalContent>
      </ModalCard>
    </Overlay>
  );
};

export default PriceAlertModal;
