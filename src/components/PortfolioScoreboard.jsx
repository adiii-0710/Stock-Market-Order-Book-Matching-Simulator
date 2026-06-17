import { useExchangeStore } from "../store/useExchangeStore.js";
import { formatMoney, formatNumber } from "../utils/orderHelpers.js";

export default function PortfolioScoreboard() {
  const {
    cashBalance,
    shareHoldings,
    averagePurchasePrice,
    unrealizedPnL,
    lastTradePrice,
    midPrice,
    spread,
  } = useExchangeStore();

  const metrics = [
    ["Available Cash Balance", formatMoney(cashBalance)],
    ["Active Share Holdings", formatNumber(shareHoldings, 0)],
    ["Average Purchase Price", formatMoney(averagePurchasePrice)],
    ["Unrealized P&L", formatMoney(unrealizedPnL)],
    ["Last Trade Price", formatMoney(lastTradePrice)],
    ["Current Mid Price", formatMoney(midPrice)],
    ["Current Spread", formatMoney(spread)],
  ];

  return (
    <section className="panel">
      <div className="panel-title-row">
        <h2>Portfolio Scoreboard</h2>
      </div>
      <div className="scoreboard">
        {metrics.map(([label, value]) => (
          <div className="metric-row" key={label}>
            <span>{label}</span>
            <strong className={label.includes("P&L") && unrealizedPnL < 0 ? "negative" : ""}>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
