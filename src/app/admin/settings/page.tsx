import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { SettingsForm } from '@/components/admin/settings-form';
import { getAdminSiteConfig } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="manage site settings" />
      </AdminGuard>
    );
  }

  const config = await getAdminSiteConfig();
  return (
    <AdminGuard adminEmail={session.email}>
      <SettingsForm initialConfig={config} />
    </AdminGuard>
  );
}
