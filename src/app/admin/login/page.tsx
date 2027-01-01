import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminLoginScreen } from '@/components/admin/login-screen';
import { getAdminSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }

  return <AdminLoginScreen />;
}
