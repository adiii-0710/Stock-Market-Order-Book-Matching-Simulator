import { useMemo, useState } from "react";
import { useExchangeStore } from "../store/useExchangeStore.js";
import { buildCandles, formatMoney, formatNumber } from "../utils/orderHelpers.js";

const frames = [
  { label: "1 Minute", value: 1 },
  { label: "5 Minute", value: 5 },
  { label: "15 Minute", value: 15 },
];

export default function CandlestickChart() {
  const tradeHistory = useExchangeStore((state) => state.tradeHistory);
  const [timeframe, setTimeframe] = useState(1);
  const candles = useMemo(
    () => buildCandles([...tradeHistory].reverse(), timeframe),
    [tradeHistory, timeframe]
  );

  const latest = candles[candles.length - 1];
  const width = 900;
  const height = 260;
  const pad = 24;
  const prices = candles.flatMap((candle) => [candle.high, candle.low]);
  const minPrice = Math.min(...prices, 95);
  const maxPrice = Math.max(...prices, 105);
  const range = Math.max(maxPrice - minPrice, 1);
  const candleWidth = Math.max(4, (width - pad * 2) / Math.max(candles.length, 24) - 4);

  function y(price) {
    return height - pad - ((price - minPrice) / range) * (height - pad * 2);
  }

  return (
    <section className="panel chart-panel">
      <div className="panel-title-row chart-title">
        <h2>Candlestick Chart</h2>
        <div className="tabs">
          {frames.map((frame) => (
            <button
              type="button"
              key={frame.value}
              className={timeframe === frame.value ? "active" : ""}
              onClick={() => setTimeframe(frame.value)}
            >
              {frame.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ohlc-strip">
        <span>Open: {latest ? formatMoney(latest.open) : "$0.00"}</span>
        <span>High: {latest ? formatMoney(latest.high) : "$0.00"}</span>
        <span>Low: {latest ? formatMoney(latest.low) : "$0.00"}</span>
        <span>Close: {latest ? formatMoney(latest.close) : "$0.00"}</span>
        <span>Volume: {latest ? formatNumber(latest.volume, 0) : "0"}</span>
      </div>

      <div className="chart-canvas" role="img" aria-label="Live candlestick chart">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <line x1={pad} y1={pad} x2={pad} y2={height - pad} className="axis-line" />
          <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} className="axis-line" />
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const price = minPrice + range * ratio;
            return (
              <g key={ratio}>
                <line x1={pad} y1={y(price)} x2={width - pad} y2={y(price)} className="grid-line" />
                <text x={width - pad + 4} y={y(price) + 4}>{price.toFixed(2)}</text>
              </g>
            );
          })}

          {candles.map((candle, index) => {
            const x = pad + index * ((width - pad * 2) / Math.max(candles.length, 24)) + candleWidth / 2;
            const rising = candle.close >= candle.open;
            const top = y(Math.max(candle.open, candle.close));
            const bodyHeight = Math.max(Math.abs(y(candle.open) - y(candle.close)), 2);
            return (
              <g key={candle.time}>
                <line
                  x1={x}
                  y1={y(candle.high)}
                  x2={x}
                  y2={y(candle.low)}
                  className={rising ? "wick rising" : "wick falling"}
                />
                <rect
                  x={x - candleWidth / 2}
                  y={top}
                  width={candleWidth}
                  height={bodyHeight}
                  className={rising ? "candle rising" : "candle falling"}
                />
              </g>
            );
          })}
        </svg>
        {candles.length === 0 && <p className="chart-empty">No executed trades yet.</p>}
      </div>
    </section>
  );
}
