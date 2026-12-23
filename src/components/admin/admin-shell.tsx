'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

type AdminShellProps = {
  adminEmail: string;
  children: React.ReactNode;
};

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true, tint: 'text-indigo-400' },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban, exact: false, tint: 'text-violet-400' },
  { href: '/admin/posts', label: 'Blog & Case Studies', icon: FileText, exact: false, tint: 'text-emerald-400' },
  { href: '/admin/profile', label: 'Profile & Resume', icon: UserCircle2, exact: false, tint: 'text-sky-400' },
  { href: '/admin/experience', label: 'Skills & Education', icon: GraduationCap, exact: false, tint: 'text-amber-400' },
  { href: '/admin/contact', label: 'Contact & Socials', icon: Mail, exact: false, tint: 'text-rose-400' },
  { href: '/admin/settings', label: 'Homepage Controls', icon: Settings, exact: false, tint: 'text-cyan-400' },
];

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const renderNavList = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
              active
                ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            )}
          >
            <Icon className={cn('h-4 w-4 transition-transform group-hover:scale-110', active ? 'text-white' : item.tint)} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const brandBlock = (
    <div className="flex h-16 items-center gap-3 border-b border-border/70 px-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-md shadow-violet-500/30">
        <Sparkles className="h-5 w-5" />
      </div>
      <div>
        <div className="font-headline text-base font-bold leading-none bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Portfolio CMS
        </div>
        <div className="text-[11px] text-muted-foreground mt-0.5">Creator Studio</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border/70 bg-card/90 backdrop-blur lg:flex">
          {brandBlock}
          <div className="flex-1 p-3.5">{renderNavList()}</div>
          <div className="border-t border-border/70 p-4 space-y-3 bg-gradient-to-t from-indigo-500/5 to-transparent">
            <div className="rounded-lg border border-border/60 bg-background/60 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Signed in
              </div>
              <div className="truncate text-xs font-medium text-foreground" title={adminEmail}>
                {adminEmail}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start border-rose-500/30 text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isLoggingOut ? 'Signing out...' : 'Logout'}
            </Button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/5 via-background to-background">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/85 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open admin navigation</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex w-72 flex-col p-0">
                  {brandBlock}
                  <div className="flex-1 p-3.5">{renderNavList(() => setMobileOpen(false))}</div>
                  <div className="border-t border-border p-4 space-y-3">
                    <div className="truncate text-xs text-muted-foreground">{adminEmail}</div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start border-rose-500/30 text-rose-500"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      {isLoggingOut ? 'Signing out...' : 'Logout'}
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
              <span className="font-headline text-base font-semibold lg:hidden bg-gradient-to-r from-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                Portfolio CMS
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild className="border-indigo-500/30 hover:bg-indigo-500/10">
                <Link href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4 text-indigo-400" />
                  <span className="hidden sm:inline">View Live Site</span>
                </Link>
              </Button>
              <ThemeToggle />
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="lg:hidden border-rose-500/30 text-rose-500"
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only">Logout</span>
              </Button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
