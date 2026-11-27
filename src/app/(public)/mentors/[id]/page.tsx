'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api/client';
import { MentorProfile } from '@/lib/api/types';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export default function MentorProfilePage() {
  const params = useParams<{ id: string }>();
  const [profile, setProfile] = useState<MentorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    setIsLoading(true);
    api
      .getMentorProfile(params.id)
      .then((data) => setProfile(data))
      .catch((err) => setError(err.message || 'মেন্টর প্রোফাইল পাওয়া যায়নি'))
      .finally(() => setIsLoading(false));
  }, [params?.id]);

  if (isLoading) {
    return (
      <div className="py-12 px-4 max-w-5xl mx-auto w-full space-y-6">
        <div className="h-36 bg-slate-200/70 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-200/70 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="py-16 px-4 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900">প্রোফাইল পাওয়া যায়নি</h1>
        <p className="text-xs sm:text-sm text-slate-600">{error}</p>
        <Link
          href="/departments/computer"
          className="inline-flex items-center space-x-1 text-sm font-bold text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ডিপার্টমেন্ট পেজে ফিরে যান</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8">
      <div>
        <Link
          href="/departments/computer"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-purple-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ডিপার্টমেন্ট ও মেন্টর তালিকায় ফিরে যান</span>
        </Link>
      </div>

      {/* Mentor Bio Header Card */}
      <Card className="border-slate-200 bg-white">
        <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-purple-700 text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-sm">
            {profile.name.charAt(0)}
          </div>
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {profile.memberships.map((m) => (
                <React.Fragment key={m.id}>
                  <Badge variant="purple">{m.department.name}</Badge>
                  <Badge variant="green">
                    {m.role === 'MENTOR'
                      ? 'ডিপার্টমেন্ট মেন্টর'
                      : m.role === 'DEPARTMENT_ADMIN'
                        ? 'ডিপার্টমেন্ট অ্যাডমিন'
                        : 'মডারেটর'}
                  </Badge>
                </React.Fragment>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {profile.name}
            </h1>

            {profile.memberships.some((m) => m.expertise) && (
              <div className="text-xs sm:text-sm font-bold text-purple-800 flex items-center space-x-1.5">
                <Award className="w-4 h-4 text-purple-700 shrink-0" />
                <span>
                  বিশেষজ্ঞতা:{' '}
                  {profile.memberships
                    .map((m) => m.expertise)
                    .filter(Boolean)
                    .join(' • ')}
                </span>
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              {profile.bio ||
                'বাংলাদেশ পলিটেকনিক শিক্ষার্থীদের প্র্যাকটিক্যাল দক্ষতা উন্নয়ন ও ক্যারিয়ার গাইডলাইনে সহায়তাকারী মেন্টর।'}
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold text-slate-700">
              <span className="inline-flex items-center space-x-1">
                <BookOpen className="w-4 h-4 text-purple-700" />
                <span>প্রকাশিত গাইড: {profile.authoredRevisions.length}টি</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-purple-700" />
                <span>পর্যালোচিত গাইড: {profile.reviewedRevisions.length}টি</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <MessageSquare className="w-4 h-4 text-purple-700" />
                <span>প্রদত্ত উত্তর: {profile.answers.length}টি</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4 text-purple-700" />
                <span>রিভিউকৃত প্রজেক্ট: {(profile as any)._count?.submissionFeedbacks || 0}টি</span>
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Published Guides Authored or Reviewed */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-purple-700" />
          <span>রচিত ও সম্পাদিত ক্যারিয়ার গাইডসমূহ</span>
        </h2>

        {profile.authoredRevisions.length === 0 && profile.reviewedRevisions.length === 0 ? (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
            এখনো কোনো প্রকাশিত গাইড তালিকাভুক্ত নেই।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...profile.authoredRevisions, ...profile.reviewedRevisions]
              .filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx)
              .map((rev) => (
                <Link
                  key={rev.id}
                  href={`/departments/${rev.track.department.slug}/tracks/${rev.track.slug}`}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="purple">{rev.track.department.name}</Badge>
                      <span className="text-xs text-slate-400">ভার্সন v{rev.version}</span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{rev.title}</h3>
                  </div>
                  <div className="text-xs font-bold text-purple-700 inline-flex items-center space-x-1">
                    <span>গাইডটি পড়ুন</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
          </div>
        )}
      </div>

      {/* Answered Community Questions */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-purple-700" />
          <span>শিক্ষার্থীদের প্রশ্নে মেন্টরের সাম্প্রতিক উত্তরসমূহ ({profile.answers.length})</span>
        </h2>

        {profile.answers.length === 0 ? (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
            এখনো কোনো প্রশ্নের উত্তর প্রদান করা হয়নি।
          </div>
        ) : (
          <div className="space-y-4">
            {profile.answers.map((ans) => (
              <div
                key={ans.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="purple">{ans.question.track.title}</Badge>
                  <span className="text-xs text-slate-400">
                    {new Date(ans.createdAt).toLocaleDateString('bn-BD')}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-slate-900">
                  প্রশ্ন: {ans.question.title}
                </div>
                <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <span className="font-bold text-purple-900">উত্তর: </span>
                  {ans.body}
                </div>
                <div className="pt-1">
                  <Link
                    href={`/departments/${ans.question.track.department.slug}/tracks/${ans.question.track.slug}#question-${ans.question.id}`}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:text-purple-900"
                  >
                    <span>মূল আলোচনা থ্রেডে যান</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
