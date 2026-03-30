'use client';

import React from 'react';

export default function LoadingSpinner() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(to bottom right, #0a0a0a, #0a0a0a, #0a0a0a)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '4rem', height: '4rem', border: '4px solid rgba(255, 255, 255, 0.2)', borderTop: '4px solid #00D084', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>Initializing Platform</h2>
        <p style={{ color: '#999' }}>Setting up your FHE encryption...</p>
      </div>
      <style>
        {`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}
      </style>
    </div>
  );
}
