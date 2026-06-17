import { useState } from "react";
import { useExchangeStore } from "../store/useExchangeStore.js";
import { createOrder } from "../utils/orderHelpers.js";

export default function OrderTicketForm() {
  const submitOrder = useExchangeStore((state) => state.submitOrder);
  const lastTradePrice = useExchangeStore((state) => state.lastTradePrice);
  const [side, setSide] = useState("buy");
  const [type, setType] = useState("limit");
  const [price, setPrice] = useState(lastTradePrice.toFixed(2));
  const [quantity, setQuantity] = useState("10");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (numericQuantity <= 0) {
      setMessage("Quantity must be greater than zero.");
      return;
    }

    if (type === "limit" && numericPrice <= 0) {
      setMessage("Limit orders require a price greater than zero.");
      return;
    }

    const order = createOrder({ side, type, price: numericPrice, quantity: numericQuantity });
    submitOrder({ ...order, id: order.id.replace("ORD-", "USR-") });
    setMessage(`${side.toUpperCase()} ${type.toUpperCase()} order accepted.`);
  }

  return (
    <section className="panel">
      <div className="panel-title-row">
        <h2>Order Ticket</h2>
      </div>

      <form className="ticket-form" onSubmit={handleSubmit}>
        <div className="segmented-control">
          <button type="button" className={side === "buy" ? "active buy" : ""} onClick={() => setSide("buy")}>
            Buy
          </button>
          <button type="button" className={side === "sell" ? "active sell" : ""} onClick={() => setSide("sell")}>
            Sell
          </button>
        </div>

        <div className="segmented-control">
          <button type="button" className={type === "limit" ? "active" : ""} onClick={() => setType("limit")}>
            Limit
          </button>
          <button type="button" className={type === "market" ? "active" : ""} onClick={() => setType("market")}>
            Market
          </button>
        </div>

        <label>
          Price
          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            disabled={type === "market"}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>

        <label>
          Quantity
          <input
            type="number"
            step="1"
            min="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </label>

        <button className={`submit-order ${side}`} type="submit">
          Submit Order
        </button>
        {message && <p className="form-message">{message}</p>}
      </form>
    </section>
  );
}
