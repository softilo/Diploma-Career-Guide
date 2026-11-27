'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { ArrowRight, FolderGit2, Send } from 'lucide-react';

export default function SubmissionsPage() {
  const { isLoggedIn } = useAuth();
  const [tracks, setTracks] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [trackId, setTrackId] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    const depts = await api.getDepartments().catch(() => []);
    const allTracks = depts.flatMap((d: any) => d.tracks || []);
    setTracks(allTracks);
    if (allTracks.length > 0 && !trackId) {
      setTrackId(allTracks[0].id);
    }
    if (isLoggedIn) {
      const subs = await api.getMySubmissions().catch(() => []);
      setSubmissions(subs);
    }
  };

  useEffect(() => {
    loadData();
  }, [isLoggedIn]);

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.createSubmission({
        trackId,
        projectUrl,
        demoUrl: demoUrl.trim() || undefined,
        notes,
      });
      setSuccessMsg('আপনার প্রজেক্ট সফলভাবে জমা হয়েছে! মেন্টর রিভিউ করলে আপনি নোটিফিকেশন পাবেন।');
      setProjectUrl('');
      setDemoUrl('');
      setNotes('');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'প্রজেক্ট জমা দিতে সমস্যা হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="py-16 px-4 text-center space-y-4 max-w-md mx-auto">
        <FolderGit2 className="w-12 h-12 text-purple-700 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">প্রজেক্ট সাবমিশন ও মেন্টর রিভিউ</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          আপনার প্র্যাকটিক্যাল প্রজেক্ট জমা দিয়ে মেন্টরের রিভিউ ও ফিডব্যাক পেতে অনুগ্রহ করে লগইন করুন। আপনার সাবমিশন সম্পূর্ণ প্রাইভেট থাকবে।
        </p>
        <Link href="/login" className="inline-block">
          <Button variant="primary">লগইন করুন</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-10">
      <div className="border-b border-slate-200 pb-5 space-y-2">
        <Badge variant="purple">প্র্যাকটিক্যাল প্রজেক্ট রিভিউ</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          প্রজেক্ট সাবমিশন ও ফিডব্যাক ইনবক্স
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          ট্র্যাকের প্রথম প্র্যাকটিক্যাল টাস্ক শেষ করে প্রজেক্ট লিংক জমা দিন। প্রতিটি ভার্সনের জন্য
          মেন্টরের ফিডব্যাক সংরক্ষিত থাকবে। (শুধুমাত্র আপনি ও ডিপার্টমেন্ট রিভিউয়ার দেখতে পারবেন)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Submit New Project Form */}
        <div className="lg:col-span-5">
          <Card className="border-slate-200">
            <CardHeader className="bg-slate-50/70 p-5">
              <h2 className="text-base font-extrabold text-slate-900">নতুন প্রজেক্ট জমা দিন</h2>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleCreateSubmission} className="space-y-4">
                {successMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                    {successMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-800">ট্র্যাক</label>
                  <select
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                    required
                  >
                    {tracks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="GitHub / সোর্স কোড URL"
                  type="url"
                  placeholder="https://github.com/username/project"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                  required
                />

                <Input
                  label="লাইভ ডেমো URL (ঐচ্ছিক)"
                  type="url"
                  placeholder="https://my-project.vercel.app"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                />

                <Textarea
                  label="নোট ও কাজের বিবরণ"
                  placeholder="কী কী ফিচার তৈরি করেছেন এবং কোথায় রিভিউ চান তা লিখুন..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  required
                />

                <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                  <Send className="w-4 h-4 mr-1.5" />
                  <span>সাবমিট করুন (v1)</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* My Submissions & Feedback History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            আমার প্রজেক্ট সাবমিশনসমূহ ({submissions.length})
          </h2>

          {submissions.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              আপনি এখনো কোনো প্রজেক্ট জমা দেননি। বাম পাশের ফর্ম থেকে প্রথম প্রজেক্ট জমা দিন!
            </Card>
          ) : (
            submissions.map((sub) => (
              <Card key={sub.id} className="p-5 space-y-3 hover:border-purple-200 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="purple">{sub.track?.title}</Badge>
                    <Badge variant="slate">ভার্সন v{sub.currentVersion}</Badge>
                  </div>
                  <Badge
                    variant={
                      sub.status === 'APPROVED'
                        ? 'green'
                        : sub.status === 'FEEDBACK_GIVEN'
                          ? 'amber'
                          : 'blue'
                    }
                  >
                    {sub.status}
                  </Badge>
                </div>

                <div className="text-xs text-slate-600">
                  মোট ফিডব্যাক: <strong>{sub.feedbacks?.length || 0}টি</strong> • সর্বশেষ আপডেট:{' '}
                  {new Date(sub.updatedAt).toLocaleDateString('bn-BD')}
                </div>

                <div className="flex justify-end pt-1">
                  <Link href={`/submissions/${sub.id}`}>
                    <Button size="sm" variant="primary">
                      <span>ভার্সন ইতিহাস ও রিসাবমিট</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
