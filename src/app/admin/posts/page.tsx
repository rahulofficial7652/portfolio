import React from 'react';
import { redirect } from 'next/navigation';
import { AdminGuard } from '@/components/admin/admin-guard';
import { DbUnconfiguredNotice } from '@/components/admin/db-unconfigured-notice';
import { PostsManager } from '@/components/admin/posts-manager';
import { listAdminPosts } from '@/lib/admin-service';
import { requireAdmin } from '@/lib/auth';
import { isMongoConfigured } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPostsPage() {
  const session = await requireAdmin();
  if (!session) {
    redirect('/admin');
  }

  if (!isMongoConfigured()) {
    return (
      <AdminGuard adminEmail={session.email}>
        <DbUnconfiguredNotice resource="manage blog posts" />
      </AdminGuard>
    );
  }

  const posts = await listAdminPosts();
  return (
    <AdminGuard adminEmail={session.email}>
      <PostsManager initialPosts={posts} />
    </AdminGuard>
  );
}
