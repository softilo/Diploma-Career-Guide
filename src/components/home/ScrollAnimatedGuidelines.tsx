'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  FolderGit2,
  GitCompare,
  HelpCircle,
  Layers,
  MessageSquare,
  Sparkles,
  Target,
  UserCheck,
  Wrench,
} from 'lucide-react';

function Reveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.16, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden =
    direction === 'left'
      ? '-translate-x-10 opacity-0'
      : direction === 'right'
        ? 'translate-x-10 opacity-0'
        : direction === 'scale'
          ? 'scale-95 translate-y-6 opacity-0'
          : 'translate-y-10 opacity-0';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        shown ? 'translate-x-0 translate-y-0 scale-100 opacity-100' : hidden
      } ${className}`}
    >
      {children}
    </div>
  );
}

const JOURNEY_STEPS = [
  {
    step: '০১',
    tag: 'পেশাগুলো বোঝা',
    title: 'নিজের বিভাগের পেশাগুলো সহজ বাংলায় বুঝে নিন',
    desc: 'ডিপ্লোমা শেষ করে নিজের বিভাগে কী কী পেশায় যাওয়া যায়, সেখানে প্রতিদিন আসলে কী কাজ করতে হয়, শুরুতে কোন পদে ঢোকা যায় এবং কী কী টুলস লাগে—তা কোনো কঠিন ইংরেজি ছাড়াই এক নজরে দেখে নিন।',
    cta: 'বিভাগ ও পেশাগুলো দেখুন',
    href: '/departments/computer',
    previewType: 'understand',
  },
  {
    step: '০২',
    tag: 'পাশাপাশি তুলনা',
    title: 'কোন পেশা আপনার আগ্রহ ও সামর্থ্যের সঙ্গে মেলে তা তুলনা করুন',
    desc: 'দুটি পেশার মধ্যে কনফিউশন থাকলে অনুমানের ওপর সিদ্ধান্ত নেবেন না। একই প্রশ্নের নিচে দুটি পেশার দৈনন্দিন কাজ, প্রয়োজনীয় সফটওয়্যার ও শুরুর প্রস্তুতি পাশাপাশি রেখে তুলনা করুন।',
    cta: 'দুটি পেশা তুলনা করুন',
    href: '/compare',
    previewType: 'compare',
  },
  {
    step: '০৩',
    tag: 'হাতে-কলমে প্রথম কাজ',
    title: 'পছন্দের পথে প্রথম পদক্ষেপ নিন ১টি বাস্তব কাজের মাধ্যমে',
    desc: 'শুধু বই পড়ে বা ভিডিও দেখে প্রস্তুতি প্রমাণ করা যায় না। প্রতিটি পেশার গাইডে দেওয়া ধাপগুলো একে একে শেষ করুন এবং নির্দেশিত প্রথম কাজটি নিজে হাতে-কলমে সম্পন্ন করে নিজের প্রস্তুতির প্রমাণ তৈরি করুন।',
    cta: 'আমার প্ল্যানে কাজ শুরু করুন',
    href: '/plan',
    previewType: 'task',
  },
  {
    step: '০৪',
    tag: 'মেন্টরের পরামর্শ',
    title: 'নিজের কাজের মাধ্যমে প্রস্তুতি দেখান ও মেন্টরের পরামর্শ নিন',
    desc: 'কাজ করতে গিয়ে কোথাও আটকে গেলে প্রশ্ন করুন অথবা আপনার করা কাজটি জমা দিন। আপনার বিভাগের অভিজ্ঞ মেন্টররা আপনার কাজ দেখে সরাসরি পরামর্শ দেবেন, যাতে ডিপ্লোমা শেষ করার আগেই আপনার কাজের পোর্টফোলিও তৈরি হয়ে যায়।',
    cta: 'কাজ জমা দিন বা প্রশ্ন করুন',
    href: '/community',
    previewType: 'mentor',
  },
];

const STAGE_GUIDES = [
  {
    id: 'explore',
    label: 'আমি এখনো পেশা খুঁজছি',
    semester: '১ম – ৩য় পর্বের শিক্ষার্থীদের জন্য',
    heading: 'আগে নিজের বিভাগের পেশাগুলোর বাস্তব কাজের পার্থক্য বুঝুন',
    points: [
      'আপনার বিভাগের প্রধান পেশাগুলোর দৈনন্দিন কাজ ও শুরুর পদবী পড়ুন।',
      'তুলনা পেজে গিয়ে যেকোনো দুটি পেশাকে পাশাপাশি রেখে মিলিয়ে দেখুন কোন কাজটি আপনার ভালো লাগে।',
      'পছন্দের পেশাটি বেছে নিয়ে "আমার প্ল্যানে" সংরক্ষণ করুন।',
    ],
    cta: 'দুটি পেশা তুলনা করে শুরু করুন',
    href: '/compare',
  },
  {
    id: 'build',
    label: 'আমি কাজ শেখা শুরু করেছি',
    semester: '৪র্থ – ৬ষ্ঠ পর্বের শিক্ষার্থীদের জন্য',
    heading: 'গাইডের ধাপ ধরে এগিয়ে যান এবং ১টি হাতে-কলমে কাজ শেষ করুন',
    points: [
      'পেশাভিত্তিক গাইডের প্রতিটি ধাপের ফ্রি রিসোর্স থেকে শিখে চেকবক্সে টিক দিন।',
      'গাইডে দেওয়া প্রথম হাতে-কলমে কাজটি (Practical Task) নিজে তৈরি করুন।',
      'কোথাও আটকে গেলে কাজের লিংকসহ কমিউনিটিতে প্রশ্ন করে মেন্টরের সাহায্য নিন।',
    ],
    cta: 'আমার প্ল্যানে ফিরে যান',
    href: '/plan',
  },
  {
    id: 'prove',
    label: 'আমি কাজের প্রস্তুতি দেখাতে চাই',
    semester: '৭ম – ৮ম পর্বের শিক্ষার্থীদের জন্য',
    heading: 'ডিপ্লোমা শেষ হওয়ার আগেই নিজের কাজের প্রমাণ ও মেন্টর রিভিউ নিন',
    points: [
      'আপনার তৈরি করা প্রজেক্ট বা কাজের লিংক সাবমিশন পেজে জমা দিন।',
      'বিভাগের মেন্টরের দেওয়া পরামর্শ অনুযায়ী কাজটি সংশোধন (Revise) করে নিখুঁত করুন।',
      'যাচাইকৃত কাজটি আপনার সিভি ও পোর্টফোলিওতে যুক্ত করে চাকরির প্রস্তুতি দেখান।',
    ],
    cta: 'আপনার কাজ জমা দিন',
    href: '/submissions',
  },
];

function StepInteractivePreview({ type }: { type: string }) {
  if (type === 'understand') {
    return (
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3.5 shadow-inner">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">
            পেশা পরিচিতি কার্ড
          </span>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            সহজ বাংলা গাইড
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
          <div className="text-xs font-extrabold text-slate-500">প্রতিদিন কী কাজ করতে হয়?</div>
          <div className="text-xs sm:text-sm font-semibold text-slate-900">
            বাস্তব কর্মক্ষেত্রে প্রতিদিনের মূল দায়িত্ব ও কাজের পরিবেশের স্পষ্ট বিবরণ।
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
            <div className="text-[11px] font-bold text-purple-700">শুরুর পদবী</div>
            <div className="text-xs font-extrabold text-slate-900 mt-0.5">এন্ট্রি-লেভেল রোল</div>
          </div>
          <div className="p-3 rounded-xl bg-white border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500">প্রয়োজনীয় টুলস</div>
            <div className="text-xs font-extrabold text-slate-900 mt-0.5">হাতে-কলমে যন্ত্রপাতি</div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'compare') {
    return (
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 shadow-inner">
        <div className="text-xs font-extrabold text-slate-800 flex items-center space-x-1.5">
          <GitCompare className="w-4 h-4 text-purple-700" />
          <span>প্রশ্ন: এই পেশায় প্রতিদিন মূলত কী কাজ করতে হয়?</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="p-3.5 rounded-xl bg-white border-l-4 border-l-purple-600 border border-slate-200 space-y-1">
            <div className="text-[11px] font-extrabold text-purple-800">১ম পেশা বিকল্প</div>
            <div className="text-xs text-slate-700">
              ডিজাইন ও কোড লিখে ব্যবহারকারীর জন্য ইন্টারফেস ও সিস্টেম তৈরি করা।
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-white border-l-4 border-l-slate-700 border border-slate-200 space-y-1">
            <div className="text-[11px] font-extrabold text-slate-800">২য় পেশা বিকল্প</div>
            <div className="text-xs text-slate-700">
              নেটওয়ার্ক, সার্ভার বা সিস্টেম কনফিগার ও ট্রাবলশুটিং পরিচালনা করা।
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'task') {
    return (
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 shadow-inner">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-purple-900">হাতে-কলমে প্রথম কাজ</span>
          <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
            ২/২ ধাপ সম্পন্ন
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs font-semibold text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>১. গাইডের ফ্রি রিসোর্স দেখে মূল কাজটি অনুশীলন করা</span>
          </div>
          <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs font-semibold text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>২. চেকলিস্ট মিলিয়ে নিজের প্রথম প্রজেক্ট আউটপুট তৈরি করা</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 shadow-inner">
      <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
        <div className="text-[11px] font-bold text-slate-500">শিক্ষার্থীর কাজ ও প্রশ্ন</div>
        <div className="text-xs font-extrabold text-slate-900">
          &ldquo;আমার প্রথম প্রজেক্টটি তৈরি করেছি, রেসপন্সিভ লেআউটটি কি ঠিক হয়েছে?&rdquo;
        </div>
      </div>
      <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 space-y-1">
        <div className="flex items-center space-x-1.5 text-[11px] font-extrabold text-purple-900">
          <UserCheck className="w-3.5 h-3.5 text-purple-700" />
          <span>বিভাগের মেন্টরের পরামর্শ:</span>
        </div>
        <div className="text-xs text-slate-800 leading-relaxed">
          &ldquo;চমৎকার শুরু! মোবাইল স্ক্রিনে বাটনগুলোর দূরত্ব সামান্য বাড়ালেই এটি পোর্টফোলিওতে দেওয়ার জন্য সম্পূর্ণ প্রস্তুত।&rdquo;
        </div>
      </div>
    </div>
  );
}

export function ScrollAnimatedGuidelines() {
  const [activeStage, setActiveStage] = useState('explore');
  const currentStageObj =
    STAGE_GUIDES.find((s) => s.id === activeStage) || STAGE_GUIDES[0];

  return (
    <div className="space-y-20 py-12 sm:py-16 overflow-hidden">
      {/* SECTION 1: MISSION & VISION — Word-for-word centerpiece with Scroll Animation */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
        <Reveal direction="up">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>আমাদের লক্ষ্য ও উদ্দেশ্য</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              কেন Diploma Career Guide তৈরি করা হয়েছে?
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Mission Card */}
          <Reveal direction="left" delay={80} className="h-full">
            <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border-2 border-purple-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5 relative overflow-hidden">
              <div className="space-y-4">
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-purple-700 text-white text-xs sm:text-sm font-extrabold shadow-2xs">
                  <Target className="w-4 h-4" />
                  <span>আমাদের মিশন (Mission)</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                  ডিপ্লোমা শিক্ষার্থীদের নিজের বিভাগের পেশাগুলো বুঝতে, তুলনা করতে এবং পছন্দের পথে প্রথম
                  পদক্ষেপ নিতে সাহায্য করা। এ জন্য আমরা সহজ বাংলায় পেশাভিত্তিক গাইড, হাতে-কলমে কাজ এবং
                  মেন্টরের পরামর্শ এক জায়গায় আনব।
                </p>
              </div>
              <div className="pt-4 border-t border-purple-100 flex flex-wrap gap-2 text-xs font-extrabold text-purple-800">
                <span className="px-2.5 py-1 rounded-lg bg-purple-50">সহজ বাংলায় গাইড</span>
                <span className="px-2.5 py-1 rounded-lg bg-purple-50">হাতে-কলমে কাজ</span>
                <span className="px-2.5 py-1 rounded-lg bg-purple-50">মেন্টরের পরামর্শ</span>
              </div>
            </div>
          </Reveal>

          {/* Vision Card */}
          <Reveal direction="right" delay={160} className="h-full">
            <div className="h-full p-6 sm:p-8 rounded-3xl bg-white border-2 border-slate-200 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between space-y-5 relative overflow-hidden">
              <div className="space-y-4">
                <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-extrabold shadow-2xs">
                  <Eye className="w-4 h-4 text-purple-300" />
                  <span>আমাদের ভিশন (Vision)</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                  বাংলাদেশের প্রতিটি ডিপ্লোমা শিক্ষার্থী যেন পড়াশোনার সময়ই বুঝতে পারে কোন পেশা তার
                  আগ্রহ ও সামর্থ্যের সঙ্গে মেলে, আর ডিপ্লোমা শেষ করার আগেই নিজের কাজের মাধ্যমে সেই পেশার
                  প্রস্তুতি দেখাতে পারে।
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2 text-xs font-extrabold text-slate-700">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">আগ্রহ ও সামর্থ্যের মিল</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">নিজের কাজের মাধ্যমে প্রস্তুতি</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 2: Scroll-Animated 4-Step Visual Journey */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-14">
          <Reveal direction="up">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="px-3.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-extrabold">
                পেশা বোঝা থেকে প্রস্তুতি দেখানো
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
                কীভাবে আপনি নিজের পছন্দের পথে প্রথম পদক্ষেপ নেবেন?
              </h2>
              <p className="text-xs sm:text-base text-slate-600">
                স্ক্রল করে দেখুন কীভাবে ৪টি সহজ ধাপে একজন ডিপ্লোমা শিক্ষার্থী নিজের কাজের মাধ্যমে পেশার প্রস্তুতি তৈরি করে।
              </p>
            </div>
          </Reveal>

          <div className="space-y-12">
            {JOURNEY_STEPS.map((item, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <div
                  key={item.step}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center ${
                    reverse ? 'lg:flex-row-reverse' : ''
                  }`}
                >
                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}>
                    <Reveal direction={reverse ? 'right' : 'left'} delay={60}>
                      <div className="space-y-4">
                        <div className="inline-flex items-center space-x-2">
                          <span className="w-9 h-9 rounded-xl bg-purple-700 text-white font-extrabold text-sm flex items-center justify-center shadow-2xs">
                            {item.step}
                          </span>
                          <span className="text-xs font-extrabold text-purple-700 uppercase tracking-wider">
                            {item.tag}
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                        <div className="pt-1">
                          <Link
                            href={item.href}
                            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-700 text-purple-800 hover:text-white border border-purple-200 text-xs sm:text-sm font-extrabold transition-all"
                          >
                            <span>{item.cta}</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </Reveal>
                  </div>

                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : 'lg:order-2'}`}>
                    <Reveal direction={reverse ? 'left' : 'right'} delay={150}>
                      <StepInteractivePreview type={item.previewType} />
                    </Reveal>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: Interactive Student Stage Selector ("আপনি এখন কোন পর্যায়ে আছেন?") */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
        <Reveal direction="up">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
              আপনার বর্তমান অবস্থা অনুযায়ী পরবর্তী কাজ
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              আপনি এখন ডিপ্লোমা পড়াশোনার কোন পর্যায়ে আছেন?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              নিচের যেকোনো একটি বাটনে ক্লিক করে দেখে নিন আজ আপনার প্রথম কাজ কী হওয়া উচিত।
            </p>
          </div>
        </Reveal>

        <Reveal direction="scale" delay={100}>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {STAGE_GUIDES.map((st) => {
                const active = st.id === activeStage;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStage(st.id)}
                    className={`cursor-pointer p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-purple-50 hover:border-purple-200'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-extrabold">{st.label}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-purple-100' : 'text-slate-500'
                      }`}
                    >
                      {st.semester}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
              <div className="text-base sm:text-xl font-extrabold text-slate-900">
                {currentStageObj.heading}
              </div>
              <div className="space-y-2.5">
                {currentStageObj.points.map((pt, i) => (
                  <div
                    key={i}
                    className="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  href={currentStageObj.href}
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-extrabold shadow-xs transition-colors"
                >
                  <span>{currentStageObj.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
