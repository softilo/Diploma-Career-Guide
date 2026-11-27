import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { Navbar } from '@/components/ui/Navbar';
import { Footer } from '@/components/ui/Footer';

export const metadata: Metadata = {
  title: 'Diploma Career Guide (DCG) - পলিটেকনিক শিক্ষার্থীদের ক্যারিয়ার গাইড',
  description:
    'বাংলাদেশ কারিগরি শিক্ষা বোর্ডের কম্পিউটার টেকনোলজি ডিপ্লোমা শিক্ষার্থীদের জন্য ক্যারিয়ার রোডম্যাপ, রিয়েল প্র্যাকটিক্যাল টাস্ক এবং মেন্টরশিপ প্ল্যাটফর্ম।',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <AuthProvider>
          <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1 flex flex-col">
            <Suspense fallback={<div className="p-8 text-center text-slate-400">লোড হচ্ছে...</div>}>
              {children}
            </Suspense>
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
