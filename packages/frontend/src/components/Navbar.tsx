'use client';

import React from 'react';
import { useStore } from '@/store/useStore';

export default function Navbar() {
  const { connected, account, connectWallet, disconnectWallet, walletBalance } = useStore();

  const handleConnect = async () => {
    try {
      await connectWallet();
    } catch (err) {
      console.error('Connect failed:', err);
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
  };

  return (
    <nav style={{ 
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      padding: '1rem',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{ 
        maxWidth: '1280px', 
        margin: '0 auto', 
        padding: '0 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: '#00D084',
            borderRadius: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ color: 'black', fontWeight: 'bold', fontSize: '1.25rem' }}>ZK</span>
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Trading Platform</h1>
        </div>

        {/* Navigation Links */}
        <div style={{ display: 'none' }}>
          <a href="#" style={{ marginRight: '2rem' }}>Dashboard</a>
          <a href="#" style={{ marginRight: '2rem' }}>Trade</a>
          <a href="#" style={{ marginRight: '2rem' }}>Vault</a>
          <a href="#" style={{ marginRight: '2rem' }}>History</a>
        </div>

        {/* Wallet Connection */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {connected ? (
            <>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.875rem', color: '#999' }}>Balance</p>
                <p style={{ fontWeight: '600' }}>{walletBalance.slice(0, 6)} ETH</p>
              </div>
              <button
                onClick={handleDisconnect}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#1F2937',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  borderRadius: '0.5rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={handleConnect}
              style={{
                padding: '0.5rem 1rem',
                background: '#00D084',
                color: 'black',
                borderRadius: '0.5rem',
                fontWeight: '600',
                cursor: 'pointer',
                border: 'none'
              }}
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
