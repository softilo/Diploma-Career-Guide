'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { useAuth } from '@/lib/auth-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageSquare,
  Send,
} from 'lucide-react';

export default function CommunityPage() {
  const { isLoggedIn } = useAuth();
  const [questions, setQuestions] = useState<any[]>([]);
  const [tracks, setTracks] = useState<any[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // New question form
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [formTrackId, setFormTrackId] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [reportingQId, setReportingQId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const depts = await api.getDepartments();
      const allTracks = depts.flatMap((d) => d.tracks);
      setTracks(allTracks);
      if (allTracks.length > 0 && !formTrackId) {
        setFormTrackId(allTracks[0].id);
      }

      const trackGuides = await Promise.all(
        allTracks.map((t) => api.getTrackGuide('computer', t.slug).catch(() => null)),
      );

      const allQs: any[] = [];
      trackGuides.forEach((tg) => {
        if (tg && tg.questions) {
          tg.questions.forEach((q) => {
            allQs.push({ ...q, trackTitle: tg.title, trackSlug: tg.slug });
          });
        }
      });

      allQs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setQuestions(allQs);
    } catch (err) {
      console.error('Failed to load community questions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return;

    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await api.createQuestion({
        trackId: formTrackId,
        title,
        body,
        projectUrl: projectUrl.trim() || undefined,
      });

      setSuccessMsg('আপনার প্রশ্নটি সফলভাবে জমা হয়েছে! ডিপার্টমেন্ট মেন্টর শীঘ্রই উত্তর দেবেন।');
      setTitle('');
      setBody('');
      setProjectUrl('');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'প্রশ্ন পোস্ট করতে সমস্যা হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportQuestion = async (qId: string) => {
    if (!reportReason.trim()) return;
    try {
      await api.reportQuestion(qId, reportReason.trim());
      setSuccessMsg('রিপোর্টটি মডারেটরদের কাছে পাঠানো হয়েছে।');
      setReportingQId(null);
      setReportReason('');
    } catch (err: any) {
      setErrorMsg(err.message || 'রিপোর্ট পাঠাতে সমস্যা হয়েছে');
    }
  };

  const filteredQuestions =
    selectedTrack === 'all'
      ? questions
      : questions.filter((q) => q.trackSlug === selectedTrack);

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Community Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="purple">ডিপ্লোমা লার্নিং কমিউনিটি</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          প্রশ্ন ও উত্তর (Community Q&A)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          প্র্যাকটিক্যাল প্রজেক্ট বা রোডম্যাপ নিয়ে যেকোনো প্রশ্ন করুন। ডিপার্টমেন্টের অভিজ্ঞ মেন্টররা
          আপনাকে সরাসরি দিকনির্দেশনা দেবেন।
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-4">
        <button
          onClick={() => setSelectedTrack('all')}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
            selectedTrack === 'all'
              ? 'bg-purple-700 text-white shadow-2xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          সকল প্রশ্ন ({questions.length})
        </button>
        {tracks.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTrack(t.slug)}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              selectedTrack === t.slug
                ? 'bg-purple-700 text-white shadow-2xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t.title.split('(')[0].trim()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Questions List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-purple-700" />
            <span>সাম্প্রতিক প্রশ্নোত্তর থ্রেড ({filteredQuestions.length})</span>
          </h2>

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-32 bg-slate-200/70 rounded-2xl animate-pulse" />
              <div className="h-32 bg-slate-200/70 rounded-2xl animate-pulse" />
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">
              এই ক্যাটাগরিতে এখনো কোনো প্রশ্ন পাওয়া যায়নি।
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3.5 shadow-2xs hover:border-purple-200 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/departments/computer/tracks/${q.trackSlug}`}>
                        <Badge variant="purple" className="hover:bg-purple-100">
                          {q.trackTitle?.split('(')[0].trim() || 'কম্পিউটার'}
                        </Badge>
                      </Link>
                      <Badge variant={q.status === 'ANSWERED' ? 'green' : 'amber'}>
                        {q.status === 'ANSWERED' ? 'মেন্টর উত্তর দিয়েছেন' : 'অপেক্ষমাণ'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{q.title}</h3>
                    {q.duplicateOf && (
                      <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-semibold">
                        ডুপ্লিকেট লিংক: মূল প্রশ্ন —{' '}
                        <Link
                          href={`/departments/computer/tracks/${q.duplicateOf.track?.slug || q.trackSlug}#question-${q.duplicateOf.id}`}
                          className="underline font-extrabold"
                        >
                          {q.duplicateOf.title}
                        </Link>
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{q.body}</p>
                    {q.projectUrl && (
                      <a
                        href={q.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:text-purple-900 pt-1"
                      >
                        <span>প্রজেক্ট সোর্স কোড দেখুন</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="sm:text-right text-xs text-slate-500 shrink-0 space-y-1">
                    <div>প্রশ্নকারী:</div>
                    <div className="font-bold text-slate-800">{q.student?.name}</div>
                    {isLoggedIn && (
                      <button
                        type="button"
                        onClick={() => setReportingQId(reportingQId === q.id ? null : q.id)}
                        className="cursor-pointer text-[11px] font-semibold text-slate-400 hover:text-red-600"
                      >
                        রিপোর্ট করুন
                      </button>
                    )}
                  </div>
                </div>

                {reportingQId === q.id && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                    <Input
                      placeholder="রিপোর্টের কারণ লিখুন..."
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => setReportingQId(null)}>বাতিল</Button>
                      <Button size="sm" variant="danger" onClick={() => handleReportQuestion(q.id)}>রিপোর্ট পাঠান</Button>
                    </div>
                  </div>
                )}

                {/* Answers List */}
                {q.answers && q.answers.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                    {q.answers.map((ans: any) => (
                      <div
                        key={ans.id}
                        className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 text-xs sm:text-sm text-slate-800 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-purple-950 text-xs">
                          <span className="flex items-center space-x-1.5">
                            <CheckCircle2 className="w-4 h-4 text-purple-700 shrink-0" />
                            <span>মেন্টর উত্তর:</span>
                            {ans.author?.id ? (
                              <Link
                                href={`/mentors/${ans.author.id}`}
                                className="text-purple-800 hover:text-purple-950 underline underline-offset-2"
                              >
                                {ans.author.name}
                              </Link>
                            ) : (
                              <span>{ans.author?.name}</span>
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
            ))
          )}
        </div>

        {/* Ask Question Sidebar Form */}
        <div>
          <Card className="sticky top-20 border-slate-200 bg-white">
            <CardHeader className="p-5 bg-slate-50/60">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-purple-700" />
                <span>নতুন প্রশ্ন করুন</span>
              </h3>
            </CardHeader>

            <CardContent className="p-5">
              {isLoggedIn ? (
                <form onSubmit={handlePostQuestion} className="space-y-4">
                  {successMsg && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold">
                      {successMsg}
                    </div>
                  )}
                  {errorMsg && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="community-track-select"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      ট্র্যাক নির্বাচন করুন
                    </label>
                    <select
                      id="community-track-select"
                      value={formTrackId}
                      onChange={(e) => setFormTrackId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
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
                    label="প্রশ্নের শিরোনাম"
                    placeholder="আপনার প্রশ্নের মূল বিষয়..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <Textarea
                    label="বিস্তারিত বিবরণ"
                    placeholder="কোথায় আটকে গেছেন তা বুঝিয়ে বলুন..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={4}
                    required
                  />

                  <Input
                    label="GitHub বা প্রজেক্ট লিংক (ঐচ্ছিক)"
                    placeholder="https://github.com/..."
                    value={projectUrl}
                    onChange={(e) => setProjectUrl(e.target.value)}
                  />

                  <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                    <Send className="w-4 h-4 mr-1.5" />
                    <span>প্রশ্ন জমা দিন</span>
                  </Button>
                </form>
              ) : (
                <div className="text-center space-y-3 py-4">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    প্রশ্ন করতে এবং ডিপার্টমেন্ট মেন্টরের উত্তর পেতে অ্যাকাউন্টে লগইন করুন।
                  </p>
                  <Link href="/login" className="block">
                    <Button variant="primary" size="sm" className="w-full">
                      লগইন করুন
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
