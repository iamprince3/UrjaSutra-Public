import type { Metadata } from 'next';

import '../styles/globals.css';

import "./urjasutra-motion.css";
export const metadata: Metadata = {
  title: 'UrjaSutra',
  description: 'AI electricity decision platform for India',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
