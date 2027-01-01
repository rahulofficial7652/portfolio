import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { ProfileManager } from '@/components/admin/profile-manager';
import { getAdminSiteConfig } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="manage profile and resume" />
      </AdminGuard>
    );
  }

  const config = await getAdminSiteConfig();
  return (
    <AdminGuard adminEmail={session.email}>
      <ProfileManager initialConfig={config} />
    </AdminGuard>
  );
}
