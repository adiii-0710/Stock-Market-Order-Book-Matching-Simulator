import { useExchangeStore } from "../store/useExchangeStore.js";
import { formatMoney, formatNumber } from "../utils/orderHelpers.js";

export default function TradeHistoryTable() {
  const tradeHistory = useExchangeStore((state) => state.tradeHistory);

  return (
    <section className="panel trade-panel">
      <div className="panel-title-row">
        <h2>Trade History Ledger</h2>
        <span>{tradeHistory.length} trades</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Trade ID</th>
            </tr>
          </thead>
          <tbody>
            {tradeHistory.slice(0, 80).map((trade) => (
              <tr key={trade.tradeId}>
                <td>{new Date(trade.timestamp).toLocaleTimeString()}</td>
                <td>{formatMoney(trade.price)}</td>
                <td>{formatNumber(trade.quantity, 0)}</td>
                <td>{trade.tradeId.slice(-8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tradeHistory.length === 0 && <p className="empty-state">Trades appear here after matching.</p>}
      </div>
    </section>
  );
}
