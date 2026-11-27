'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();
  const DASHBOARD_ROUTES = ['/staff', '/plan', '/submissions', '/notifications', '/my-portfolio'];
  if (DASHBOARD_ROUTES.some((r) => pathname === r || pathname.startsWith(r + '/'))) {
    return null;
  }
  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand & Mission */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-700 flex items-center justify-center text-white font-extrabold text-sm tracking-wider">
                DCG
              </div>
              <span className="text-lg font-extrabold text-slate-900">
                Diploma Career Guide
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
              বাংলাদেশ কারিগরি শিক্ষা বোর্ডের (BTEB) পলিটেকনিক শিক্ষার্থীদের জন্য বাংলা-প্রথম
              ক্যারিয়ার তুলনা, ধাপভিত্তিক রোডম্যাপ, বাস্তব প্র্যাকটিক্যাল প্রজেক্ট এবং ডিপার্টমেন্ট
              মেন্টরশিপ কমিউনিটি।
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium text-purple-700">
              <span className="px-2.5 py-1 rounded-md bg-purple-50 border border-purple-100">
                ওয়েব ডেভেলপমেন্ট
              </span>
              <span className="px-2.5 py-1 rounded-md bg-purple-50 border border-purple-100">
                অ্যাপ ডেভেলপমেন্ট
              </span>
              <span className="px-2.5 py-1 rounded-md bg-purple-50 border border-purple-100">
                কম্পিউটার নেটওয়ার্কিং
              </span>
            </div>
          </div>

          {/* Tracks Direct Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              ক্যারিয়ার ট্র্যাকসমূহ
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  href="/departments/computer/tracks/web-development"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  ওয়েব ডেভেলপমেন্ট গাইড
                </Link>
              </li>
              <li>
                <Link
                  href="/departments/computer/tracks/app-development"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  অ্যাপ ডেভেলপমেন্ট গাইড
                </Link>
              </li>
              <li>
                <Link
                  href="/departments/computer/tracks/networking"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  কম্পিউটার নেটওয়ার্কিং গাইড
                </Link>
              </li>
              <li>
                <Link
                  href="/compare"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  দুটি ট্র্যাকের তুলনা করুন
                </Link>
              </li>
            </ul>
          </div>

          {/* Student & Community Links */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              শিক্ষার্থী ও কমিউনিটি
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  href="/plan"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  আমার প্ল্যান (My Plan)
                </Link>
              </li>
              <li>
                <Link
                  href="/community"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  প্রশ্ন ও উত্তর (Community Q&A)
                </Link>
              </li>
              <li>
                <Link
                  href="/departments/computer"
                  className="text-slate-600 hover:text-purple-700 font-medium transition-colors"
                >
                  কম্পিউটার টেকনোলজি বিভাগ ও মেন্টরবৃন্দ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© ২০২৬ Diploma Career Guide (DCG). সর্বস্বত্ব সংরক্ষিত।</p>
          <a
            href="https://softilo.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-slate-500 hover:text-purple-700 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded px-1"
          >
            <span>Powered by Softilo</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
