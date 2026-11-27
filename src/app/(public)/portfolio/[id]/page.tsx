'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';

export default function PublicStudentPortfolioPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    setIsLoading(true);
    api
      .getPublicStudentPortfolio(params.id)
      .then(setData)
      .catch((err) => setError(err.message || 'পোর্টফোলিও পাওয়া যায়নি'))
      .finally(() => setIsLoading(false));
  }, [params?.id]);

  if (isLoading) {
    return (
      <div className="py-12 px-4 max-w-5xl mx-auto w-full space-y-6">
        <div className="h-40 bg-slate-200/70 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-200/70 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-16 px-4 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900">
          পোর্টফোলিওটি প্রাইভেট অথবা খুঁজে পাওয়া যায়নি
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">{error}</p>
        <Link href="/showcase" className="text-sm font-bold text-purple-700 hover:underline">
          শিক্ষার্থীদের কাজের শোকেসে ফিরে যান &rarr;
        </Link>
      </div>
    );
  }

  const { student, tracksProgress, showcasedProjects } = data;

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-10">
      {/* Student Readiness Header Card */}
      <Card className="border-2 border-purple-200 bg-white shadow-xs">
        <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-purple-700 text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-sm">
            {student.name.charAt(0)}
          </div>

          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple">DCG ক্যারিয়ার প্রস্তুতি পোর্টফোলিও</Badge>
              {student.semester && <Badge variant="green">{student.semester}</Badge>}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {student.name}
            </h1>

            {student.instituteName && (
              <div className="flex items-center space-x-1.5 text-xs sm:text-sm font-bold text-slate-700">
                <Building2 className="w-4 h-4 text-purple-700 shrink-0" />
                <span>{student.instituteName}</span>
              </div>
            )}

            {student.bio && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                {student.bio}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-700">
              <span className="inline-flex items-center space-x-1">
                <FolderGit2 className="w-4 h-4 text-purple-700" />
                <span>প্রদর্শিত প্রজেক্ট: {showcasedProjects.length}টি</span>
              </span>
              <span className="inline-flex items-center space-x-1">
                <BookOpen className="w-4 h-4 text-purple-700" />
                <span>অনুসৃত ক্যারিয়ার ট্র্যাক: {tracksProgress.length}টি</span>
              </span>
              {student.githubUrl && (
                <a
                  href={student.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-purple-700 hover:underline"
                >
                  <span>GitHub প্রোফাইল</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 1: Verified & Showcased Practical Projects */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-700" />
            <span>হাতে-কলমে সম্পন্ন করা কাজ ও মেন্টর যাচাই ({showcasedProjects.length})</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            শিক্ষার্থীর নিজের তৈরি প্রজেক্ট এবং বিভাগের মেন্টর কর্তৃক প্রদত্ত রিভিউ।
          </p>
        </div>

        {showcasedProjects.length === 0 ? (
          <Card className="p-8 text-center text-xs sm:text-sm text-slate-500">
            এখনো কোনো প্রজেক্ট পাবলিক শোকেসে যুক্ত করা হয়নি।
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {showcasedProjects.map((proj: any) => (
              <Card key={proj.id} className="p-6 space-y-4 border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple">{proj.department?.name}</Badge>
                    <Badge variant="slate">{proj.track?.title}</Badge>
                    <Badge variant="slate">ভার্সন v{proj.currentVersion}</Badge>
                  </div>
                  {proj.verifiedByMentor ? (
                    <Badge variant="green" className="py-1 px-3">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      <span>মেন্টর কর্তৃক যাচাইকৃত (Verified)</span>
                    </Badge>
                  ) : (
                    <Badge variant="amber">জমাকৃত কাজ</Badge>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{proj.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                    {proj.notes}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                  {proj.projectUrl && (
                    <a
                      href={proj.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-purple-700 text-white hover:bg-purple-800 inline-flex items-center space-x-1.5"
                    >
                      <span>সোর্স কোড / প্রজেক্ট ফাইল</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {proj.demoUrl && (
                    <a
                      href={proj.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 inline-flex items-center space-x-1.5"
                    >
                      <span>লাইভ ডেমো দেখুন</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {proj.mentorFeedback && (
                  <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1 text-xs sm:text-sm">
                    <div className="font-extrabold text-purple-950 text-xs flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4 text-purple-700" />
                      <span>
                        মেন্টর রিভিউ নোট (
                        {proj.verifiedByMentor ? (
                          <Link
                            href={`/mentors/${proj.verifiedByMentor.id}`}
                            className="underline hover:text-purple-700"
                          >
                            {proj.verifiedByMentor.name}
                          </Link>
                        ) : (
                          'ডিপার্টমেন্ট মেন্টর'
                        )}
                        ):
                      </span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">&ldquo;{proj.mentorFeedback}&rdquo;</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Career Track Roadmap Progress */}
      {tracksProgress.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2">
            <GraduationCap className="w-5 h-5 text-purple-700" />
            <span>পেশাভিত্তিক রোডম্যাপ ও সম্পন্নকৃত ধাপসমূহ</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tracksProgress.map((tp: any) => (
              <Card key={tp.trackId} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="purple">{tp.department?.name}</Badge>
                  <Badge variant="green">{tp.progressPercent}% সম্পন্ন</Badge>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{tp.trackTitle}</h3>
                <div className="text-xs text-slate-600">লক্ষ্য পদবী: {tp.entryRole}</div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-purple-700 h-full"
                    style={{ width: `${tp.progressPercent}%` }}
                  />
                </div>
                {tp.completedSteps?.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {tp.completedSteps.map((s: any) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-[11px] font-semibold"
                      >
                        ✓ {s.title}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
