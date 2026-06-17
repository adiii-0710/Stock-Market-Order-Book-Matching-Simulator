import { useExchangeStore } from "../store/useExchangeStore.js";
import { exportTradesToCsv } from "../utils/csvExporter.js";
import { formatNumber } from "../utils/orderHelpers.js";

export default function MarketTelemetryHUD() {
  const {
    bids,
    asks,
    tradeHistory,
    processedVolume,
    matchingLatency,
    ordersPerSecond,
    totalOrdersProcessed,
    simulationRunning,
    volatility,
    frequency,
    maxOrderSize,
    setSimulationRunning,
    setVolatility,
    setFrequency,
    setMaxOrderSize,
    injectHighFrequencyOrders,
    resetExchange,
  } = useExchangeStore();

  return (
    <footer className="telemetry-hud">
      <div className="telemetry-grid">
        <span>Processed Volume: <strong>{formatNumber(processedVolume, 0)}</strong></span>
        <span>Matching Engine Latency: <strong>{matchingLatency} ms</strong></span>
        <span>Orders Per Second: <strong>{ordersPerSecond}</strong></span>
        <span>Bid Queue Count: <strong>{bids.length}</strong></span>
        <span>Ask Queue Count: <strong>{asks.length}</strong></span>
        <span>Total Orders Processed: <strong>{totalOrdersProcessed}</strong></span>
      </div>

      <div className="sim-controls">
        <label>
          Volatility
          <input type="range" min="1" max="25" value={volatility} onChange={(event) => setVolatility(event.target.value)} />
        </label>
        <label>
          Frequency
          <input type="range" min="10" max="600" value={frequency} onChange={(event) => setFrequency(event.target.value)} />
        </label>
        <label>
          Order Size
          <input type="range" min="1" max="200" value={maxOrderSize} onChange={(event) => setMaxOrderSize(event.target.value)} />
        </label>
      </div>

      <div className="hud-actions">
        <button type="button" onClick={() => setSimulationRunning(!simulationRunning)}>
          {simulationRunning ? "Stop Simulation" : "Start Simulation"}
        </button>
        <button type="button" onClick={injectHighFrequencyOrders}>
          Inject High Frequency Orders
        </button>
        <button type="button" onClick={() => exportTradesToCsv(tradeHistory)}>
          Export Trade History Ledger to CSV
        </button>
        <button type="button" className="danger" onClick={resetExchange}>
          Clear Ledger & Reset Exchange
        </button>
      </div>
    </footer>
  );
}
