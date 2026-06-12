import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'SiteForge', template: '%s | SiteForge' },
  description: 'Free AI-generated websites for local businesses.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://siteforge.io'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
