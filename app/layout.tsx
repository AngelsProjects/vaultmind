import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vaultmind',
  description:
    'Privacy-first, memory-only AI chat workspace for software engineering',
  robots: 'noindex, nofollow', // Privacy-first: don't index
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className='antialiased'>{children}</body>
    </html>
  );
}
