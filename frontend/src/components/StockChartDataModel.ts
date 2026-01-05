import { ApexOptions } from 'apexcharts';

/**
 * Chart data point structure for stock data
 */
export interface ChartDataPoint {
  Date: string;
  Open: number;
  High: number;
  Low: number;
  Close: number;
  Volume: number;
  Dividends: number;
  'Stock Splits': number;
  formattedDate?: string;
  value?: number;
  gain?: boolean;
  range?: [number, number];
}

/**
 * Chart Types
 */
export type ChartType = 'candlestick' | 'line' | 'volume';

/**
 * Chart Timeframes
 */
export type ChartTimeframe = '1h' | '1d' | '1y' | '1mo';

/**
 * Technical indicators
 */
export type TechnicalIndicator = 'SMA' | 'EMA' | 'Bollinger';

/**
 * Formats raw API response data into standard ChartDataPoint format
 * @param apiData Raw data from backend API
 * @returns Formatted ChartDataPoint array
 */
export function formatAPIChartData(apiData: any[]): ChartDataPoint[] {
  if (!Array.isArray(apiData) || !apiData.length) {
    console.warn('Invalid API data format:', apiData);
    return [];
  }

  console.log('Raw API data first item:', apiData[0]);

  return apiData.map(item => {
    // Ensure we have a Date field, use fallback if needed
    const dateStr = item.Date || item.date || item.timestamp || new Date().toISOString();
    
    // Parse date string from API
    const dateObj = new Date(dateStr);
    
    // Ensure all numeric values are correctly parsed
    const dataPoint: ChartDataPoint = {
      Date: dateStr,
      Open: parseFloat((item.Open || item.open || 0).toString()),
      High: parseFloat((item.High || item.high || 0).toString()),
      Low: parseFloat((item.Low || item.low || 0).toString()),
      Close: parseFloat((item.Close || item.close || 0).toString()),
      Volume: parseInt((item.Volume || item.volume || 0).toString(), 10),
      Dividends: parseFloat((item.Dividends || item.dividends || 0).toString()),
      'Stock Splits': parseFloat((item['Stock Splits'] || item['stock_splits'] || 0).toString()),
      formattedDate: dateObj.toLocaleDateString(),
    };
    
    // Add derived properties
    dataPoint.gain = dataPoint.Close > dataPoint.Open;
    dataPoint.range = [dataPoint.Low, dataPoint.High];
    
    return dataPoint;
  });
}

/**
 * Maps frontend timeframes to backend API interval parameters
 * @param timeframe Frontend timeframe
 * @returns API interval parameter
 */
export function getAPIIntervalFromTimeframe(timeframe: ChartTimeframe): string {
  const intervalMap: Record<ChartTimeframe, string> = {
    '1h': '5m',    // yfinance support
    '1d': '15m',   // yfinance support
    '1y': '1wk',   // 1年用周K
    '1mo': '1d'    // yfinance support
  };
  return intervalMap[timeframe] || '1d';
}

/**
 * Maps frontend timeframes to backend API period parameters
 * @param timeframe Frontend timeframe
 * @returns API period parameter
 */
export function getAPIPeriodFromTimeframe(timeframe: ChartTimeframe): string {
  const periodMap: Record<ChartTimeframe, string> = {
    '1h': '1d',
    '1d': '1d',
    '1y': '1y', // 1年
    '1mo': '1mo'
  };
  return periodMap[timeframe] || '1mo';
}

/**
 * Calculate Simple Moving Average
 * @param data Chart data points
 * @param period Period for SMA calculation
 * @returns SMA data for ApexCharts
 */
export function calculateSMA(data: ChartDataPoint[], period: number) {
  const result = [];
  
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].Close;
    }
    const sma = parseFloat((sum / period).toFixed(2));
    result.push({
      x: new Date(data[i].Date).getTime(),
      y: sma
    });
  }
  
  return result;
}

/**
 * Calculate Exponential Moving Average
 * @param data Chart data points
 * @param period Period for EMA calculation
 * @returns EMA data for ApexCharts
 */
