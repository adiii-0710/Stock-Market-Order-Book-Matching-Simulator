export function exportTradesToCsv(tradeHistory) {
  const headers = ["Trade ID", "Buy Order ID", "Sell Order ID", "Price", "Quantity", "Timestamp"];
  const rows = tradeHistory.map((trade) => [
    trade.tradeId,
    trade.buyOrderId,
    trade.sellOrderId,
    trade.price,
    trade.quantity,
    new Date(trade.timestamp).toISOString(),
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `trade-ledger-${new Date().toISOString().slice(0, 19)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
