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
  Clock,
  HardDrive,
  Info,
  LogIn,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'dcg_device_plan';

export default function PlanPage() {
  const { user, isLoggedIn } = useAuth();
  const [plans, setPlans] = useState<PlanProgressItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Merge modal/prompt state
  const [pendingGuestPlan, setPendingGuestPlan] = useState<Record<string, any> | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeSuccess, setMergeSuccess] = useState(false);

  // Load plans
  const loadPlans = async () => {
    setIsLoading(true);
    try {
      if (isLoggedIn) {
        const dbPlans = await api.getPlan();
        setPlans(dbPlans);

        // Check if there is also unmerged guest data in localStorage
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
        // Guest mode: load from localStorage and fetch track details
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const trackIds = Object.keys(parsed);

          if (trackIds.length > 0) {
            // Fetch published tracks to enrich local plan items
            const depts = await api.getDepartments();
            const allTracks = depts.flatMap((d) =>
              d.tracks.map((t) => ({ ...t, department: { id: d.id, name: d.name, slug: d.slug, code: d.code } })),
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
                  totalSteps: 5, // fallback baseline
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

  // Handle Consent-based one-time merge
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
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-purple-700 font-semibold text-xs mb-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>শিক্ষার্থীর ব্যক্তিগত ড্যাশবোর্ড</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            আমার প্ল্যান (My Plan)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            আপনার পছন্দের ক্যারিয়ার ট্র্যাকগুলোর রোডম্যাপ অগ্রগতি ও শেষ করা ধাপসমূহ।
          </p>
        </div>

        <div>
          {isLoggedIn ? (
            <Badge variant="green" className="text-xs py-1 px-3">
              অ্যাকাউন্টে ক্লাউড সিঙ্ক সক্রিয়
            </Badge>
          ) : (
            <Badge variant="amber" className="text-xs py-1 px-3 flex items-center space-x-1">
              <HardDrive className="w-3.5 h-3.5 mr-1" />
              <span>এই ডিভাইসে সংরক্ষিত (Guest Mode)</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Guest Mode Notice */}
      {!isLoggedIn && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold">আপনি বর্তমানে গেস্ট মোডে আছেন</div>
              <p className="text-xs text-amber-800">
                আপনার সম্পন্ন করা ধাপগুলো বর্তমানে শুধু এই ব্রাউজারে সংরক্ষিত। যেকোনো ডিভাইস থেকে প্রগ্রেস
                ধরে রাখতে বিনামূল্যে লগইন বা রেজিস্ট্রেশন করুন।
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <Link href="/login">
              <Button size="sm" variant="primary">লগইন</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" variant="outline">রেজিস্টার</Button>
            </Link>
          </div>
        </div>
      )}

      {/* One-Time Merge Prompt Banner with Consent */}
      {isLoggedIn && pendingGuestPlan && (
        <div className="p-5 rounded-2xl bg-purple-50 border-2 border-purple-300 text-purple-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-bold">
                ডিভাইসের সংরক্ষিত প্রগ্রেস মার্জ করতে চান?
              </div>
              <p className="text-xs text-purple-800 max-w-xl leading-relaxed">
                লগইন করার পূর্বে এই ডিভাইসে আপনি যেসকল ধাপ সম্পন্ন করেছিলেন, সেগুলোকে আপনার অ্যাকাউন্টের
                সাথে একীভূত (Merge) করা যাবে। এতে আপনার আগের কোনো অগ্রগতি হারাবে না।
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <Button
              size="sm"
              variant="primary"
              onClick={handleMergeConsent}
              isLoading={isMerging}
            >
              সম্মতি দিয়ে সিঙ্ক করুন
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismissGuestData}
            >
              বাতিল
            </Button>
          </div>
        </div>
      )}

      {mergeSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          আপনার ডিভাইসের প্রগ্রেস সফলভাবে অ্যাকাউন্টে মার্জ হয়েছে!
        </div>
      )}

      {/* Plan Tracks List */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 bg-slate-200 rounded-xl animate-pulse" />
          <div className="h-24 bg-slate-200 rounded-xl animate-pulse" />
        </div>
      ) : plans.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4 max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-700 mx-auto flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            আপনার প্ল্যানে এখনো কোনো ট্র্যাক যুক্ত নেই
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            কম্পিউটার টেকনোলজি বিভাগের ওয়েব, অ্যাপ বা নেটওয়ার্কিং ট্র্যাকের গাইডলাইন দেখে আপনার
            পছন্দের ট্র্যাকটি প্ল্যানে যুক্ত করুন।
          </p>
          <div className="pt-2">
            <Link href="/departments/computer">
              <Button variant="primary">
                <span>ট্র্যাকসমূহ ঘুরে দেখুন</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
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
                  <span className="text-xs font-semibold text-purple-700">
                    {item.progressPercent}% সম্পন্ন
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{item.trackTitle}</h3>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-3">
                    <div
                      className="bg-purple-600 h-full transition-all duration-300"
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 text-xs sm:text-sm py-4">
                <div className="flex items-center justify-between text-slate-600">
                  <span>সম্পন্ন ধাপ:</span>
                  <strong className="text-slate-900 font-bold">
                    {item.completedCount} / {item.totalSteps} টি ধাপ
                  </strong>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>সর্বশেষ অগ্রগতি:</span>
                  <span className="text-slate-500">
                    {new Date(item.updatedAt).toLocaleDateString('bn-BD', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </CardContent>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  href={`/departments/${item.department.slug}/tracks/${item.trackSlug}`}
                  className="w-full"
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
  );
}