export function calculateEMA(data: ChartDataPoint[], period: number) {
  const result = [];
  const k = 2 / (period + 1);
  
  // First EMA is SMA
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].Close;
  }
  let ema = sum / period;
  result.push({
    x: new Date(data[period - 1].Date).getTime(),
    y: parseFloat(ema.toFixed(2))
  });
  
  // Calculate EMA for the rest of the data
  for (let i = period; i < data.length; i++) {
    ema = (data[i].Close - ema) * k + ema;
    result.push({
      x: new Date(data[i].Date).getTime(),
      y: parseFloat(ema.toFixed(2))
    });
  }
  
  return result;
}

/**
 * Calculate Bollinger Bands
 * @param data Chart data points
 * @param period Period for BB calculation
 * @param multiplier Standard deviation multiplier
 * @returns Object with upper and lower bands for ApexCharts
 */
export function calculateBollingerBands(data: ChartDataPoint[], period: number, multiplier: number = 2) {
  const upper = [];
  const lower = [];
  
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].Close;
    }
    const sma = sum / period;
    
    let sumSquaredDiff = 0;
    for (let j = 0; j < period; j++) {
      sumSquaredDiff += Math.pow(data[i - j].Close - sma, 2);
    }
    
    const stdDev = Math.sqrt(sumSquaredDiff / period);
    
    upper.push({
      x: new Date(data[i].Date).getTime(),
      y: parseFloat((sma + multiplier * stdDev).toFixed(2))
    });
    
    lower.push({
      x: new Date(data[i].Date).getTime(),
      y: parseFloat((sma - multiplier * stdDev).toFixed(2))
    });
  }
  
  return { upper, lower };
}

/**
 * Format data for different chart types for ApexCharts
 * @param chartData Chart data points
 * @param chartType Type of chart
 * @returns Formatted data for ApexCharts
 */
export function formatChartTypeData(chartData: ChartDataPoint[], chartType: ChartType) {
  if (!chartData || chartData.length === 0) {
    console.warn('No chart data provided to formatChartTypeData');
    return [];
  }

  try {
    switch (chartType) {
      case 'candlestick':
        // ApexCharts candlestick: [{ x: timestamp, y: [open, high, low, close] }]
        const candlestickData = chartData.map(item => ({
          x: Number(new Date(item.Date).getTime()),
          y: [
            Number(item.Open),
            Number(item.High),
            Number(item.Low),
            Number(item.Close)
          ]
        }));
        console.log('candlestickData example:', candlestickData.slice(0, 3));
        return candlestickData;
      case 'line':
        const lineData = chartData.map(item => ({
          x: Number(new Date(item.Date).getTime()),
          y: Number(item.Close)
        }));
        console.log('lineData example:', lineData.slice(0, 3));
        return lineData;
      case 'volume':
        const volumeData = chartData.map(item => ({
          x: Number(new Date(item.Date).getTime()),
          y: Number(item.Volume),
          fillColor: Number(item.Close) >= Number(item.Open)
            ? 'rgba(12, 175, 130, 0.6)'
            : 'rgba(224, 49, 49, 0.6)'
        }));
        console.log('volumeData example:', volumeData.slice(0, 3));
        return volumeData;
      default:
        return [];
    }
  } catch (error) {
    console.error('Error formatting chart data:', error);
    return [];
  }
}

/**
 * Generate complete chart configuration
 * @param chartData Chart data points
 * @param chartType Type of chart
 * @param symbol Stock symbol
 * @param timeframe Chart timeframe
 * @param activeIndicators Active technical indicators
 * @returns Chart options and series for ApexCharts
 */
