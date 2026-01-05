import React from 'react';
import MiniChart from './MiniChart';
import styled from 'styled-components';

const TestContainer = styled.div`
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
`;

const TestCase = styled.div`
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
`;

const TestTitle = styled.h3`
  margin-top: 0;
  margin-bottom: 10px;
`;

const ChartTest: React.FC = () => {
  // Test cases for different data scenarios
  const validData = [10, 15, 20, 17, 25, 30, 28];
  const singlePointData = [42];
  const emptyArray: number[] = [];
  const dataWithNaN = [10, 15, NaN, 20, 25];
  const dataWithNulls = [10, 15, null as any, 20, 25];
  const undefinedData = undefined as any;
  
  return (
    <TestContainer>
      <TestCase>
        <TestTitle>Valid Data</TestTitle>
        <MiniChart data={validData} color="#4CD964" height={40} />
      </TestCase>
      
      <TestCase>
        <TestTitle>Single Point Data</TestTitle>
        <MiniChart data={singlePointData} color="#FF3B30" height={40} />
      </TestCase>
      
      <TestCase>
        <TestTitle>Empty Array</TestTitle>
        <MiniChart data={emptyArray} color="#007AFF" height={40} />
      </TestCase>
      
      <TestCase>
        <TestTitle>Data with NaN</TestTitle>
        <MiniChart data={dataWithNaN} color="#FF9500" height={40} />
      </TestCase>
      
      <TestCase>
        <TestTitle>Data with Nulls</TestTitle>
        <MiniChart data={dataWithNulls} color="#5856D6" height={40} />
      </TestCase>
      
      <TestCase>
        <TestTitle>Undefined Data</TestTitle>
        <MiniChart data={undefinedData} color="#FF2D55" height={40} />
      </TestCase>
    </TestContainer>
  );
};

export default ChartTest; 