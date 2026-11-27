'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { ArrowLeft, CheckCircle2, ExternalLink, RefreshCw } from 'lucide-react';

export default function SubmissionDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const targetVersion = searchParams.get('version');
  const { user, isLoggedIn } = useAuth();

  const [submission, setSubmission] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Resubmit state
  const [projectUrl, setProjectUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [resubmitMsg, setResubmitMsg] = useState('');

  const loadSubmission = async () => {
    if (!params?.id) return;
    setIsLoading(true);
    try {
      const data = await api.getSubmission(params.id);
      setSubmission(data);
    } catch (err: any) {
      setError(err.message || 'সাবমিশন দেখতে আপনার অনুমতি নেই বা তথ্য পাওয়া যায়নি');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadSubmission();
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn, params?.id]);

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResubmitting(true);
    setResubmitMsg('');
    try {
      await api.resubmitProject(params.id, {
        projectUrl,
        demoUrl: demoUrl.trim() || undefined,
        notes,
      });
      setResubmitMsg('নতুন রিভিশন সফলভাবে জমা হয়েছে! পূর্বের সকল ফিডব্যাক সংরক্ষিত আছে।');
      setProjectUrl('');
      setDemoUrl('');
      setNotes('');
      await loadSubmission();
    } catch (err: any) {
      setError(err.message || 'রিসাবমিট ব্যর্থ হয়েছে');
    } finally {
      setIsResubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 px-4 max-w-4xl mx-auto w-full space-y-4">
        <div className="h-32 bg-slate-200/70 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="py-16 px-4 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900">প্রবেশাধিকার সীমিত বা তথ্য নেই</h1>
        <p className="text-xs sm:text-sm text-red-600">{error || 'অনুগ্রহ করে লগইন করুন'}</p>
        <Link href="/submissions" className="inline-flex items-center space-x-1 text-sm font-bold text-purple-700">
          <ArrowLeft className="w-4 h-4" />
          <span>সাবমিশন তালিকায় ফিরে যান</span>
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === submission.studentId;

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
      <div>
        <Link
          href="/submissions"
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-purple-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>আমার সাবমিশন তালিকায় ফিরুন</span>
        </Link>
      </div>

      <Card className="p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Badge variant="purple">{submission.track?.title}</Badge>
            <Badge variant="slate">সর্বশেষ ভার্সন v{submission.currentVersion}</Badge>
          </div>
          <Badge variant={submission.status === 'APPROVED' ? 'green' : 'amber'}>
            {submission.status}
          </Badge>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          প্রজেক্ট রিভিশন ইতিহাস ও মেন্টর ফিডব্যাক
        </h1>
        <p className="text-xs text-slate-500">
          শিক্ষার্থী: <strong>{submission.student?.name}</strong> • ডিপার্টমেন্ট: {submission.department?.name}
        </p>
      </Card>

      {/* Version History & Exact Version Feedback */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">সাবমিশন ভার্সন ও ফিডব্যাকসমূহ</h2>
        {submission.versions?.map((ver: any) => {
          const verFeedbacks = (submission.feedbacks || []).filter(
            (f: any) => f.versionId === ver.id,
          );
          const isHighlighted = targetVersion === String(ver.version);
          return (
            <Card
              key={ver.id}
              id={`version-${ver.version}`}
              className={`p-5 space-y-4 ${isHighlighted ? 'ring-2 ring-purple-600' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Badge variant="purple">ভার্সন v{ver.version}</Badge>
                  {isHighlighted && <Badge variant="blue">নির্বাচিত ভার্সন</Badge>}
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(ver.createdAt).toLocaleString('bn-BD')}
                </span>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <p className="text-slate-800">{ver.notes}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={ver.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 font-bold text-purple-700 hover:underline"
                  >
                    <span>সোর্স কোড লিংক</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {ver.demoUrl && (
                    <a
                      href={ver.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 font-bold text-emerald-700 hover:underline"
                    >
                      <span>লাইভ ডেমো লিংক</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Feedbacks for this exact version (retained permanently!) */}
              {verFeedbacks.length > 0 && (
                <div className="pt-2 space-y-2">
                  {verFeedbacks.map((fb: any) => (
                    <div
                      key={fb.id}
                      className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1.5 text-xs sm:text-sm"
                    >
                      <div className="flex items-center justify-between font-bold text-purple-950 text-xs">
                        <span className="flex items-center space-x-1.5">
                          <CheckCircle2 className="w-4 h-4 text-purple-700" />
                          <span>মেন্টর ফিডব্যাক ({fb.reviewer?.name})</span>
                        </span>
                        <Badge variant={fb.decision === 'APPROVED' ? 'green' : 'amber'}>
                          {fb.decision}
                        </Badge>
                      </div>
                      <p className="text-slate-700">{fb.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Resubmit Form (Owner Only) */}
      {isOwner && (
        <Card className="border-2 border-purple-200">
          <CardHeader className="bg-purple-50/60 p-5">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-purple-700" />
              <span>পরিমার্জিত নতুন ভার্সন রিসাবমিট করুন (v{submission.currentVersion + 1})</span>
            </h2>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={handleResubmit} className="space-y-4">
              {resubmitMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                  {resubmitMsg}
                </div>
              )}
              <Input
                label="আপডেটেড GitHub / প্রজেক্ট URL"
                type="url"
                placeholder="https://github.com/username/project"
                value={projectUrl}
                onChange={(e) => setProjectUrl(e.target.value)}
                required
              />
              <Input
                label="লাইভ ডেমো URL (ঐচ্ছিক)"
                type="url"
                placeholder="https://..."
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
              <Textarea
                label="কী কী পরিবর্তন করেছেন?"
                placeholder="মেন্টরের ফিডব্যাক অনুযায়ী কী কী সমাধান করেছেন তা লিখুন..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                required
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" isLoading={isResubmitting}>
                  নতুন ভার্সন জমা দিন
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
