'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';
import Navbar from '@/components/Navbar';
import Dashboard from '@/components/Dashboard';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const { initializeWeb3 } = useStore();

  useEffect(() => {
    const init = async () => {
      try {
        await initializeWeb3();
      } catch (error) {
        console.error('Failed to initialize:', error);
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, [initializeWeb3]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-dark via-dark to-dark">
      <Navbar />
      <Dashboard />
    </main>
  );
}
