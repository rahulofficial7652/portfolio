import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin | Rahul Portfolio',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
