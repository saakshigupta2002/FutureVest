declare module 'react-sparklines' {
  import * as React from 'react';

  export interface SparklinesProps {
    data?: number[];
    limit?: number;
    width?: number;
    height?: number;
    margin?: number;
    min?: number;
    max?: number;
    svgWidth?: number;
    svgHeight?: number;
    preserveAspectRatio?: string;
    children?: React.ReactNode;
  }

  export class Sparklines extends React.Component<SparklinesProps> {}

  export interface SparklinesLineProps {
    color?: string;
    style?: React.CSSProperties;
    onMouseMove?: (event: React.MouseEvent) => void;
  }

  export class SparklinesLine extends React.Component<SparklinesLineProps> {}

  export interface SparklinesSpotProps {
    size?: number;
    style?: React.CSSProperties;
  }

  export class SparklinesSpots extends React.Component<SparklinesSpotProps> {}

  export class SparklinesReferenceLine extends React.Component<any> {}
  export class SparklinesNormalBand extends React.Component<any> {}
  export class SparklinesBars extends React.Component<any> {}
  export class SparklinesCurve extends React.Component<any> {}
  export class SparklinesText extends React.Component<any> {}
} 