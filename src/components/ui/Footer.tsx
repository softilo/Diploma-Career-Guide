'use client';

import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white font-bold text-sm tracking-wider">
                DCG
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Diploma Career Guide
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              বাংলাদেশ কারিগরি শিক্ষা বোর্ডের (BTEB) ডিপ্লোমা শিক্ষার্থীদের জন্য
              বাংলা-প্রথম ক্যারিয়ার রোডম্যাপ, রিয়েল প্র্যাকটিক্যাল টাস্ক এবং ডিপার্টমেন্টভিত্তিক মেন্টরশিপ প্ল্যাটফর্ম।
            </p>
            <div className="text-xs text-slate-500 pt-2">
              ওয়েব ডেভেলপমেন্ট • অ্যাপ ডেভেলপমেন্ট • কম্পিউটার নেটওয়ার্কিং
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">
              কমিউনিটি ও গাইড
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/departments/computer" className="hover:text-white transition-colors">
                  কম্পিউটার টেকনোলজি
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition-colors">
                  ক্যারিয়ার ট্র্যাক তুলনা
                </Link>
              </li>
              <li>
                <Link href="/plan" className="hover:text-white transition-colors">
                  আমার প্ল্যান (My Plan)
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white transition-colors">
                  প্রশ্ন ও উত্তর (Q&A)
                </Link>
              </li>
            </ul>
          </div>

          {/* Softilo & Ownership */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">
              উদ্যোগ
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              ডিপ্লোমা শিক্ষার্থীদের শিল্পভিত্তিক দক্ষতা বৃদ্ধি ও ক্যারিয়ার গঠনে সহায়তা করার একটি উন্মুক্ত প্ল্যাটফর্ম।
            </p>
            <div className="pt-2">
              <a
                href="https://softilo.io"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-purple-400 hover:text-purple-300 font-medium transition-colors"
              >
                Powered by Softilo &rarr;
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 Diploma Career Guide. সর্বস্বত্ব সংরক্ষিত।</p>
          <div className="mt-4 sm:mt-0">
            <a
              href="https://softilo.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-slate-200"
            >
              Powered by Softilo
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
