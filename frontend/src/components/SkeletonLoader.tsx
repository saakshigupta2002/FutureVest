import React from 'react';
import styled, { keyframes } from 'styled-components';

interface SkeletonProps {
  height?: string;
  width?: string;
  borderRadius?: string;
  margin?: string;
}

const shimmer = keyframes`
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: 200px 0;
  }
`;

const SkeletonBase = styled.div<SkeletonProps>`
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200px 100%;
  animation: ${shimmer} 1.5s infinite linear;
  border-radius: ${props => props.borderRadius || '4px'};
  height: ${props => props.height || '16px'};
  width: ${props => props.width || '100%'};
  margin: ${props => props.margin || '8px 0'};
`;

export const SkeletonText = styled(SkeletonBase)`
  height: 16px;
  margin: 8px 0;
`;

export const SkeletonTitle = styled(SkeletonBase)`
  height: 24px;
  margin: 12px 0;
`;

export const SkeletonCircle = styled(SkeletonBase)`
  border-radius: 50%;
  height: ${props => props.height || '48px'};
  width: ${props => props.height || '48px'};
  margin: ${props => props.margin || '8px 0'};
`;

export const SkeletonCard = styled.div`
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #f0f0f0;
`;

interface SkeletonStockCardProps {
  count?: number;
}

export const SkeletonStockCard: React.FC<SkeletonStockCardProps> = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index}>
          <SkeletonTitle width="30%" />
          <SkeletonText width="60%" />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
            <div style={{ width: '60%' }}>
              <SkeletonText width="80%" />
              <SkeletonText width="40%" />
            </div>
            <SkeletonCircle />
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <SkeletonBase height="32px" width="48%" />
            <SkeletonBase height="32px" width="48%" />
          </div>
        </SkeletonCard>
      ))}
    </>
  );
};

interface SkeletonGridProps {
  count?: number;
}

export const SkeletonGrid: React.FC<SkeletonGridProps> = ({ count = 4 }) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
      <SkeletonStockCard count={count} />
    </div>
  );
};

export default SkeletonBase; 