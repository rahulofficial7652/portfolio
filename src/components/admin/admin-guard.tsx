import React from 'react';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { requireAdmin } from '@/lib/auth';

export async function AdminGuard({
  adminEmail,
  children,
}: {
  adminEmail?: string;
  children: React.ReactNode;
}) {
  if (adminEmail) {
    return <AdminShell adminEmail={adminEmail}>{children}</AdminShell>;
  }

  const session = await requireAdmin();
  if (!session) {
    redirect('/admin/login');
  }

  return <AdminShell adminEmail={session.email}>{children}</AdminShell>;
}
