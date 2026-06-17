import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { clearExchangeStorage, STORAGE_KEY } from "../utils/localStorageManager.js";
import { createHighFrequencyBurst } from "../utils/marketMaker.js";
import { DEFAULT_MARKET_PRICE, DEFAULT_PORTFOLIO } from "../utils/orderHelpers.js";
import { processOrder } from "../utils/matchingEngine.js";

const initialState = {
  bids: [],
  asks: [],
  tradeHistory: [],
  cashBalance: DEFAULT_PORTFOLIO.cashBalance,
  shareHoldings: DEFAULT_PORTFOLIO.shareHoldings,
  averagePurchasePrice: DEFAULT_PORTFOLIO.averagePurchasePrice,
  unrealizedPnL: 0,
  processedVolume: 0,
  ordersPerSecond: 0,
  matchingLatency: 0,
  lastTradePrice: DEFAULT_MARKET_PRICE,
  midPrice: DEFAULT_MARKET_PRICE,
  spread: 0,
  totalOrdersProcessed: 0,
  simulationRunning: false,
  volatility: 6,
  frequency: 120,
  maxOrderSize: 50,
};

function recalculateOrdersPerSecond(next, startedAt, batchSize) {
  const elapsedSeconds = Math.max((performance.now() - startedAt) / 1000, 0.001);
  return Math.round(batchSize / elapsedSeconds);
}

export const useExchangeStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      submitOrder: (order) => {
        set((state) => processOrder(state, order));
      },

      processOrders: (orders) => {
        const startedAt = performance.now();
        set((state) => {
          const next = orders.reduce((currentState, order) => processOrder(currentState, order), state);
          return {
            ...next,
            ordersPerSecond: recalculateOrdersPerSecond(next, startedAt, orders.length),
          };
        });
      },

      injectHighFrequencyOrders: () => {
        const { lastTradePrice, midPrice, processOrders } = get();
        processOrders(createHighFrequencyBurst({ lastTradePrice, midPrice, count: 400 }));
      },

      setSimulationRunning: (simulationRunning) => set({ simulationRunning }),
      setVolatility: (volatility) => set({ volatility: Number(volatility) }),
      setFrequency: (frequency) => set({ frequency: Number(frequency) }),
      setMaxOrderSize: (maxOrderSize) => set({ maxOrderSize: Number(maxOrderSize) }),

      resetExchange: () => {
        clearExchangeStorage();
        set({ ...initialState });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bids: state.bids,
        asks: state.asks,
        tradeHistory: state.tradeHistory,
        cashBalance: state.cashBalance,
        shareHoldings: state.shareHoldings,
        averagePurchasePrice: state.averagePurchasePrice,
        unrealizedPnL: state.unrealizedPnL,
        processedVolume: state.processedVolume,
        ordersPerSecond: state.ordersPerSecond,
        matchingLatency: state.matchingLatency,
        lastTradePrice: state.lastTradePrice,
        midPrice: state.midPrice,
        spread: state.spread,
        totalOrdersProcessed: state.totalOrdersProcessed,
        volatility: state.volatility,
        frequency: state.frequency,
        maxOrderSize: state.maxOrderSize,
      }),
    }
  )
);
