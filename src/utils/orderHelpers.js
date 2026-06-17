export const DEFAULT_PORTFOLIO = {
  cashBalance: 100000,
  shareHoldings: 0,
  averagePurchasePrice: 0,
};

export const DEFAULT_MARKET_PRICE = 100;

export function createOrder({ side, type, price, quantity }) {
  const timestamp = Date.now();
  return {
    id: `ORD-${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
    side,
    type,
    price: type === "market" ? null : Number(price),
    quantity: Number(quantity),
    remainingQuantity: Number(quantity),
    timestamp,
  };
}

export function createTrade({ buyOrderId, sellOrderId, price, quantity }) {
  return {
    tradeId: `TRD-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    buyOrderId,
    sellOrderId,
    price: Number(price),
    quantity: Number(quantity),
    timestamp: Date.now(),
  };
}

export function formatMoney(value) {
  const number = Number.isFinite(value) ? value : 0;
  return number.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumber(value, digits = 2) {
  const number = Number.isFinite(value) ? value : 0;
  return number.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function aggregateBookLevels(orders) {
  const map = new Map();
  orders.forEach((order) => {
    const key = Number(order.price).toFixed(2);
    const level = map.get(key) || { price: Number(order.price), volume: 0, count: 0 };
    level.volume += order.remainingQuantity;
    level.count += 1;
    map.set(key, level);
  });
  return Array.from(map.values());
}

export function buildCandles(trades, timeframeMinutes) {
  const frame = timeframeMinutes * 60 * 1000;
  const candles = new Map();

  trades.forEach((trade) => {
    const bucket = Math.floor(trade.timestamp / frame) * frame;
    const candle = candles.get(bucket);

    if (!candle) {
      candles.set(bucket, {
        time: bucket,
        open: trade.price,
        high: trade.price,
        low: trade.price,
        close: trade.price,
        volume: trade.quantity,
      });
      return;
    }

    candle.high = Math.max(candle.high, trade.price);
    candle.low = Math.min(candle.low, trade.price);
    candle.close = trade.price;
    candle.volume += trade.quantity;
  });

  return Array.from(candles.values()).sort((a, b) => a.time - b.time).slice(-80);
}
