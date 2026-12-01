'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Navbar } from '@/components/layout/Navbar';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) router.replace('/auth/login');
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) return null;

  return (
    <div className="app-layout">
      <Navbar />
      <main className="app-content">{children}</main>

      <style jsx>{`
        .app-layout {
          min-height: 100vh;
          background: var(--color-bg);
        }
        .app-content {
          padding: 24px;
          padding-top: calc(var(--header-height) + 24px);
          min-height: 100vh;
        }
      `}</style>
    </div>
  );
}
