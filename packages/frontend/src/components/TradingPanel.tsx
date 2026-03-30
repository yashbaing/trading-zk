'use client';

import React, { useState } from 'react';

export default function TradingPanel() {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');

  return (
    <div style={{ padding: '1.5rem' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Place Order</h3>
      
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ color: '#999', marginBottom: '1rem' }}>Order Side:</p>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setSide('buy')}
            style={{
              flex: 1,
              padding: '0.75rem',
              background: side === 'buy' ? '#00D084' : 'rgba(255, 255, 255, 0.05)',
              color: side === 'buy' ? 'black' : 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Buy
          </button>
          <button
            onClick={() => setSide('sell')}
            style={{
              flex: 1,
              padding: '0.75rem',
              background: side === 'sell' ? '#ff6b6b' : 'rgba(255, 255, 255, 0.05)',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sell
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ color: '#999', marginBottom: '1rem' }}>Trading Pair:</p>
        <select style={{
          width: '100%',
          padding: '0.75rem',
          background: 'rgba(255, 255, 255, 0.05)',
          color: 'white',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '0.5rem'
        }}>
          <option>BTC/USDT</option>
          <option>ETH/USDT</option>
          <option>SOL/USDT</option>
        </select>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ color: '#999', marginBottom: '0.5rem' }}>Amount</p>
        <input
          type="number"
          placeholder="Enter amount"
          style={{
            width: '100%',
            padding: '0.75rem',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '0.5rem'
          }}
          step="0.0001"
        />
      </div>

      <button
        style={{
          width: '100%',
          padding: '0.75rem',
          background: side === 'buy' ? '#00D084' : '#ff6b6b',
          color: side === 'buy' ? 'black' : 'white',
          border: 'none',
          borderRadius: '0.5rem',
          fontWeight: '600',
          cursor: 'pointer',
          marginTop: '1.5rem'
        }}
      >
        {side === 'buy' ? 'Place Buy Order' : 'Place Sell Order'}
      </button>

      <p style={{ color: '#999', marginTop: '1rem', fontSize: '0.875rem' }}>
        Connect your wallet and deposit funds to start trading.
      </p>
    </div>
  );
}
