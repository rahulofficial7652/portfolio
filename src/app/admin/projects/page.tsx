import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { ProjectsManager } from '@/components/admin/projects-manager';
import { listAdminPostOptions, listAdminProjects } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="manage projects" />
      </AdminGuard>
    );
  }

  const [projects, posts] = await Promise.all([listAdminProjects(), listAdminPostOptions()]);

  return (
    <AdminGuard adminEmail={session.email}>
      <ProjectsManager initialProjects={projects} availablePosts={posts} />
    </AdminGuard>
  );
}
