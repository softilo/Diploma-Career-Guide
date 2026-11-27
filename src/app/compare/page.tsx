'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { TrackWithGuide } from '@/lib/api/types';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  DollarSign,
  Layers,
  Network,
  RotateCcw,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

const TRACK_OPTIONS = [
  { slug: 'web-development', title: 'ওয়েব ডেভেলপমেন্ট', icon: Code2 },
  { slug: 'app-development', title: 'অ্যাপ ডেভেলপমেন্ট', icon: Smartphone },
  { slug: 'networking', title: 'কম্পিউটার নেটওয়ার্কিং', icon: Network },
];

export default function ComparePage() {
  const [track1Slug, setTrack1Slug] = useState('web-development');
  const [track2Slug, setTrack2Slug] = useState('app-development');
  const [track1Data, setTrack1Data] = useState<TrackWithGuide | null>(null);
  const [track2Data, setTrack2Data] = useState<TrackWithGuide | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBothTracks = async (slug1: string, slug2: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const [t1, t2] = await Promise.all([
        api.getTrackGuide('computer', slug1),
        api.getTrackGuide('computer', slug2),
      ]);
      setTrack1Data(t1);
      setTrack2Data(t2);
    } catch (err: any) {
      console.error('Failed to load track comparison:', err);
      setError('ট্র্যাকের তথ্য লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBothTracks(track1Slug, track2Slug);
  }, [track1Slug, track2Slug]);

  const questions = [
    {
      id: 'daily_work',
      title: '১. এই ট্র্যাকে মূলত প্রতিদিন কী কাজ করতে হয়?',
      icon: Briefcase,
      getVal: (t: TrackWithGuide | null) => t?.dailyWork || 'তথ্য পাওয়া যায়নি',
    },
    {
      id: 'entry_role',
      title: '২. ডিপ্লোমা শেষ করে কোন এন্ট্রি লেভেল পদে চাকরি পাওয়া সম্ভব?',
      icon: Users,
      getVal: (t: TrackWithGuide | null) => t?.entryRole || 'তথ্য পাওয়া যায়নি',
    },
    {
      id: 'required_tools',
      title: '৩. কাজ করার জন্য কোন কোন সফটওয়্যার ও টুলস লাগবে?',
      icon: Wrench,
      getVal: (t: TrackWithGuide | null) => t?.requiredTools || 'তথ্য পাওয়া যায়নি',
    },
    {
      id: 'salary',
      title: '৪. এন্ট্রি লেভেলে শুরুতে আনুমানিক বেতন কেমন হতে পারে?',
      icon: DollarSign,
      getVal: (t: TrackWithGuide | null) => t?.salaryRange || 'আলোচনা সাপেক্ষে',
    },
    {
      id: 'first_task',
      title: '৫. প্রথম প্র্যাকটিক্যাল টাস্ক কী শিখতে হবে?',
      icon: CheckCircle2,
      getVal: (t: TrackWithGuide | null) => (
        <div className="space-y-1.5">
          <div className="font-semibold text-purple-900">{t?.guide?.taskTitle}</div>
          <p className="text-xs text-slate-600 line-clamp-3">{t?.guide?.taskDescription}</p>
        </div>
      ),
    },
    {
      id: 'portfolio_outcome',
      title: '৬. টাস্ক শেষে সিভি বা পোর্টফোলিওতে কী যুক্ত হবে?',
      icon: Sparkles,
      getVal: (t: TrackWithGuide | null) => t?.guide?.portfolioOutcome || 'প্রজেক্ট রেজাল্ট',
    },
    {
      id: 'roadmap_steps',
      title: '৭. রোডম্যাপের প্রধান ধাপসমূহ',
      icon: Layers,
      getVal: (t: TrackWithGuide | null) => (
        <ul className="space-y-1 text-xs text-slate-700">
          {(t?.steps || []).map((step, idx) => (
            <li key={step.id} className="flex items-start space-x-1.5">
              <span className="font-bold text-purple-700 shrink-0">{idx + 1}.</span>
              <span>{step.title}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="purple">ক্যারিয়ার তুলনা টুল</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          দুটি ক্যারিয়ার ট্র্যাকের সরাসরি তুলনা
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          কোন ট্র্যাকটি আপনার আগ্রহ ও মেধার সাথে মিলে তা জানতে একই প্রশ্নের প্রেক্ষিতে দুটি ফিল্ডের কাজের
          পার্থক্য বুঝে নিন।
        </p>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Track 1 Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            প্রথম ট্র্যাক নির্বাচন করুন:
          </label>
          <select
            value={track1Slug}
            onChange={(e) => setTrack1Slug(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-medium bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:border-purple-600"
          >
            {TRACK_OPTIONS.map((opt) => (
              <option key={opt.slug} value={opt.slug} disabled={opt.slug === track2Slug}>
                {opt.title}
              </option>
            ))}
          </select>
        </div>

        {/* Track 2 Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            দ্বিতীয় ট্র্যাক নির্বাচন করুন:
          </label>
          <select
            value={track2Slug}
            onChange={(e) => setTrack2Slug(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-medium bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:border-purple-600"
          >
            {TRACK_OPTIONS.map((opt) => (
              <option key={opt.slug} value={opt.slug} disabled={opt.slug === track1Slug}>
                {opt.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => fetchBothTracks(track1Slug, track2Slug)}
            className="px-3 py-1 bg-red-100 hover:bg-red-200 rounded text-xs font-semibold"
          >
            পুনরায় চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-12 bg-slate-200 rounded-xl animate-pulse" />
          <div className="h-64 bg-slate-200 rounded-xl animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Track Summary Badges & Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-purple-200 bg-purple-50/40">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-purple-700 font-semibold uppercase">ট্র্যাক ১</div>
                  <div className="text-lg font-bold text-slate-900">{track1Data?.title}</div>
                </div>
                <Link
                  href={`/departments/computer/tracks/${track1Data?.slug}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-purple-700 text-white hover:bg-purple-800 transition-colors inline-flex items-center space-x-1"
                >
                  <span>সম্পূর্ণ গাইড</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-purple-50/40">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-purple-700 font-semibold uppercase">ট্র্যাক ২</div>
                  <div className="text-lg font-bold text-slate-900">{track2Data?.title}</div>
                </div>
                <Link
                  href={`/departments/computer/tracks/${track2Data?.slug}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-purple-700 text-white hover:bg-purple-800 transition-colors inline-flex items-center space-x-1"
                >
                  <span>সম্পূর্ণ গাইড</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Desktop Table Header */}
          <div className="hidden md:grid md:grid-cols-2 gap-4 pb-2 border-b-2 border-purple-200 font-bold text-base text-slate-900 px-4">
            <div>{track1Data?.title}</div>
            <div>{track2Data?.title}</div>
          </div>

          {/* Comparison Questions: Grouped under question on mobile, Columns on desktop */}
          <div className="space-y-6">
            {questions.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-3"
              >
                {/* Question Header (Always spans full width) */}
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm sm:text-base border-b border-slate-100 pb-2.5">
                  <q.icon className="w-5 h-5 text-purple-700 shrink-0" />
                  <span>{q.title}</span>
                </div>

                {/* Answers: Mobile is stacked under the question, Desktop is 2 aligned columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6 pt-1">
                  {/* Track 1 Answer */}
                  <div className="p-3 sm:p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                    <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wider md:hidden">
                      {track1Data?.title}:
                    </div>
                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {q.getVal(track1Data)}
                    </div>
                  </div>

                  {/* Track 2 Answer */}
                  <div className="p-3 sm:p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                    <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wider md:hidden">
                      {track2Data?.title}:
                    </div>
                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {q.getVal(track2Data)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
