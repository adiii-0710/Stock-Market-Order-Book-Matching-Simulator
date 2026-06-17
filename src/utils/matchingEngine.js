import { createTrade, DEFAULT_MARKET_PRICE } from "./orderHelpers.js";

function bidPriority(a, b) {
  if (a.price !== b.price) return b.price - a.price;
  return a.timestamp - b.timestamp;
}

function askPriority(a, b) {
  if (a.price !== b.price) return a.price - b.price;
  return a.timestamp - b.timestamp;
}

function binaryInsert(book, order, compare) {
  let low = 0;
  let high = book.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (compare(order, book[middle]) < 0) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }

  const next = book.slice();
  next.splice(low, 0, order);
  return next;
}

function canMatch(order, restingOrder) {
  if (order.type === "market") return true;
  if (order.side === "buy") return order.price >= restingOrder.price;
  return order.price <= restingOrder.price;
}

function executeAgainstBook(incoming, oppositeBook, trades) {
  const remainingOpposite = oppositeBook.map((order) => ({ ...order }));
  const workingOrder = { ...incoming };

  while (workingOrder.remainingQuantity > 0 && remainingOpposite.length > 0) {
    const resting = remainingOpposite[0];
    if (!canMatch(workingOrder, resting)) break;

    const quantity = Math.min(workingOrder.remainingQuantity, resting.remainingQuantity);
    const price = resting.price;

    trades.push(
      createTrade({
        buyOrderId: workingOrder.side === "buy" ? workingOrder.id : resting.id,
        sellOrderId: workingOrder.side === "sell" ? workingOrder.id : resting.id,
        price,
        quantity,
      })
    );

    workingOrder.remainingQuantity -= quantity;
    resting.remainingQuantity -= quantity;

    if (resting.remainingQuantity <= 0) {
      remainingOpposite.shift();
    }
  }

  return { workingOrder, remainingOpposite };
}

function calculateAveragePrice(previousQuantity, previousAverage, addedQuantity, price) {
  const totalQuantity = previousQuantity + addedQuantity;
  if (totalQuantity <= 0) return 0;
  return ((previousQuantity * previousAverage) + (addedQuantity * price)) / totalQuantity;
}

function applyTradesToPortfolio(state, trades) {
  let cashBalance = state.cashBalance;
  let shareHoldings = state.shareHoldings;
  let averagePurchasePrice = state.averagePurchasePrice;

  trades.forEach((trade) => {
    const isUserBuy = trade.buyOrderId.startsWith("USR-");
    const isUserSell = trade.sellOrderId.startsWith("USR-");
    const value = trade.price * trade.quantity;

    if (isUserBuy) {
      averagePurchasePrice = calculateAveragePrice(
        shareHoldings,
        averagePurchasePrice,
        trade.quantity,
        trade.price
      );
      shareHoldings += trade.quantity;
      cashBalance -= value;
    }

    if (isUserSell) {
      shareHoldings -= trade.quantity;
      cashBalance += value;
      if (shareHoldings <= 0) {
        shareHoldings = 0;
        averagePurchasePrice = 0;
      }
    }
  });

  return { cashBalance, shareHoldings, averagePurchasePrice };
}

function deriveMetrics({ bids, asks, tradeHistory, previousLastTradePrice }) {
  const bestBid = bids[0]?.price ?? null;
  const bestAsk = asks[0]?.price ?? null;
  const lastTradePrice = tradeHistory[0]?.price ?? previousLastTradePrice ?? DEFAULT_MARKET_PRICE;
  const midPrice = bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : lastTradePrice;
  const spread = bestBid !== null && bestAsk !== null ? Math.max(bestAsk - bestBid, 0) : 0;

  return { lastTradePrice, midPrice, spread };
}

export function processOrder(state, incomingOrder) {
  const startedAt = performance.now();
  const trades = [];
  let bids = state.bids.map((order) => ({ ...order }));
  let asks = state.asks.map((order) => ({ ...order }));

  if (incomingOrder.side === "buy") {
    const result = executeAgainstBook(incomingOrder, asks, trades);
    asks = result.remainingOpposite;
    if (result.workingOrder.remainingQuantity > 0 && incomingOrder.type === "limit") {
      bids = binaryInsert(bids, result.workingOrder, bidPriority);
    }
  } else {
    const result = executeAgainstBook(incomingOrder, bids, trades);
    bids = result.remainingOpposite;
    if (result.workingOrder.remainingQuantity > 0 && incomingOrder.type === "limit") {
      asks = binaryInsert(asks, result.workingOrder, askPriority);
    }
  }

  const tradeHistory = [...trades.reverse(), ...state.tradeHistory].slice(0, 2000);
  const portfolio = applyTradesToPortfolio(state, trades);
  const metrics = deriveMetrics({ bids, asks, tradeHistory, previousLastTradePrice: state.lastTradePrice });
  const processedVolume = state.processedVolume + trades.reduce((sum, trade) => sum + trade.quantity, 0);
  const marketPrice = metrics.lastTradePrice || metrics.midPrice || DEFAULT_MARKET_PRICE;
  const unrealizedPnL = (marketPrice - portfolio.averagePurchasePrice) * portfolio.shareHoldings;

  return {
    bids,
    asks,
    tradeHistory,
    ...portfolio,
    ...metrics,
    unrealizedPnL,
    processedVolume,
    matchingLatency: Number((performance.now() - startedAt).toFixed(3)),
    totalOrdersProcessed: state.totalOrdersProcessed + 1,
  };
}
