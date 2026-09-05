import type { Metadata } from "next";
import { Inter } from 'next/font/google';
import './globals.css';


const interFont = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Bizeasy - Digital Platform',
  description: 'Create and manage your digital catalog and receive WhatsApp orders effortlessly.',
  keywords: ['online store', 'ecommerce', 'business catalog', 'whatsapp orders', 'bizeasy'],
  metadataBase: new URL('https://bizeasy.vercel.app'),
  openGraph: {
    title: 'BizEasy - Launch Your Online Store in Minutes',
    description: 'Create and manage your digital catalog and receive WhatsApp orders effortlessly.',
    url: 'https://bizeasy.vercel.app',
    siteName: 'BizEasy',
    images: [
      {
        url: '/Logo.png',
        width: 1200,
        height: 630,
        alt: 'BizEasy Platform Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BizEasy - Launch Your Online Store',
    description: 'Create and manage your digital catalog effortlessly.',
    images: ['/Logo.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${interFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F3E8FF] text-slate-900">
        {children}
      </body>
    </html>
  );
}
