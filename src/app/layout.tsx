import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Hind_Siliguri, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Diploma Career Guide (DCG) — পলিটেকনিক শিক্ষার্থীদের ক্যারিয়ার গাইড',
  description:
    'বাংলাদেশ কারিগরি শিক্ষা বোর্ডের (BTEB) ডিপ্লোমা শিক্ষার্থীদের জন্য বাংলা-প্রথম ক্যারিয়ার রোডম্যাপ, রিয়েল প্র্যাকটিক্যাল টাস্ক এবং ডিপার্টমেন্ট মেন্টরশিপ কমিউনিটি।',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${plusJakarta.variable} h-full antialiased`}
      style={{ colorScheme: 'light' }}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-purple-100 selection:text-purple-900">
        <AuthProvider>
          <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1 flex flex-col bg-slate-50 text-slate-900">
            <Suspense
              fallback={
                <div className="py-16 px-4 text-center text-slate-500 text-sm">
                  তথ্য লোড হচ্ছে...
                </div>
              }
            >
              {children}
            </Suspense>
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
