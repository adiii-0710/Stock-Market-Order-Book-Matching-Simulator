import { useEffect } from "react";
import OrderTicketForm from "./OrderTicketForm.jsx";
import PortfolioScoreboard from "./PortfolioScoreboard.jsx";
import OrderBookStage from "./OrderBookStage.jsx";
import MarketTelemetryHUD from "./MarketTelemetryHUD.jsx";
import TradeHistoryTable from "./TradeHistoryTable.jsx";
import CandlestickChart from "./CandlestickChart.jsx";
import { useExchangeStore } from "../store/useExchangeStore.js";
import { createMarketMakerOrder } from "../utils/marketMaker.js";

export default function TradingTerminal() {
  const simulationRunning = useExchangeStore((state) => state.simulationRunning);
  const frequency = useExchangeStore((state) => state.frequency);
  const volatility = useExchangeStore((state) => state.volatility);
  const maxOrderSize = useExchangeStore((state) => state.maxOrderSize);
  const lastTradePrice = useExchangeStore((state) => state.lastTradePrice);
  const midPrice = useExchangeStore((state) => state.midPrice);
  const processOrders = useExchangeStore((state) => state.processOrders);

  useEffect(() => {
    if (!simulationRunning) return undefined;

    const intervalMs = 250;
    const batchSize = Math.max(1, Math.round(frequency / (1000 / intervalMs)));
    const timer = window.setInterval(() => {
      const orders = Array.from({ length: batchSize }, () =>
        createMarketMakerOrder({ lastTradePrice, midPrice, volatility, maxOrderSize })
      );
      processOrders(orders);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [simulationRunning, frequency, volatility, maxOrderSize, lastTradePrice, midPrice, processOrders]);

  return (
    <main className="terminal-shell">
      <header className="terminal-header">
        <div>
          <p className="eyebrow">Browser Exchange Sandbox</p>
          <h1>Stock Market Order-Book Matching Simulator</h1>
        </div>
        <div className="market-status">
          <span className={simulationRunning ? "status-dot live" : "status-dot"} />
          <span>{simulationRunning ? "Simulation Live" : "Simulation Idle"}</span>
        </div>
      </header>

      <section className="terminal-grid">
        <aside className="left-rail">
          <OrderTicketForm />
          <PortfolioScoreboard />
        </aside>

        <section className="center-rail">
          <OrderBookStage />
          <CandlestickChart />
        </section>

        <aside className="right-rail">
          <TradeHistoryTable />
        </aside>
      </section>

      <MarketTelemetryHUD />
    </main>
  );
}
