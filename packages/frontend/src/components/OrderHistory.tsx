'use client';

import React from 'react';

export default function OrderHistory() {
  const orders = [
    {
      id: '1',
      pair: 'BTC/USDT',
      side: 'BUY',
      amount: '0.5',
      price: '$0.00',
      status: 'FILLED',
      timestamp: '2 hours ago',
    },
  ];

  return (
    <div style={{ padding: '1.5rem' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Order History</h3>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', paddingTop: '2rem', paddingBottom: '2rem' }}>
          <p style={{ color: '#999', marginBottom: '1rem' }}>No orders yet</p>
          <p style={{ fontSize: '0.875rem', color: '#666' }}>Place your first trade to see it here</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%' }}>
            <thead style={{ color: '#999', fontSize: '0.875rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <tr>
                <th style={{ textAlign: 'left', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Pair</th>
                <th style={{ textAlign: 'center', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Side</th>
                <th style={{ textAlign: 'right', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Amount</th>
                <th style={{ textAlign: 'right', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Price</th>
                <th style={{ textAlign: 'center', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Status</th>
                <th style={{ textAlign: 'right', paddingTop: '0.75rem', paddingBottom: '0.75rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>Time</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td style={{ paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem', fontWeight: '600' }}>{order.pair}</td>
                  <td style={{ paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem', textAlign: 'center' }}>
                    <span style={{ paddingLeft: '0.75rem', paddingRight: '0.75rem', paddingTop: '0.25rem', paddingBottom: '0.25rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: '600', background: '#22c55e33', color: '#4ade80' }}>
                      {order.side}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem' }}>{order.amount}</td>
                  <td style={{ textAlign: 'right', paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem' }}>{order.price}</td>
                  <td style={{ textAlign: 'center', paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem', fontSize: '0.75rem', color: '#4ade80' }}>
                    ✓ {order.status}
                  </td>
                  <td style={{ textAlign: 'right', paddingTop: '1rem', paddingBottom: '1rem', paddingLeft: '1rem', paddingRight: '1rem', fontSize: '0.875rem', color: '#999' }}>{order.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <h4 style={{ fontWeight: '600', marginBottom: '1rem' }}>Recent Trades</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '0.5rem' }}>
              <div>
                <p style={{ fontWeight: '600' }}>BTC/USDT Market Buy</p>
                <p style={{ fontSize: '0.75rem', color: '#999' }}>{i} hour ago</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: '600' }}>$0.00</p>
                <p style={{ fontSize: '0.75rem', color: '#4ade80' }}>+0%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
