import type { Metadata } from 'next';
import { Schibsted_Grotesk, Sometype_Mono } from 'next/font/google';
import { connection } from 'next/server';
import './globals.css';

const sans = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-ui' });
const mono = Sometype_Mono({ subsets: ['latin'], variable: '--font-text' });

export const metadata: Metadata = {
  title: 'Vaultmind',
  description:
    'Finds keys, tokens and passwords in your prompt and masks them before anything reaches an AI.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // proxy.ts creates a CSP nonce per request, so no page can be prerendered.
  await connection();
  return (
    <html lang='en' className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
