'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrackWithGuide } from '@/lib/api/types';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  HelpCircle,
  Laptop,
  MessageSquare,
  PlusCircle,
  Send,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';

interface Props {
  track: TrackWithGuide;
  deptSlug: string;
}

const LOCAL_STORAGE_KEY = 'dcg_device_plan';

export function TrackGuideClient({ track, deptSlug }: Props) {
  const { user, isLoggedIn } = useAuth();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [isSavedInPlan, setIsSavedInPlan] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  // Q&A state
  const [questions, setQuestions] = useState(track.questions || []);
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionBody, setQuestionBody] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [isSubmittingQ, setIsSubmittingQ] = useState(false);
  const [qSuccessMessage, setQSuccessMessage] = useState('');
  const [qError, setQError] = useState('');

  // Initial load of completed steps from DB or localStorage
  useEffect(() => {
    if (isLoggedIn) {
      api
        .getPlan()
        .then((plans) => {
          const thisPlan = plans.find((p) => p.trackId === track.id);
          if (thisPlan) {
            setCompletedSteps(thisPlan.completedStepIds);
            setIsSavedInPlan(true);
          }
        })
        .catch(() => {});
    } else {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const thisPlan = parsed[track.id];
          if (thisPlan) {
            setCompletedSteps(thisPlan.completedStepIds || []);
            setIsSavedInPlan(true);
          }
        }
      } catch {}
    }
  }, [isLoggedIn, track.id]);

  // Toggle step completion
  const handleToggleStep = async (stepId: string) => {
    const nextSteps = completedSteps.includes(stepId)
      ? completedSteps.filter((id) => id !== stepId)
      : [...completedSteps, stepId];

    setCompletedSteps(nextSteps);
    setIsSavedInPlan(true);

    if (isLoggedIn) {
      try {
        await api.updatePlan(track.id, nextSteps);
      } catch (e) {
        console.error('Failed to sync step with database:', e);
      }
    } else {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY) || '{}';
        const parsed = JSON.parse(raw);
        parsed[track.id] = {
          trackId: track.id,
          completedStepIds: nextSteps,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(parsed));
      } catch {}
    }
  };

  // Add/save track to plan
  const handleSaveToPlan = async () => {
    setIsSavingPlan(true);
    try {
      if (isLoggedIn) {
        await api.updatePlan(track.id, completedSteps);
      } else {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY) || '{}';
        const parsed = JSON.parse(raw);
        parsed[track.id] = {
          trackId: track.id,
          completedStepIds: completedSteps,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(parsed));
      }
      setIsSavedInPlan(true);
    } finally {
      setIsSavingPlan(false);
    }
  };

  // Submit question
  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) return;

    setIsSubmittingQ(true);
    setQError('');
    setQSuccessMessage('');

    try {
      const res = await api.createQuestion({
        trackId: track.id,
        title: questionTitle,
        body: questionBody,
        projectUrl: projectUrl.trim() || undefined,
      });

      setQSuccessMessage('আপনার প্রশ্নটি সফলভাবে জমা হয়েছে! ডিপার্টমেন্ট মেন্টর শীঘ্রই উত্তর দেবেন।');
      setQuestionTitle('');
      setQuestionBody('');
      setProjectUrl('');

      // Refresh question list
      const updated = await api.getTrackGuide(deptSlug, track.slug);
      setQuestions(updated.questions);
    } catch (err: any) {
      setQError(err.message || 'প্রশ্ন পোস্ট করতে সমস্যা হয়েছে');
    } finally {
      setIsSubmittingQ(false);
    }
  };

  const totalSteps = track.steps.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
      {/* Breadcrumb & Track Header */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-slate-800">হোম</Link>
          <span>/</span>
          <Link href={`/departments/${deptSlug}`} className="hover:text-slate-800">
            {track.department.name}
          </Link>
          <span>/</span>
          <span className="text-purple-700">{track.title}</span>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="purple">{track.department.code}</Badge>
                {track.salaryRange && (
                  <Badge variant="green">{track.salaryRange}</Badge>
                )}
                {!isLoggedIn && (
                  <Badge variant="amber">এই ডিভাইসে সংরক্ষিত (Guest Mode)</Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {track.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
                {track.summary}
              </p>
            </div>

            <div className="shrink-0">
              <Button
                variant={isSavedInPlan ? 'secondary' : 'primary'}
                onClick={handleSaveToPlan}
                isLoading={isSavingPlan}
                className="w-full sm:w-auto"
              >
                {isSavedInPlan ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-1.5 text-purple-700" />
                    <span>আমার প্ল্যানে সংরক্ষিত ({progressPercent}%)</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4 mr-1.5" />
                    <span>আমার প্ল্যানে যুক্ত করুন</span>
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-start space-x-3 p-3 rounded-lg bg-slate-50">
              <Briefcase className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-500">দৈনন্দিন মূল কাজ</div>
                <div className="text-xs text-slate-800 mt-0.5 font-medium">{track.dailyWork}</div>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-lg bg-slate-50">
              <Users className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-500">এন্ট্রি লেভেল পদবী</div>
                <div className="text-xs text-slate-800 mt-0.5 font-medium">{track.entryRole}</div>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-lg bg-slate-50">
              <Wrench className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-slate-500">প্রয়োজনীয় টুলস</div>
                <div className="text-xs text-slate-800 mt-0.5 font-medium">{track.requiredTools}</div>
              </div>
            </div>
          </div>

          {/* Reviewer / Authorship Banner */}
          {track.guide && (
            <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-4 h-4 text-purple-700 shrink-0" />
                <span>
                  লেখক: <strong>{track.guide.author?.name || 'ডিপার্টমেন্ট মেন্টর'}</strong>
                  {track.guide.reviewer && (
                    <> • পর্যালোচক: <strong>{track.guide.reviewer.name}</strong></>
                  )}
                </span>
              </div>
              <div className="text-slate-500">
                সর্বশেষ হালনাগাদ:{' '}
                {track.guide.publishedAt
                  ? new Date(track.guide.publishedAt).toLocaleDateString('bn-BD', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : 'সম্প্রতি'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Beginner Practical Task Section */}
      {track.guide && (
        <Card className="border-2 border-purple-300 shadow-md bg-gradient-to-br from-white to-purple-50/30">
          <CardHeader className="bg-purple-700 text-white p-5 sm:p-6">
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-purple-200">
              <Sparkles className="w-4 h-4" />
              <span>প্রথম প্র্যাকটিক্যাল হ্যান্ডস-অন টাস্ক</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
              {track.guide.taskTitle}
            </h2>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">কাজের বিস্তারিত বিবরণ:</h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {track.guide.taskDescription}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-purple-200 space-y-3 shadow-inner">
              <h3 className="text-sm font-bold text-purple-900 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-purple-700" />
                <span>টাস্ক যাচাই করার মানদণ্ড (Verification Checklist):</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed pl-6">
                {track.guide.taskVerificationCriteria}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                টাস্ক শেষের পোর্টফোলিও ফলাফল:
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                {track.guide.portfolioOutcome}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ordered Learning Roadmap with Steps */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              ধাপভিত্তিক লার্নিং রোডম্যাপ
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              প্রতিটি ধাপ শেষ করে চেকবক্সে টিক দিন এবং ফ্রি রিসোর্স থেকে শিখুন।
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold text-purple-700">
              অগ্রগতি: {completedSteps.length} / {totalSteps} ধাপ সম্পন্ন ({progressPercent}%)
            </span>
            <div className="w-32 bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
              <div
                className="bg-purple-600 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {track.steps.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id);
            return (
              <div
                key={step.id}
                className={`p-5 rounded-xl border transition-all ${
                  isCompleted
                    ? 'bg-purple-50/50 border-purple-200 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3.5">
                    <button
                      onClick={() => handleToggleStep(step.id)}
                      className={`mt-1 w-6 h-6 rounded-md border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                        isCompleted
                          ? 'bg-purple-700 border-purple-700 text-white'
                          : 'border-slate-300 hover:border-purple-600 bg-white'
                      }`}
                      aria-label="Toggle step completion"
                    >
                      {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-purple-700">ধাপ {idx + 1}</span>
                        <h3
                          className={`text-base font-bold ${
                            isCompleted ? 'text-purple-900 line-through opacity-80' : 'text-slate-900'
                          }`}
                        >
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center space-x-1 text-slate-400 text-xs font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>~{step.estimatedHours} ঘণ্টা</span>
                  </div>
                </div>

                {/* Free Resource Link */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-slate-500 font-medium">
                    সেরা ফ্রি লার্নিং রিসোর্স:
                  </div>
                  <a
                    href={step.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 px-2.5 py-1 rounded-md transition-colors"
                  >
                    <span>{step.resourceTitle}</span>
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Community Q&A Thread Section */}
      <div className="space-y-6 pt-6 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center space-x-2">
              <MessageSquare className="w-6 h-6 text-purple-700" />
              <span>এই ট্র্যাকের প্রশ্ন ও উত্তর ({questions.length})</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              শেখার সময় কোনো সমস্যা হলে প্রশ্ন করুন, ডিপার্টমেন্ট মেন্টর উত্তর দেবেন।
            </p>
          </div>
        </div>

        {/* Ask Question Form */}
        <Card className="border-slate-200 bg-white">
          <CardHeader className="p-4 sm:p-5">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-purple-700" />
              <span>নতুন একটি প্রশ্ন করুন</span>
            </h3>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {isLoggedIn ? (
              <form onSubmit={handleSubmitQuestion} className="space-y-4">
                {qSuccessMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
                    {qSuccessMessage}
                  </div>
                )}
                {qError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-lg text-xs font-medium">
                    {qError}
                  </div>
                )}

                <Input
                  label="প্রশ্নের শিরোনাম"
                  placeholder="যেমন: ফ্লেক্সবক্সে আইটেম সেন্টারে আনতে পারছি না..."
                  value={questionTitle}
                  onChange={(e) => setQuestionTitle(e.target.value)}
                  required
                />

                <Textarea
                  label="বিস্তারিত বর্ণনা"
                  placeholder="আপনি কী করতে চাইছেন এবং কোথায় আটকে গেছেন তা বিস্তারিত লিখুন..."
                  value={questionBody}
                  onChange={(e) => setQuestionBody(e.target.value)}
                  required
                  rows={3}
                />

                <Input
                  label="প্রজেক্ট বা রিপোজিটরি লিংক (ঐচ্ছিক)"
                  placeholder="https://github.com/your-username/my-project"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                />

                <div className="flex justify-end pt-2">
                  <Button type="submit" isLoading={isSubmittingQ}>
                    <Send className="w-4 h-4 mr-1.5" />
                    <span>প্রশ্ন জমা দিন</span>
                  </Button>
                </div>
              </form>
            ) : (
              <div className="p-6 text-center space-y-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <p className="text-sm text-slate-700">
                  প্রশ্ন পোস্ট করতে এবং মেন্টরের উত্তর পেতে লগইন করুন।
                </p>
                <div className="flex items-center justify-center space-x-3">
                  <Link href="/login">
                    <Button variant="primary" size="sm">লগইন করুন</Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="outline" size="sm">অ্যাকাউন্ট খুলুন</Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Existing Questions List */}
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200 text-sm">
              এই ট্র্যাকে এখনো কোনো প্রশ্ন করা হয়নি। আপনিই প্রথম প্রশ্নটি করুন!
            </div>
          ) : (
            questions.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Badge variant={q.status === 'ANSWERED' ? 'green' : 'amber'}>
                        {q.status === 'ANSWERED' ? 'উত্তর দেওয়া হয়েছে' : 'উত্তর অপেক্ষমাণ'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{q.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{q.body}</p>
                    {q.projectUrl && (
                      <a
                        href={q.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
                      >
                        <span>প্রজেক্ট লিংক দেখুন</span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}
                  </div>
                  <div className="text-right text-xs text-slate-500 shrink-0">
                    <div>প্রশ্নকারী:</div>
                    <div className="font-semibold text-slate-800">{q.student?.name}</div>
                  </div>
                </div>

                {/* Answers List */}
                {q.answers && q.answers.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                    {q.answers.map((ans) => (
                      <div
                        key={ans.id}
                        className="p-3.5 rounded-lg bg-purple-50/70 border border-purple-100 text-xs sm:text-sm text-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-semibold text-purple-900 text-xs">
                          <span className="flex items-center space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-700" />
                            <span>উত্তরদাতা: {ans.author.name}</span>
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
      </div>
    </div>
  );
}