export function generateChartConfig(
  chartData: ChartDataPoint[], 
  chartType: ChartType,
  symbol: string,
  timeframe: ChartTimeframe,
  activeIndicators: TechnicalIndicator[]
) {
  // Format data for the selected chart type
  const mainData = formatChartTypeData(chartData, chartType);
  
  // Calculate technical indicators when needed
  const smaData = activeIndicators.includes('SMA') ? calculateSMA(chartData, 7) : [];
  const emaData = activeIndicators.includes('EMA') ? calculateEMA(chartData, 7) : [];
  const bbData = activeIndicators.includes('Bollinger') ? calculateBollingerBands(chartData, 7) : { upper: [], lower: [] };
  
  // Configure series based on chart type and indicators
  let series: any[] = [];
  
  // Add main series based on chart type
  if (chartType === 'candlestick') {
    series = [{
      type: 'candlestick',
      name: symbol,
      data: mainData
    }];
  } else if (chartType === 'line') {
    series = [{
      type: 'line',
      name: symbol,
      data: mainData
    }];
  } else if (chartType === 'volume') {
    series = [{
      type: 'bar',
      name: 'Volume',
      data: mainData
    }];
  }
  
  // Add indicator series if they should be shown
  if (chartType !== 'volume') {
    if (activeIndicators.includes('SMA')) {
      series.push({ type: 'line', name: 'SMA (7)', data: smaData });
    }
    
    if (activeIndicators.includes('EMA')) {
      series.push({ type: 'line', name: 'EMA (7)', data: emaData });
    }
    
    if (activeIndicators.includes('Bollinger')) {
      series.push({ type: 'line', name: 'Upper BB', data: bbData.upper, dashArray: 3 });
      series.push({ type: 'line', name: 'Lower BB', data: bbData.lower, dashArray: 3 });
    }
  }
  
  // Create chart options
  const options: ApexOptions = {
    chart: {
      type: chartType === 'volume' ? 'bar' : (chartType === 'candlestick' ? 'candlestick' : 'line'),
      height: '100%',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      toolbar: {
        show: true,
        offsetX: -20,
        offsetY: 20,
        tools: {
          download: false,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
          reset: true,
        },
      },
      animations: {
        enabled: false,
      },
      background: '#ffffff',
      zoom: {
        enabled: true,
      }
    },
    theme: {
      mode: 'light',
    },
    tooltip: {
      enabled: true,
      shared: true,
      custom: chartType === 'candlestick' ? ({ seriesIndex, dataPointIndex, w }: { seriesIndex: number; dataPointIndex: number; w: any }) => {
        if (seriesIndex === 0) {
          const o = w.globals.seriesCandleO[0][dataPointIndex];
          const h = w.globals.seriesCandleH[0][dataPointIndex];
          const l = w.globals.seriesCandleL[0][dataPointIndex];
          const c = w.globals.seriesCandleC[0][dataPointIndex];
          const dateStr = new Date(w.globals.seriesX[0][dataPointIndex]).toLocaleString();
                  
          return `
            <div style="padding: 5px;">
              <div style="margin-bottom: 5px; font-weight: 600;">${symbol} - ${dateStr}</div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>Open:</span>
                <span style="font-weight: 500">$${o.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>High:</span>
                <span style="font-weight: 500">$${h.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>Low:</span>
                <span style="font-weight: 500">$${l.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Close:</span>
                <span style="font-weight: 600; color: ${c >= o ? '#0CAF82' : '#E03131'}">$${c.toFixed(2)}</span>
              </div>
            </div>
          `;
        }
        return '';
      } : undefined,
      x: {
        format: (timeframe === '1h' || (timeframe === '1d' && mainData.length > 0 && (mainData[1]?.x - mainData[0]?.x) < 1000 * 60 * 60 * 6)) ? 'HH:mm' : 'MMM dd',
      },
      y: {
        formatter: function(value: number) {
          return chartType === 'volume'
            ? value.toLocaleString()
            : value.toFixed(2);
        }
      }
    },
    plotOptions: {
      candlestick: {
        colors: {
          upward: '#0CAF82', // Green for up candles
          downward: '#E03131' // Red for down candles
        },
        wick: {
          useFillColor: true
        }
      },
      bar: {
        columnWidth: '70%',
        colors: {
          ranges: [
            {
              from: -Infinity,
              to: Infinity,
              color: 'rgba(124, 92, 255, 0.5)' // Default purple bar color
            }
          ]
        }
      }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        datetimeUTC: false,
        style: {
          fontSize: '10px',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        },
        format: (timeframe === '1h' || (timeframe === '1d' && mainData.length > 0 && (mainData[1]?.x - mainData[0]?.x) < 1000 * 60 * 60 * 6)) ? 'HH:mm' : 'MMM dd',
        rotate: 0,
        datetimeFormatter: {
          year: 'yyyy',
          month: "MMM 'yy",
          day: 'MMM dd',
          hour: 'HH:mm',
          minute: 'HH:mm',
          second: 'HH:mm:ss'
        }
      },
      axisBorder: {
        show: true,
        color: '#e0e0e0'
      },
      axisTicks: {
        show: true,
        color: '#e0e0e0'
      },
      tickAmount: (timeframe === '1d' && mainData.length > 0 && (mainData[1]?.x - mainData[0]?.x) < 1000 * 60 * 60 * 6) ? 8 : (mainData.length > 24 ? 8 : mainData.length),
      crosshairs: {
        show: true,
        stroke: {
          color: '#b0b0b0',
          width: 1,
          dashArray: 3
        }
      }
    },
    yaxis: [
      {
        title: {
          text: chartType === 'volume' ? 'Volume' : 'Price',
          style: {
            fontSize: '11px',
            fontWeight: 500,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          }
        },
        labels: {
          formatter: function(value: number) {
            if (chartType === 'volume') {
              // Format large volume numbers
              if (value >= 1000000) {
                return (value / 1000000).toFixed(1) + 'M';
              } else if (value >= 1000) {
                return (value / 1000).toFixed(1) + 'K';
              }
              return value.toString();
            }
            // Format price with 2 decimal places
            return value.toFixed(2);
          },
          style: {
            fontSize: '10px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          }
        },
        tickAmount: 5,
        decimalsInFloat: 2,
        axisBorder: {
          show: true,
          color: '#e0e0e0'
        },
        axisTicks: {
          show: true,
          color: '#e0e0e0'
        }
      }
    ],
    stroke: {
      curve: 'smooth',
      width: [
        chartType === 'candlestick' ? 1 : 2, // Main series
        1.5, // SMA
        1.5, // EMA
        1, // Upper BB
        1  // Lower BB
      ],
      dashArray: [0, 0, 0, 3, 3] // Make Bollinger Bands dashed
    },
    grid: {
      show: true,
      borderColor: '#f0f0f0',
      strokeDashArray: 0,
      position: 'back',
      xaxis: {
        lines: {
          show: false
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      padding: {
        top: 10,
        right: 10,
        bottom: 10,
        left: 10
      }
    },
    colors: ['#7C5CFF', '#7C5CFF', '#FF9500', 'rgba(124, 92, 255, 0.7)', 'rgba(124, 92, 255, 0.7)'],
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '11px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      offsetY: -10,
      markers: {
        size: 8
      },
      itemMargin: {
        horizontal: 8
      }
    },
    dataLabels: {
      enabled: false
    },
    markers: {
      size: 0,
      hover: {
        size: 4
      }
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: '300px'
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ]
  };

  return {
    options,
    series
  };
}

/**
 * Calculate stats for a stock based on chart data
 * @param chartData Chart data points
 * @returns Statistics object with change and percent change
 */
export function calculateChartStats(chartData: ChartDataPoint[]) {
  if (!chartData.length) return { change: 0, changePercent: 0 };
  
  const firstPrice = chartData[0].Close;
  const lastPrice = chartData[chartData.length - 1].Close;
  const change = parseFloat((lastPrice - firstPrice).toFixed(2));
  const changePercent = parseFloat(((change / firstPrice) * 100).toFixed(2));
  
  return { change, changePercent };
}

/**
 * Format price change with sign for display
 * @param change Price change value
 * @returns Formatted price change string with sign
 */
export function formatPriceChange(change: number): string {
  return change >= 0 ? `+${change.toFixed(2)}` : `${change.toFixed(2)}`;
} 