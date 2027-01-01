import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { ContactManager } from '@/components/admin/contact-manager';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { getAdminSiteConfig } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminContactPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="manage contact and social links" />
      </AdminGuard>
    );
  }

  const config = await getAdminSiteConfig();
  return (
    <AdminGuard adminEmail={session.email}>
      <ContactManager initialConfig={config} />
    </AdminGuard>
  );
}
