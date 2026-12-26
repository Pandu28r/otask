import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const atkinson = localFont({
  src: './fonts/atkinson-hyperlegible-next.woff2',
  weight: '200 800',
  variable: '--font-atkinson',
});

export const metadata: Metadata = {
  title: { default: 'Otask', template: '%s, Otask' },
  description: 'Siapa mengerjakan apa, sampai mana, dan kapan tenggatnya.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={atkinson.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
