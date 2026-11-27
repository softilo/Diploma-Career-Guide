import Link from 'next/link';
import { api } from '@/lib/api/client';
import { DepartmentSummary, TrackSummary } from '@/lib/api/types';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  GitCompare,
  HelpCircle,
  Laptop,
  Network,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

function formatSalaryBadge(salaryRange?: string | null) {
  if (!salaryRange) return 'আলোচনা সাপেক্ষে';
  return salaryRange.split('(')[0].trim();
}

export default async function HomePage() {
  let departments: DepartmentSummary[] = [];
  try {
    departments = await api.getDepartments();
  } catch (error) {
    console.error('Failed to fetch departments on home page:', error);
  }

  const computerDept = departments.find((d) => d.slug === 'computer') || departments[0];
  const tracks = computerDept?.tracks || [];

  const trackIcons: Record<string, any> = {
    'web-development': Code2,
    'app-development': Smartphone,
    networking: Network,
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section — Editorial White Surface, Dark Ink, Restrained Purple Accent */}
      <section className="relative bg-white border-b border-slate-200/90 pt-10 pb-14 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-purple-50/80 via-purple-50/20 to-transparent"
        />

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-purple-50 border border-purple-200 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-purple-800 shadow-2xs">
            <Sparkles className="w-4 h-4 text-purple-700 shrink-0" />
            <span>বাংলাদেশ পলিটেকনিক ও ডিপ্লোমা শিক্ষার্থীদের ক্যারিয়ার কমিউনিটি</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.25]">
            ডিপ্লোমা চলাকালীনই গড়ে তুলুন{' '}
            <span className="text-purple-700 underline decoration-purple-300 decoration-wavy underline-offset-8">
              বাস্তব জব-রেডি দক্ষতা
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            কোন ট্র্যাকে প্রতিদিন কী কাজ করতে হয়? কোন টুলস শেখা জরুরি? কনফিউশন দূর করতে পাশাপাশি
            দুটি ট্র্যাক তুলনা করুন, ১টি প্র্যাকটিক্যাল প্রজেক্ট শেষ করে পোর্টফোলিও বানান এবং
            সরাসরি ডিপার্টমেন্ট মেন্টরের সাহায্য নিন।
          </p>

          {/* Above-the-fold Concrete Next Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/compare"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm sm:text-base shadow-sm flex items-center justify-center space-x-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
            >
              <GitCompare className="w-5 h-5 shrink-0" />
              <span>দুটি ক্যারিয়ার ট্র্যাক তুলনা করুন</span>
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

          {/* Quick Jump Track Pills Above the Fold */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">সরাসরি গাইডে যান:</span>
            {tracks.map((t) => (
              <Link
                key={t.id}
                href={`/departments/computer/tracks/${t.slug}`}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 font-semibold transition-colors"
              >
                {t.title.split('(')[0].trim()} &rarr;
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Department & 3 Editorial Tracks Grid */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2 text-purple-700 font-bold text-xs sm:text-sm">
              <Laptop className="w-4 h-4 shrink-0" />
              <span>ডিপার্টমেন্ট গাইডলাইন • BTEB কারিকুলাম</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {computerDept?.name || 'কম্পিউটার টেকনোলজি (Computer Technology)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              ৩টি প্রধান ইন্ডাস্ট্রিয়াল ট্র্যাকের দৈনন্দিন কাজ, পদবী ও টুলস দেখে আপনার পছন্দের ট্র্যাকটি বেছে নিন।
            </p>
          </div>

          <Link
            href="/compare"
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs sm:text-sm font-bold inline-flex items-center space-x-1.5 transition-colors shrink-0"
          >
            <GitCompare className="w-4 h-4" />
            <span>পাশাপাশি তুলনা করুন &rarr;</span>
          </Link>
        </div>

        {/* 3 Equal-Height Editorial Track Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {tracks.map((track: TrackSummary) => {
            const Icon = trackIcons[track.slug] || Code2;
            const toolsList = (track.requiredTools || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <Card
                key={track.id}
                className="flex flex-col justify-between bg-white border-slate-200/90 hover:border-purple-300 hover:shadow-md transition-all duration-200"
              >
                <div>
                  <CardHeader className="space-y-3.5 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="green" className="text-xs font-bold">
                        {formatSalaryBadge(track.salaryRange)}
                      </Badge>
                    </div>
                    <div className="space-y-1.5 min-h-[4.75rem]">
                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                        {track.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {track.summary}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 text-xs sm:text-sm pt-5">
                    {/* Daily Work */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Briefcase className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>দৈনন্দিন কাজ:</span>
                      </div>
                      <p className="text-slate-700 text-xs leading-relaxed pl-5">
                        {track.dailyWork}
                      </p>
                    </div>

                    {/* Entry Role */}
                    <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100/80 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Users className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>এন্ট্রি লেভেল পদবী:</span>
                      </div>
                      <p className="text-purple-950 font-bold text-xs leading-relaxed pl-5">
                        {track.entryRole}
                      </p>
                    </div>

                    {/* Required Tools as Clean Chips */}
                    <div className="space-y-2">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Wrench className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>প্রয়োজনীয় টুলস ও প্রযুক্তি:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pl-5">
                        {toolsList.map((tool) => (
                          <span
                            key={tool}
                            className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 text-[11px] font-semibold"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-4 flex flex-col sm:flex-row items-center gap-2.5 bg-slate-50/70">
                  <Link
                    href={`/departments/computer/tracks/${track.slug}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-1.5 transition-colors shadow-2xs"
                  >
                    <span>রোডম্যাপ ও গাইড দেখুন</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href={`/compare?track1=${track.slug}`}
                    className="w-full sm:w-auto py-2.5 px-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs sm:text-sm flex items-center justify-center shrink-0 transition-colors"
                  >
                    তুলনা
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-t border-slate-200 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="purple">৪ ধাপে ক্যারিয়ার প্রস্তুতি</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              কীভাবে শুরু করবেন আপনার ক্যারিয়ার যাত্রা?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              পলিটেকনিকের সেমিস্টার পড়াশোনার পাশাপাশি বাস্তব প্রজেক্ট ও মেন্টর গাইডলাইনে নিজেকে প্রস্তুত করুন।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '১',
                title: 'ট্র্যাক তুলনা ও নির্বাচন',
                desc: 'আপনার আগ্রহ অনুযায়ী ওয়েব, অ্যাপ কিংবা নেটওয়ার্কিং ট্র্যাকের কাজের ধরন ও টুলস পাশাপাশি তুলনা করুন।',
                href: '/compare',
                cta: 'তুলনা করুন',
              },
              {
                num: '২',
                title: 'ফ্রি রিসোর্স ও রোডম্যাপ',
                desc: 'প্রতিটি ধাপের যাচাইকৃত ফ্রি রিসোর্স থেকে স্টেপ-বাই-স্টেপ শিখে নিজের প্ল্যানে টিক চিহ্ন দিন।',
                href: '/departments/computer/tracks/web-development',
                cta: 'রোডম্যাপ দেখুন',
              },
              {
                num: '৩',
                title: 'প্রথম প্র্যাকটিক্যাল টাস্ক',
                desc: 'শুধু থিওরি নয়, ভেরিফিকেশন চেকলিস্ট মেনে প্রথম বাস্তব প্রজেক্ট তৈরি করে পোর্টফোলিওতে যুক্ত করুন।',
                href: '/plan',
                cta: 'আমার প্ল্যান',
              },
              {
                num: '৪',
                title: 'মেন্টর থেকে সমাধান নিন',
                desc: 'কোডে বা ল্যাব টাস্কে আটকে গেলে প্রজেক্ট লিংকসহ প্রশ্ন করুন এবং সরাসরি ডিপার্টমেন্ট মেন্টরের উত্তর পান।',
                href: '/community',
                cta: 'প্রশ্ন করুন',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-4 hover:border-purple-200 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-700 text-white font-extrabold flex items-center justify-center text-sm shadow-2xs">
                    {step.num}
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
                <Link
                  href={step.href}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center space-x-1"
                >
                  <span>{step.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
