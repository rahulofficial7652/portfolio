import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { GlobalErrorListener } from '@/components/global-error-listener';
import { ThemeProvider } from '@/components/theme-provider';
import { SonnerToaster } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { getSiteConfig } from '@/lib/portfolio-service';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: config.siteTitle || `${config.profileName} | Portfolio`,
    description: config.siteDescription,
    openGraph: {
      title: config.siteTitle || `${config.profileName} | Portfolio`,
      description: config.siteDescription,
      type: 'website',
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <body className="font-body antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <GlobalErrorListener />
          {children}
          <Toaster />
          <SonnerToaster />
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
