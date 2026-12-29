import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  title: 'Bungkusin — Solusi Kemasan untuk Bisnis',
  description: 'Jelajahi solusi kemasan Bungkusin dan mulai diskusikan kebutuhan bisnis Anda.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="font-sans">
      <body>{children}</body>
    </html>
  );
}

