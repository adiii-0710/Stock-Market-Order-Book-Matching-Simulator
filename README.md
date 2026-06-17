# Stock Market Order-Book Matching Simulator

A complete ReactJS end semester project that simulates a browser-based stock exchange order-book matching engine. The application processes buy and sell orders, matches trades using price-time priority, maintains live bid and ask books, tracks portfolio performance, exports trade history, and runs an automated market-maker simulation entirely inside the browser.

## Project Overview

This project demonstrates how a stock exchange matching engine works using only frontend technologies. It includes order queue management, binary search insertion, market and limit orders, trade execution, live market metrics, portfolio accounting, LocalStorage persistence, and a professional trading terminal interface.

## Tech Stack

- ReactJS
- Vite
- JavaScript
- Zustand
- LocalStorage
- CSS

No backend, database, Firebase, authentication, APIs, or server communication are used.

## Features

- Buy and sell order submission
- Market and limit order support
- Price-time priority matching engine
- Binary search insertion for order-book queues
- Live bid and ask depth display
- Liquidity bars for support and resistance visualization
- Trade history ledger
- Portfolio scoreboard
- Cash balance and share holdings tracking
- Average purchase price calculation
- Unrealized P&L calculation
- Last trade price, mid price, and spread metrics
- Automated market-maker simulator
- Adjustable volatility, frequency, and order size
- High-frequency order injection
- Live candlestick chart with 1 minute, 5 minute, and 15 minute timeframes
- CSV export for trade history
- LocalStorage persistence
- Clear Ledger & Reset Exchange feature
- Fully responsive trading terminal UI
- Global Times New Roman typography at 12pt

## Folder Structure

```text
src/
├── components/
│   ├── TradingTerminal.jsx
│   ├── OrderTicketForm.jsx
│   ├── PortfolioScoreboard.jsx
│   ├── OrderBookStage.jsx
│   ├── BidDepthColumn.jsx
│   ├── AskDepthColumn.jsx
│   ├── MarketTelemetryHUD.jsx
│   ├── TradeHistoryTable.jsx
│   └── CandlestickChart.jsx
│
├── store/
│   └── useExchangeStore.js
│
├── utils/
│   ├── matchingEngine.js
│   ├── orderHelpers.js
│   ├── marketMaker.js
│   ├── localStorageManager.js
│   └── csvExporter.js
│
├── styles/
│   └── global.css
│
├── App.jsx
└── main.jsx
```

## Installation

Install dependencies:

```bash
npm install
```

If npm has cache permission issues on your system, use a temporary cache:

```bash
npm install --cache /private/tmp/react-endsim-npm-cache
```

## Run the Project

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://127.0.0.1:5173/
```

## Build the Project

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## How to Use

1. Choose Buy or Sell in the order ticket.
2. Choose Market or Limit order type.
3. Enter price for limit orders.
4. Enter quantity.
5. Submit the order.
6. Watch the order book, trade history, metrics, and portfolio update in real time.
7. Use Start Simulation to generate automated market activity.
8. Use Inject High Frequency Orders to process a large burst of simulated orders.
9. Use Export Trade History Ledger to CSV to download trade records.
10. Use Clear Ledger & Reset Exchange to restore the exchange to its default state.

<img width="1470" height="802" alt="Screenshot 2026-06-17 at 4 43 33 PM" src="https://github.com/user-attachments/assets/c0a975b2-498f-4a9c-b302-9f3c499abab5" />

## Matching Engine Logic

The simulator uses price-time priority:

- Buy orders match against the lowest available ask.
- Sell orders match against the highest available bid.
- If prices are equal at a level, older orders execute first.
- Market buy orders consume asks from lowest to highest price.
- Market sell orders consume bids from highest to lowest price.
- Unfilled limit order quantity enters the order book.
- Market orders never rest in the book.

Order insertion uses binary search instead of repeatedly sorting the book.

## State Management

The central Zustand store maintains:

- Bids
- Asks
- Trade history
- Cash balance
- Share holdings
- Average purchase price
- Unrealized P&L
- Processed volume
- Orders per second
- Matching latency
- Last trade price
- Mid price
- Spread
- Total orders processed
- Simulation status

State is automatically persisted using LocalStorage and restored after page reload.

## Default Portfolio

```text
Cash Balance: 100000
Share Holdings: 0
Average Purchase Price: 0
```

## Reset Behavior

The Clear Ledger & Reset Exchange button:

- Removes all bids
- Removes all asks
- Clears trade history
- Resets portfolio values
- Resets market metrics
- Clears LocalStorage
- Restores default exchange state

## Verification

The project was verified by:

- Running a successful production build.
- Opening the app locally.
- Injecting 400 simulated high-frequency orders.
- Confirming trades were generated.
- Starting and stopping the simulation.
- Confirming reset clears the exchange state.

## Project Type

This is a frontend-only educational simulation project intended for demonstrating React state management, market data structures, matching algorithms, and real-time UI updates.
