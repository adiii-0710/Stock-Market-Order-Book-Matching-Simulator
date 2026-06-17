import { aggregateBookLevels, formatMoney, formatNumber } from "../utils/orderHelpers.js";

export default function AskDepthColumn({ orders }) {
  const levels = aggregateBookLevels(orders).sort((a, b) => a.price - b.price).slice(0, 16);
  const maxVolume = Math.max(...levels.map((level) => level.volume), 1);

  return (
    <div className="depth-column">
      <div className="depth-header ask">Ask Depth</div>
      <div className="depth-table-head">
        <span>Price</span>
        <span>Total Volume</span>
        <span>Order Count</span>
      </div>
      {levels.length === 0 && <p className="empty-state">No ask liquidity.</p>}
      {levels.map((level) => (
        <div className="depth-row ask" key={level.price}>
          <span className="depth-bar" style={{ width: `${(level.volume / maxVolume) * 100}%` }} />
          <strong>{formatMoney(level.price)}</strong>
          <span>{formatNumber(level.volume, 0)}</span>
          <span>{level.count}</span>
        </div>
      ))}
    </div>
  );
}
