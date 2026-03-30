'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';

export default function Dashboard() {
  const { connected, account } = useStore();
  const [activeTab, setActiveTab] = useState<'portfolio' | 'trade' | 'history'>('portfolio');

  if (!connected) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          padding: '2rem',
          borderRadius: '0.5rem',
          textAlign: 'center',
          maxWidth: '28rem'
        }}>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '1rem' }}>Welcome to ZK Trading</h2>
          <p style={{ color: '#999', marginBottom: '1.5rem' }}>
            Connect your wallet to start trading with privacy-preserving features powered by Zama fhEVM.
          </p>
          <p style={{ fontSize: '0.875rem', color: '#00D084' }}>Please connect your wallet from the top-right corner to proceed.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '2rem 1.5rem'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Dashboard</h1>
        <p style={{ color: '#999' }}>Welcome back, {account?.slice(0, 6)}...{account?.slice(-4)}</p>
      </div>

      {/* Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          padding: '1.5rem',
          borderRadius: '0.5rem'
        }}>
          <p style={{ color: '#999', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Portfolio Value</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>$0.00</p>
          <p style={{ color: '#4ade80', fontSize: '0.875rem', marginTop: '0.5rem' }}>+0.00%</p>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          padding: '1.5rem',
          borderRadius: '0.5rem'
        }}>
          <p style={{ color: '#999', fontSize: '0.875rem', marginBottom: '0.5rem' }}>24h Volume</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>$0.00</p>
          <p style={{ color: '#999', fontSize: '0.875rem', marginTop: '0.5rem' }}>0 trades</p>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          padding: '1.5rem',
          borderRadius: '0.5rem'
        }}>
          <p style={{ color: '#999', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Balance</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>$0.00</p>
          <p style={{ color: '#999', fontSize: '0.875rem', marginTop: '0.5rem' }}>0 assets</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <button
          onClick={() => setActiveTab('portfolio')}
          style={{
            paddingBottom: '1rem',
            paddingLeft: '0.5rem',
            paddingRight: '0.5rem',
            borderBottom: activeTab === 'portfolio' ? '2px solid #00D084' : '2px solid transparent',
            color: activeTab === 'portfolio' ? '#00D084' : '#999',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Portfolio
        </button>
        <button
          onClick={() => setActiveTab('trade')}
          style={{
            paddingBottom: '1rem',
            paddingLeft: '0.5rem',
            paddingRight: '0.5rem',
            borderBottom: activeTab === 'trade' ? '2px solid #00D084' : '2px solid transparent',
            color: activeTab === 'trade' ? '#00D084' : '#999',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Trade
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            paddingBottom: '1rem',
            paddingLeft: '0.5rem',
            paddingRight: '0.5rem',
            borderBottom: activeTab === 'history' ? '2px solid #00D084' : '2px solid transparent',
            color: activeTab === 'history' ? '#00D084' : '#999',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          History
        </button>
      </div>

      {/* Content */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        padding: '2rem',
        borderRadius: '0.5rem'
      }}>
        {activeTab === 'portfolio' && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Your Portfolio</h3>
            <p style={{ color: '#999' }}>No holdings yet. Deposit funds to get started.</p>
            <p style={{ fontSize: '0.875rem', color: '#00D084', marginTop: '1rem' }}>🔐 Balances encrypted with Zama FHE. Only you can decrypt them.</p>
          </div>
        )}
        {activeTab === 'trade' && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Place Order</h3>
            <p style={{ color: '#999' }}>Select trading pair and enter order details below.</p>
          </div>
        )}
        {activeTab === 'history' && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>Order History</h3>
            <p style={{ color: '#999' }}>No orders yet. Start trading to see your history.</p>
          </div>
        )}
      </div>
    </div>
  );
}
