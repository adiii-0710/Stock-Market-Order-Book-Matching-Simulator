export const STORAGE_KEY = "stock-order-book-exchange-state";

export function clearExchangeStorage() {
  localStorage.removeItem(STORAGE_KEY);
}
