'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api/client';
import { TrackWithGuide } from '@/lib/api/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  DollarSign,
  Layers,
  Network,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

const TRACK_OPTIONS = [
  { slug: 'web-development', title: 'ওয়েব ডেভেলপমেন্ট (Web Development)', short: 'ওয়েব ডেভেলপমেন্ট', icon: Code2 },
  { slug: 'app-development', title: 'অ্যাপ ডেভেলপমেন্ট (App Development)', short: 'অ্যাপ ডেভেলপমেন্ট', icon: Smartphone },
  { slug: 'networking', title: 'কম্পিউটার নেটওয়ার্কিং (Networking)', short: 'কম্পিউটার নেটওয়ার্কিং', icon: Network },
];

export default function ComparePage() {
  const searchParams = useSearchParams();
  const initialTrack1 = searchParams.get('track1');
  const initialTrack2 = searchParams.get('track2');

  const validSlugs = TRACK_OPTIONS.map((t) => t.slug);
  const defaultT1 =
    initialTrack1 && validSlugs.includes(initialTrack1) ? initialTrack1 : 'web-development';
  const defaultT2 =
    initialTrack2 && validSlugs.includes(initialTrack2) && initialTrack2 !== defaultT1
      ? initialTrack2
      : defaultT1 === 'app-development'
        ? 'web-development'
        : 'app-development';

  const [track1Slug, setTrack1Slug] = useState(defaultT1);
  const [track2Slug, setTrack2Slug] = useState(defaultT2);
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

  const handleSwapTracks = () => {
    setTrack1Slug(track2Slug);
    setTrack2Slug(track1Slug);
  };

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
      getVal: (t: TrackWithGuide | null) => (
        <span className="font-bold text-purple-950">{t?.entryRole || 'তথ্য পাওয়া যায়নি'}</span>
      ),
    },
    {
      id: 'required_tools',
      title: '৩. কাজ করার জন্য কোন কোন সফটওয়্যার ও টুলস শিখতে হবে?',
      icon: Wrench,
      getVal: (t: TrackWithGuide | null) => {
        const tools = (t?.requiredTools || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return (
          <div className="flex flex-wrap gap-1.5">
            {tools.map((tool) => (
              <span
                key={tool}
                className="px-2.5 py-0.5 rounded-md bg-white text-slate-800 border border-slate-200 text-xs font-semibold"
              >
                {tool}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      id: 'salary',
      title: '৪. এন্ট্রি লেভেলে শুরুতে আনুমানিক বেতন কেমন হতে পারে?',
      icon: DollarSign,
      getVal: (t: TrackWithGuide | null) => (
        <Badge variant="green" className="text-xs font-bold">
          {t?.salaryRange || 'আলোচনা সাপেক্ষে'}
        </Badge>
      ),
    },
    {
      id: 'first_task',
      title: '৫. প্রথম প্র্যাকটিক্যাল হ্যান্ডস-অন টাস্ক কী থাকবে?',
      icon: CheckCircle2,
      getVal: (t: TrackWithGuide | null) => (
        <div className="space-y-1.5">
          <div className="font-bold text-slate-900">{t?.guide?.taskTitle}</div>
          <p className="text-xs text-slate-600 leading-relaxed">{t?.guide?.taskDescription}</p>
        </div>
      ),
    },
    {
      id: 'portfolio_outcome',
      title: '৬. টাস্ক শেষে আপনার সিভি বা পোর্টফোলিওতে কী যুক্ত হবে?',
      icon: Sparkles,
      getVal: (t: TrackWithGuide | null) => (
        <span className="font-semibold text-emerald-900">{t?.guide?.portfolioOutcome}</span>
      ),
    },
    {
      id: 'roadmap_steps',
      title: '৭. লার্নিং রোডম্যাপের প্রধান ধাপসমূহ',
      icon: Layers,
      getVal: (t: TrackWithGuide | null) => (
        <ul className="space-y-1.5 text-xs text-slate-700">
          {(t?.steps || []).map((step, idx) => (
            <li key={step.id} className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="font-medium">{step.title}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8 overflow-x-hidden">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="purple">ক্যারিয়ার তুলনা টুল</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          দুটি ক্যারিয়ার ট্র্যাকের সরাসরি তুলনা
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          কোন ট্র্যাকটি আপনার আগ্রহ ও ল্যাব সুবিধার সাথে মানানসই তা বুঝতে একই প্রশ্নের আলোকে দুটি
          ট্র্যাকের কাজের ধরন, টুলস ও রোডম্যাপ তুলনা করুন।
        </p>

        {/* Quick Preset Comparison Buttons */}
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          {[
            { t1: 'web-development', t2: 'app-development', label: 'ওয়েব বনাম অ্যাপ' },
            { t1: 'web-development', t2: 'networking', label: 'ওয়েব বনাম নেটওয়ার্কিং' },
            { t1: 'app-development', t2: 'networking', label: 'অ্যাপ বনাম নেটওয়ার্কিং' },
          ].map((preset) => {
            const active =
              (track1Slug === preset.t1 && track2Slug === preset.t2) ||
              (track1Slug === preset.t2 && track2Slug === preset.t1);
            return (
              <button
                key={preset.label}
                onClick={() => {
                  setTrack1Slug(preset.t1);
                  setTrack2Slug(preset.t2);
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-purple-50 hover:text-purple-800'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
        {/* Track 1 Selector */}
        <div className="md:col-span-5 space-y-1.5">
          <label
            htmlFor="track1-select"
            className="block text-xs font-bold text-purple-800 uppercase tracking-wider"
          >
            প্রথম ট্র্যাক নির্বাচন করুন
          </label>
          <select
            id="track1-select"
            value={track1Slug}
            onChange={(e) => {
              const next = e.target.value;
              if (next === track2Slug) {
                setTrack2Slug(track1Slug);
              }
              setTrack1Slug(next);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:border-purple-600"
          >
            {TRACK_OPTIONS.map((opt) => (
              <option key={opt.slug} value={opt.slug}>
                {opt.title}
              </option>
            ))}
          </select>
        </div>

        {/* Swap Button */}
        <div className="md:col-span-1 flex justify-center">
          <button
            type="button"
            onClick={handleSwapTracks}
            title="ট্র্যাক দুটি অদলবদল করুন"
            className="cursor-pointer p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-purple-700 transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        {/* Track 2 Selector */}
        <div className="md:col-span-5 space-y-1.5">
          <label
            htmlFor="track2-select"
            className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
          >
            দ্বিতীয় ট্র্যাক নির্বাচন করুন
          </label>
          <select
            id="track2-select"
            value={track2Slug}
            onChange={(e) => {
              const next = e.target.value;
              if (next === track1Slug) {
                setTrack1Slug(track2Slug);
              }
              setTrack2Slug(next);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:border-purple-600"
          >
            {TRACK_OPTIONS.map((opt) => (
              <option key={opt.slug} value={opt.slug}>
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
          <Button size="sm" variant="outline" onClick={() => fetchBothTracks(track1Slug, track2Slug)}>
            পুনরায় চেষ্টা করুন
          </Button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-20 bg-slate-200/70 rounded-2xl animate-pulse" />
          <div className="h-44 bg-slate-200/70 rounded-2xl animate-pulse" />
          <div className="h-44 bg-slate-200/70 rounded-2xl animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Track Summary Header Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-purple-200 bg-white">
              <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <Badge variant="purple">ট্র্যাক ১</Badge>
                  <h2 className="text-lg font-extrabold text-slate-900">{track1Data?.title}</h2>
                  <p className="text-xs text-slate-600 line-clamp-1">{track1Data?.summary}</p>
                </div>
                <Link
                  href={`/departments/computer/tracks/${track1Data?.slug}`}
                  className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl bg-purple-700 text-white hover:bg-purple-800 transition-colors inline-flex items-center justify-center space-x-1"
                >
                  <span>গাইড ও রোডম্যাপ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>

            <Card className="border-slate-300 bg-white">
              <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <Badge variant="slate">ট্র্যাক ২</Badge>
                  <h2 className="text-lg font-extrabold text-slate-900">{track2Data?.title}</h2>
                  <p className="text-xs text-slate-600 line-clamp-1">{track2Data?.summary}</p>
                </div>
                <Link
                  href={`/departments/computer/tracks/${track2Data?.slug}`}
                  className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-900 transition-colors inline-flex items-center justify-center space-x-1"
                >
                  <span>গাইড ও রোডম্যাপ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Comparison Questions: Grouped under same question on 360px mobile, Aligned 2 columns on desktop */}
          <div className="space-y-5">
            {questions.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 sm:p-6 space-y-4"
              >
                {/* Question Title */}
                <div className="flex items-center space-x-2.5 text-slate-900 font-extrabold text-sm sm:text-base border-b border-slate-100 pb-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                    <q.icon className="w-4 h-4" />
                  </div>
                  <span>{q.title}</span>
                </div>

                {/* Both Answers: Stacked on mobile, Side-by-side columns on desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
                  {/* Track 1 Answer */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-purple-50/40 border border-purple-100 border-l-4 border-l-purple-600 space-y-1.5">
                    <div className="text-xs font-extrabold text-purple-800">
                      {track1Data?.title}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed break-words">
                      {q.getVal(track1Data)}
                    </div>
                  </div>

                  {/* Track 2 Answer */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80 border-l-4 border-l-slate-600 space-y-1.5">
                    <div className="text-xs font-extrabold text-slate-800">
                      {track2Data?.title}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-800 leading-relaxed break-words">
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
