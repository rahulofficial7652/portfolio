import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { PostEditor } from '@/components/admin/post-editor';
import { listAdminProjectOptions } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

type NewPostPageProps = {
  searchParams: Promise<{ projectId?: string; type?: string }>;
};

export default async function NewAdminPostPage({ searchParams }: NewPostPageProps) {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin/login');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard>
        <DbUnconfiguredNotice resource="create posts" />
      </AdminGuard>
    );
  }

  const [projects, resolvedSearch] = await Promise.all([
    listAdminProjectOptions(),
    searchParams,
  ]);

  const defaultType =
    resolvedSearch.type === 'PROJECT_CASE_STUDY' ? 'PROJECT_CASE_STUDY' : 'BLOG';

  return (
    <AdminGuard>
      <PostEditor
        projects={projects}
        defaultProjectId={resolvedSearch.projectId}
        defaultType={defaultType}
      />
    </AdminGuard>
  );
}
