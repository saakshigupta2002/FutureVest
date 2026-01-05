import React, { useState, useEffect } from 'react';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import styled from 'styled-components';
import { motion } from 'framer-motion';

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  defaultValue?: [number, number];
  values?: number[];
  onChange?: (range: [number, number]) => void;
  formatLabel?: (value: number) => string;
  label?: string;
  onRangeChange?: (range: [number, number]) => void;
  formatValue?: (value: number) => string;
}

const SliderContainer = styled.div`
  width: 100%;
  margin: 16px 0;
`;

const LabelContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: var(--purple-medium);
`;

const ValueDisplay = styled(motion.div)`
  background-color: var(--purple-ultralight);
  color: var(--purple-primary);
  border: 1px solid var(--purple-light);
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 13px;
  font-weight: 500;
`;

const StyledSlider = styled(Slider)`
  margin: 10px 0;
  
  .rc-slider-track {
    background-color: var(--purple-primary);
  }
  
  .rc-slider-handle {
    border-color: var(--purple-primary);
    background-color: var(--purple-primary);
    
    &:hover {
      border-color: var(--purple-dark);
    }
    
    &:active {
      box-shadow: 0 0 5px var(--purple-primary);
    }
  }
  
  .rc-slider-rail {
    background-color: var(--gray-light);
  }
`;

const RangeSlider: React.FC<RangeSliderProps> = ({
  min,
  max,
  step = 1,
  defaultValue = [min, max],
  values,
  onChange,
  formatValue,
  formatLabel,
  label = '',
  onRangeChange,
}) => {
  const initialRange: [number, number] = 
    (values && Array.isArray(values) && values.length === 2) 
      ? [values[0], values[1]] 
      : defaultValue;
      
  const [range, setRange] = useState<[number, number]>(initialRange);
  
  useEffect(() => {
    if (values && Array.isArray(values) && values.length === 2) {
      if (values[0] !== range[0] || values[1] !== range[1]) {
        setRange([values[0], values[1]]);
      }
    }
  }, [values]);
  
  const handleChange = (newRange: number | number[]) => {
    if (Array.isArray(newRange) && newRange.length === 2) {
      const typedRange: [number, number] = [newRange[0], newRange[1]];
      setRange(typedRange);
      if (onChange) {
        onChange(typedRange);
      }
      if (onRangeChange) {
        onRangeChange(typedRange);
      }
    }
  };
  
  const format = (value: number): string => {
    if (formatValue) {
      return formatValue(value);
    }
    if (formatLabel) {
      return formatLabel(value);
    }
    return value.toString();
  };
  
  return (
    <SliderContainer>
      {label && (
        <LabelContainer>
          <Label>{label}</Label>
          <ValueDisplay 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {format(range[0])} - {format(range[1])}
          </ValueDisplay>
        </LabelContainer>
      )}
      <StyledSlider 
        range 
        min={min} 
        max={max} 
        value={range} 
        step={step}
        onChange={handleChange}
      />
    </SliderContainer>
  );
};

export default RangeSlider; 