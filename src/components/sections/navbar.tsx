'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ThemeToggle } from '@/components/theme-toggle';
import { useIsMobile } from '@/hooks/use-mobile';
import { useScrollSpy } from '@/hooks/use-scroll-spy';

const SECTION_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;

const SECTION_IDS = SECTION_LINKS.map((link) => link.id);

function NavItems({
  isBlogPage,
  activeSection,
  onNavigate,
}: {
  isBlogPage: boolean;
  activeSection: string | null;
  onNavigate: () => void;
}) {
  return (
    <>
      {SECTION_LINKS.map((link) => {
        const isActive = !isBlogPage && activeSection === link.id;
        return (
          <Button key={link.id} variant="ghost" asChild>
            <Link
              href={`/#${link.id}`}
              className={`capitalize transition-colors ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={onNavigate}
            >
              {link.label}
            </Link>
          </Button>
        );
      })}
      <Button variant="ghost" asChild>
        <Link
          href="/blog"
          className={`transition-colors ${
            isBlogPage
              ? 'text-primary font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          onClick={onNavigate}
        >
          Blog
        </Link>
      </Button>
    </>
  );
}

export default function Navbar({ brandName = 'Rahul' }: { brandName?: string }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const activeSection = useScrollSpy(SECTION_IDS);
  const isBlogPage = pathname.startsWith('/blog');

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Code2 className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          <span className="text-lg sm:text-xl font-bold font-headline">{brandName}</span>
        </Link>
        <div className="flex items-center gap-2">
          {!isMobile && (
            <nav className="hidden md:flex gap-1">
              <NavItems
                isBlogPage={isBlogPage}
                activeSection={activeSection}
                onNavigate={closeMenu}
              />
            </nav>
          )}
          <ThemeToggle />
          {isMobile && (
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="sr-only">Open Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <Link href="/" className="flex items-center gap-2 mb-8" onClick={closeMenu}>
                  <Code2 className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  <span className="text-lg sm:text-xl font-bold font-headline">{brandName}</span>
                </Link>
                <nav className="flex flex-col gap-4 text-lg">
                  <NavItems
                    isBlogPage={isBlogPage}
                    activeSection={activeSection}
                    onNavigate={closeMenu}
                  />
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
