/**
 * Type definitions for ZK Trading Platform
 */

export interface Asset {
  id: number;
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  icon: string;
}

export interface Order {
  id: number;
  trader: string;
  baseAsset: Asset;
  quoteAsset: Asset;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT';
  amount: string;
  price: string;
  filledAmount: string;
  status: 'OPEN' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED';
  createdAt: Date;
  expiresAt: Date;
}

export interface Trade {
  id: number;
  buyer: string;
  seller: string;
  baseAsset: Asset;
  quoteAsset: Asset;
  amount: string;
  price: string;
  timestamp: Date;
}

export interface Portfolio {
  [assetSymbol: string]: {
    balance: string;
    encrypted: boolean;
    value: string;
  };
}

export interface UserVault {
  initialized: boolean;
  totalDeposits: string;
  portfolio: Portfolio;
}

export interface PricePoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
