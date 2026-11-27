'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { PlanProgressItem } from '@/lib/api/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  Info,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'dcg_device_plan';

export default function PlanPage() {
  const { isLoggedIn } = useAuth();
  const [plans, setPlans] = useState<PlanProgressItem[]>([]);
  const [myQuestions, setMyQuestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Merge consent state
  const [pendingGuestPlan, setPendingGuestPlan] = useState<Record<string, any> | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeSuccess, setMergeSuccess] = useState(false);

  const loadPlans = async () => {
    setIsLoading(true);
    try {
      if (isLoggedIn) {
        const [dbPlans, studentQs] = await Promise.all([
          api.getPlan(),
          api.getMyQuestions().catch(() => []),
        ]);
        setPlans(dbPlans);
        setMyQuestions(studentQs);

        try {
          const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Object.keys(parsed).length > 0) {
              setPendingGuestPlan(parsed);
            }
          }
        } catch {}
      } else {
        setMyQuestions([]);
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const trackIds = Object.keys(parsed);

          if (trackIds.length > 0) {
            const depts = await api.getDepartments();
            const allTracks = depts.flatMap((d) =>
              d.tracks.map((t) => ({
                ...t,
                department: { id: d.id, name: d.name, slug: d.slug, code: d.code },
              })),
            );

            const guestItems: PlanProgressItem[] = [];
            for (const tId of trackIds) {
              const matched = allTracks.find((t) => t.id === tId || t.slug === tId);
              if (matched) {
                const compSteps = parsed[tId].completedStepIds || [];
                guestItems.push({
                  trackId: matched.id,
                  trackTitle: matched.title,
                  trackSlug: matched.slug,
                  department: matched.department,
                  completedStepIds: compSteps,
                  totalSteps: 5,
                  completedCount: compSteps.length,
                  progressPercent: Math.min(100, Math.round((compSteps.length / 5) * 100)),
                  isCompleted: compSteps.length >= 5,
                  savedAt: parsed[tId].updatedAt || new Date().toISOString(),
                  updatedAt: parsed[tId].updatedAt || new Date().toISOString(),
                });
              }
            }
            setPlans(guestItems);
          } else {
            setPlans([]);
          }
        } else {
          setPlans([]);
        }
      }
    } catch (err) {
      console.error('Failed to load plan:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, [isLoggedIn]);

  const handleMergeConsent = async () => {
    if (!pendingGuestPlan || !isLoggedIn) return;
    setIsMerging(true);
    try {
      const items = Object.entries(pendingGuestPlan).map(([trackId, data]: [string, any]) => ({
        trackId,
        completedStepIds: data.completedStepIds || [],
      }));

      await api.mergePlan(items);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setPendingGuestPlan(null);
      setMergeSuccess(true);
      await loadPlans();
    } catch (err) {
      console.error('Failed to merge plans:', err);
    } finally {
      setIsMerging(false);
    }
  };

  const handleDismissGuestData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setPendingGuestPlan(null);
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-purple-700 font-bold text-xs mb-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>শিক্ষার্থীর ব্যক্তিগত লার্নিং ড্যাশবোর্ড</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
            আমার প্ল্যান (My Plan)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            আপনার সংরক্ষিত ক্যারিয়ার ট্র্যাকের অগ্রগতি এবং আপনার করা প্রশ্নসমূহের মেন্টর উত্তর।
          </p>
        </div>

        <div>
          {isLoggedIn ? (
            <Badge variant="green" className="text-xs py-1 px-3">
              ✓ অ্যাকাউন্টে ক্লাউড সিঙ্ক সক্রিয়
            </Badge>
          ) : (
            <Badge variant="amber" className="text-xs py-1 px-3 flex items-center space-x-1">
              <HardDrive className="w-3.5 h-3.5 mr-1" />
              <span>এই ডিভাইসে সংরক্ষিত (Device-only)</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Guest Mode Notice */}
      {!isLoggedIn && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-sm font-extrabold">
                আপনার প্ল্যান বর্তমানে শুধু এই ডিভাইসে সংরক্ষিত (Device-only)
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                গেস্ট মোডে আপনার সম্পন্ন করা ধাপগুলো শুধু এই ব্রাউজারে সেভ থাকে। যেকোনো ডিভাইস থেকে
                অগ্রগতি ধরে রাখতে এবং মেন্টরকে প্রশ্ন করতে লগইন করুন। লগইন করার পর এক ক্লিকেই বর্তমান
                অগ্রগতি মার্জ করে নিতে পারবেন।
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <Link href="/login">
              <Button size="sm" variant="primary">
                লগইন
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" variant="outline">
                অ্যাকাউন্ট খুলুন
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* One-Time Merge Prompt Banner with Consent */}
      {isLoggedIn && pendingGuestPlan && (
        <div className="p-5 rounded-2xl bg-purple-50 border-2 border-purple-300 text-purple-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-extrabold">
                এই ডিভাইসের সংরক্ষিত অগ্রগতি কি আপনার অ্যাকাউন্টের সাথে মার্জ করতে চান?
              </div>
              <p className="text-xs text-purple-900 max-w-xl leading-relaxed">
                লগইন করার পূর্বে এই ডিভাইসে আপনি যে ধাপগুলোতে টিক দিয়েছিলেন, সেগুলো আপনার অ্যাকাউন্টের
                পূর্বের অগ্রগতির সাথে একীভূত (Merge) হবে। কোনো সম্পন্ন ধাপ মুছে যাবে না।
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <Button size="sm" variant="primary" onClick={handleMergeConsent} isLoading={isMerging}>
              সম্মতি দিয়ে মার্জ করুন
            </Button>
            <Button size="sm" variant="outline" onClick={handleDismissGuestData}>
              না, মুছে ফেলুন
            </Button>
          </div>
        </div>
      )}

      {mergeSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold">
          ✓ আপনার ডিভাইসের প্রগ্রেস সফলভাবে অ্যাকাউন্টে একীভূত (Merge) হয়েছে!
        </div>
      )}

      {/* Section 1: Saved Tracks & Progress */}
      <div className="space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-purple-700" />
          <span>সংরক্ষিত ক্যারিয়ার ট্র্যাক ও রোডম্যাপ অগ্রগতি</span>
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-44 bg-slate-200/70 rounded-2xl animate-pulse" />
            <div className="h-44 bg-slate-200/70 rounded-2xl animate-pulse" />
          </div>
        ) : plans.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-700 mx-auto flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-lg font-extrabold text-slate-900">
                আপনার প্ল্যানে এখনো কোনো ট্র্যাক যুক্ত নেই
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                কম্পিউটার টেকনোলজি বিভাগের যেকোনো একটি ট্র্যাক বেছে নিয়ে প্রথম ধাপে টিক দিন অথবা
                &ldquo;আমার প্ল্যানে যুক্ত করুন&rdquo; বাটনে ক্লিক করুন।
              </p>
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <Link href="/compare">
                <Button variant="primary" size="sm">
                  <span>ট্র্যাক তুলনা করুন</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/departments/computer">
                <Button variant="outline" size="sm">
                  কম্পিউটার বিভাগ দেখুন
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plans.map((item) => (
              <Card key={item.trackId} className="border-slate-200 flex flex-col justify-between">
                <CardHeader className="space-y-3 pb-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="purple">{item.department.name}</Badge>
                    <Badge variant={item.progressPercent === 100 ? 'green' : 'purple'}>
                      {item.progressPercent}% সম্পন্ন
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{item.trackTitle}</h3>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-3">
                      <div
                        className="bg-purple-700 h-full transition-all duration-300"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2.5 text-xs sm:text-sm py-4">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>সম্পন্ন ধাপসমূহ:</span>
                    <strong className="text-slate-900 font-extrabold">
                      {item.completedCount} / {item.totalSteps} টি ধাপ
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>সর্বশেষ অনুশীলন:</span>
                    <span className="text-slate-500 font-medium">
                      {new Date(item.updatedAt).toLocaleDateString('bn-BD', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </CardContent>

                <div className="p-4 bg-slate-50 border-t border-slate-100">
                  <Link
                    href={`/departments/${item.department.slug}/tracks/${item.trackSlug}`}
                    className="block w-full"
                  >
                    <Button variant="primary" size="sm" className="w-full">
                      <span>রোডম্যাপ চালু রাখুন (Resume)</span>
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Student's Asked Questions & Mentor Answers (Required by AGENTS.md) */}
      {isLoggedIn && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-purple-700" />
                <span>আমার করা প্রশ্ন ও মেন্টর উত্তর ({myQuestions.length})</span>
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                আপনার পোস্ট করা প্রশ্নগুলোর সর্বশেষ অবস্থা এবং ডিপার্টমেন্ট মেন্টরের দেওয়া উত্তর।
              </p>
            </div>
            <Link href="/community">
              <Button variant="outline" size="sm">
                নতুন প্রশ্ন করুন
              </Button>
            </Link>
          </div>

          {myQuestions.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-xs sm:text-sm text-slate-600">
                আপনি এখনো কোনো প্রশ্ন করেননি। প্র্যাকটিক্যাল প্রজেক্ট বা রোডম্যাপে আটকে গেলে প্রশ্ন করুন।
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple">{q.track?.title}</Badge>
                      <Badge
                        variant={
                          q.status === 'ANSWERED'
                            ? 'green'
                            : q.status === 'ASSIGNED'
                              ? 'blue'
                              : 'amber'
                        }
                      >
                        {q.status === 'ANSWERED'
                          ? 'মেন্টর উত্তর দিয়েছেন'
                          : q.status === 'ASSIGNED'
                            ? `মেন্টর অ্যাসাইনড (${q.assignedMentor?.name || 'মেন্টর'})`
                            : 'উত্তর অপেক্ষমাণ'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>

                    <Link
                      href={`/departments/${q.department?.slug || 'computer'}/tracks/${q.track?.slug}#question-${q.id}`}
                      className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center space-x-1"
                    >
                      <span>গাইড থ্রেডে দেখুন</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{q.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{q.body}</p>
                  </div>

                  {q.answers && q.answers.length > 0 && (
                    <div className="pt-2 space-y-2">
                      {q.answers.map((ans: any) => (
                        <div
                          key={ans.id}
                          className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-100 text-xs sm:text-sm space-y-1"
                        >
                          <div className="flex items-center justify-between font-bold text-purple-900 text-xs">
                            <span>
                              উত্তর দিয়েছেন:{' '}
                              {ans.author?.id ? (
                                <Link
                                  href={`/mentors/${ans.author.id}`}
                                  className="underline hover:text-purple-950"
                                >
                                  {ans.author.name}
                                </Link>
                              ) : (
                                ans.author?.name
                              )}
                            </span>
                            <span className="text-slate-400 font-normal">
                              {new Date(ans.createdAt).toLocaleDateString('bn-BD')}
                            </span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{ans.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
