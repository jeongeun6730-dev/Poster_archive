// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Archive — Digital Poster Collection',
  description: 'A precise, minimal archive of graphic design works. Swiss modernist digital collection.',
  keywords: ['archive', 'poster', 'graphic design', 'swiss modernism', 'typography'],
  openGraph: {
    title: 'Archive',
    description: 'A precise, minimal archive of graphic design works.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>{children}</body>
    </html>
  );
}
