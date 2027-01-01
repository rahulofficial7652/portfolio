import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { PostEditor } from '@/components/admin/post-editor';
import { getAdminPostById, listAdminProjectOptions } from '@/lib/admin-service';
import { isValidObjectId } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditAdminPostPage({ params }: EditPostPageProps) {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="edit posts" />
      </AdminGuard>
    );
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    notFound();
  }

  const [post, projects] = await Promise.all([
    getAdminPostById(id),
    listAdminProjectOptions(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <AdminGuard adminEmail={session.email}>
      <PostEditor initialPost={post} projects={projects} />
    </AdminGuard>
  );
}
