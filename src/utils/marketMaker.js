import { createOrder, DEFAULT_MARKET_PRICE } from "./orderHelpers.js";

let randomWalkPrice = DEFAULT_MARKET_PRICE;

function gaussianRandom() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function createMarketMakerOrder({ lastTradePrice, midPrice, volatility, maxOrderSize }) {
  const reference = lastTradePrice || midPrice || randomWalkPrice;
  const drift = 0.00003;
  const shock = gaussianRandom() * (volatility / 1000);
  randomWalkPrice = Math.max(1, reference * Math.exp(drift + shock));

  const side = Math.random() > 0.5 ? "buy" : "sell";
  const type = Math.random() > 0.16 ? "limit" : "market";
  const distance = 1 + Math.random() * volatility * 0.04;
  const price = side === "buy" ? randomWalkPrice - distance : randomWalkPrice + distance;

  return createOrder({
    side,
    type,
    price: Math.max(0.01, price.toFixed(2)),
    quantity: Math.max(1, Math.floor(Math.random() * maxOrderSize) + 1),
  });
}

export function createHighFrequencyBurst({ lastTradePrice, midPrice, count = 250 }) {
  return Array.from({ length: count }, () =>
    createMarketMakerOrder({
      lastTradePrice,
      midPrice,
      volatility: 8,
      maxOrderSize: 40,
    })
  );
}
