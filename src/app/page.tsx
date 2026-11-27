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
  Compass,
  DollarSign,
  Laptop,
  Network,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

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
    <div className="flex flex-col min-h-screen">
      {/* Hero Section - Concrete Action Above the Fold */}
      <section className="bg-gradient-to-b from-purple-900 via-purple-950 to-slate-900 text-white pt-12 pb-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-purple-800/40">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-purple-800/60 border border-purple-600/40 px-3.5 py-1.5 rounded-full text-xs sm:text-sm text-purple-200 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>বাংলাদেশ ডিপ্লোমা শিক্ষার্থীদের জন্য বাংলা-প্রথম প্ল্যাটফর্ম</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            ডিপ্লোমা চলাকালীনই তৈরি করুন{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-purple-200 to-pink-300">
              বাস্তব জব-রেডি দক্ষতা
            </span>
          </h1>

          <p className="text-base sm:text-xl text-purple-100/90 max-w-2xl mx-auto leading-relaxed">
            কোন ট্র্যাকে কী কাজ? কোন টুলস শেখা জরুরি? কনফিউশন দূর করতে ট্র্যাক তুলনা করুন,
            প্রথম প্রজেক্ট শেষ করে পোর্টফোলিও বানান এবং সরাসরি ডিপার্টমেন্ট মেন্টরের সাহায্য নিন।
          </p>

          {/* Above-the-fold Next Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/compare"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-base shadow-lg shadow-purple-950/50 flex items-center justify-center space-x-2 transition-all transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>ক্যারিয়ার ট্র্যাক তুলনা করুন</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/plan"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-base backdrop-blur-sm flex items-center justify-center space-x-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <CheckCircle2 className="w-5 h-5 text-purple-300" />
              <span>আমার প্ল্যান (My Plan)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Department & Tracks Grid */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center space-x-2 text-purple-700 font-semibold text-sm mb-1">
              <Laptop className="w-4 h-4" />
              <span>ডিপার্টমেন্ট গাইডলাইন</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {computerDept?.name || 'কম্পিউটার টেকনোলজি'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              ৩টি প্রধান ইন্ডাস্ট্রিয়াল ট্র্যাক বেছে নিয়ে বাস্তব প্রজেক্ট শুরু করুন।
            </p>
          </div>

          <Link
            href="/compare"
            className="text-sm font-semibold text-purple-700 hover:text-purple-900 inline-flex items-center space-x-1"
          >
            <span>একসাথে তুলনা করুন &rarr;</span>
          </Link>
        </div>

        {/* 3 Editorial Tracks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tracks.map((track: TrackSummary) => {
            const Icon = trackIcons[track.slug] || Code2;
            return (
              <Card
                key={track.id}
                className="flex flex-col hover:border-purple-300 hover:shadow-md transition-all duration-200"
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>
                    {track.salaryRange && (
                      <Badge variant="green" className="text-[11px]">
                        {track.salaryRange.split('/')[0]}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{track.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{track.summary}</p>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4 text-xs sm:text-sm">
                  {/* Daily Work */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Briefcase className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>দৈনন্দিন কাজ:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs leading-relaxed">
                      {track.dailyWork}
                    </p>
                  </div>

                  {/* Entry Role */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Users className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>এন্ট্রি পদবী:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs leading-relaxed font-medium">
                      {track.entryRole}
                    </p>
                  </div>

                  {/* Required Tools */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Wrench className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>প্রয়োজনীয় টুলস:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs leading-relaxed">
                      {track.requiredTools}
                    </p>
                  </div>
                </CardContent>

                <CardFooter className="pt-3">
                  <Link
                    href={`/departments/computer/tracks/${track.slug}`}
                    className="w-full py-2.5 px-4 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs sm:text-sm flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                  >
                    <span>রোডম্যাপ ও গাইডলাইন দেখুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-t border-slate-200 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              কীভাবে শুরু করবেন আপনার ক্যারিয়ার প্রস্তুতি?
            </h2>
            <p className="text-sm text-slate-600">
              পলিটেকনিকের সেমিস্টার পরীক্ষার পাশাপাশি ৪টি সহজ ধাপে প্রস্তুত হন ইন্ডাস্ট্রির জন্য।
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
                ১
              </div>
              <h3 className="font-bold text-slate-900 text-base">ট্র্যাক তুলনা ও নির্বাচন</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                আপনার আগ্রহ অনুযায়ী ওয়েব, অ্যাপ কিংবা নেটওয়ার্কিং ট্র্যাকের টুলস ও কাজের ধরন তুলনা করুন।
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
                ২
              </div>
              <h3 className="font-bold text-slate-900 text-base">ফ্রি রিসোর্স ও রোডম্যাপ</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                প্রতিটি বিষয়ের সেরা ফ্রি বাংলা ও ইংরেজি রিসোর্স থেকে স্টেপ-বাই-স্টেপ শিখে এগিয়ে যান।
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
                ৩
              </div>
              <h3 className="font-bold text-slate-900 text-base">প্রথম প্র্যাকটিক্যাল টাস্ক</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                শুধু থিওরি নয়, নির্দেশিত চেকলিস্ট মেনে প্রথম বাস্তব প্রজেক্ট তৈরি করে পোর্টফোলিওতে যুক্ত করুন।
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-sm">
                ৪
              </div>
              <h3 className="font-bold text-slate-900 text-base">মেন্টর থেকে সমাধান নিন</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                কোডে বা কনসেপ্টে আটকে গেলে ডিপার্টমেন্টের অভিজ্ঞ মেন্টর ও বড় ভাইদের কাছে প্রশ্ন করে উত্তর নিন।
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
