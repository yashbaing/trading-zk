'use client';

import React from 'react';

export default function PortfolioCard() {
  return (
    <div style={{ padding: '1.5rem' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Your Portfolio</h3>
      <p style={{ color: '#999' }}>Holdings will appear here once you deposit funds.</p>
      <p style={{ fontSize: '0.875rem', color: '#00D084', marginTop: '1rem' }}>
        🔐 Balances encrypted with Zama FHE. Only you can decrypt them.
      </p>
    </div>
  );
}
