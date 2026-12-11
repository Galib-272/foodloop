import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/toaster';
import { MotionProvider } from '@/components/motion';

const inter = Inter({ subsets: ['latin'] });

const SITE_URL = process.env.APP_URL || 'https://foodloop-beta.vercel.app';
const DESCRIPTION =
  'FoodLoop helps businesses predict surplus food, connect with suitable recipient organizations, and coordinate food rescue before edible food goes to waste.';

// Icons (app/icon.svg, app/apple-icon.png) and the link-preview image (app/opengraph-image.png) are picked up from files.
export const viewport: Viewport = { themeColor: '#1e523a' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FoodLoop — Food Waste Zero',
  description: DESCRIPTION,
  applicationName: 'FoodLoop',
  openGraph: {
    type: 'website',
    siteName: 'FoodLoop',
    title: 'FoodLoop — predict surplus food and rescue it before it is wasted',
    description: DESCRIPTION,
    url: '/',
    locale: 'en_BD',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FoodLoop — predict surplus food and rescue it before it is wasted',
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MotionProvider>
          {children}
          <Toaster />
        </MotionProvider>
      </body>
    </html>
  );
}
