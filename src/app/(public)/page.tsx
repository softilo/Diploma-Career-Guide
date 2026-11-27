import Link from 'next/link';
import { ScrollAnimatedGuidelines } from '@/components/home/ScrollAnimatedGuidelines';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GitCompare,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section — Built directly from the user's Mission & Vision */}
      <section className="relative bg-white border-b border-slate-200/90 pt-10 pb-14 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-purple-50/80 via-purple-50/20 to-transparent"
        />

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-purple-50 border border-purple-200 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-purple-800 shadow-2xs">
            <Sparkles className="w-4 h-4 text-purple-700 shrink-0" />
            <span>সহজ বাংলায় পেশাভিত্তিক গাইড • হাতে-কলমে কাজ • মেন্টরের পরামর্শ</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.25]">
            নিজের বিভাগের পেশাগুলো বুঝুন, তুলনা করুন এবং{' '}
            <span className="text-purple-700 underline decoration-purple-300 decoration-wavy underline-offset-8">
              নিজের কাজের মাধ্যমে প্রস্তুতি দেখান
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            পড়াশোনার সময়ই বুঝে নিন কোন পেশা আপনার আগ্রহ ও সামর্থ্যের সঙ্গে মেলে। পছন্দের পথে প্রথম
            হাতে-কলমে কাজটি শেষ করুন এবং ডিপ্লোমা শেষ করার আগেই বিভাগের মেন্টরের পরামর্শ নিয়ে নিজেকে প্রস্তুত করুন।
          </p>

          {/* Above-the-fold Concrete Next Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/compare"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm sm:text-base shadow-sm flex items-center justify-center space-x-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
            >
              <GitCompare className="w-5 h-5 shrink-0" />
              <span>পাশাপাশি দুটি পেশা তুলনা করুন</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            <Link
              href="/plan"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm sm:text-base shadow-2xs flex items-center justify-center space-x-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
            >
              <CheckCircle2 className="w-5 h-5 text-purple-700 shrink-0" />
              <span>আমার প্ল্যান (My Plan)</span>
            </Link>
          </div>

          {/* Quick Jump Pills */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">এক জায়গায় সব কিছু:</span>
            <Link
              href="/departments/computer"
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 font-semibold inline-flex items-center space-x-1 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-700" />
              <span>পেশাভিত্তিক গাইড</span>
            </Link>
            <Link
              href="/submissions"
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 font-semibold inline-flex items-center space-x-1 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-700" />
              <span>হাতে-কলমে কাজ জমা</span>
            </Link>
            <Link
              href="/community"
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 font-semibold inline-flex items-center space-x-1 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-purple-700" />
              <span>মেন্টরের পরামর্শ (Q&A)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Scroll-Animated Mission, Vision & 4-Step Visual Story */}
      <ScrollAnimatedGuidelines />
    </div>
  );
}
