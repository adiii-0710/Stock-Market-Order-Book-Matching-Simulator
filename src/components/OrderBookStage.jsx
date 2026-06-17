import BidDepthColumn from "./BidDepthColumn.jsx";
import AskDepthColumn from "./AskDepthColumn.jsx";
import { useExchangeStore } from "../store/useExchangeStore.js";

export default function OrderBookStage() {
  const bids = useExchangeStore((state) => state.bids);
  const asks = useExchangeStore((state) => state.asks);

  return (
    <section className="panel order-book-panel">
      <div className="panel-title-row">
        <h2>Order Book Stage</h2>
        <span>{bids.length + asks.length} live queues</span>
      </div>
      <div className="book-grid">
        <BidDepthColumn orders={bids} />
        <AskDepthColumn orders={asks} />
      </div>
    </section>
  );
}
