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
  Archive,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitCompare,
  HelpCircle,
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
const LOCAL_TASK_CHECK_KEY = 'dcg_task_checks';

// Sourced, explicitly dated & archived entry-level job examples per track (Required by AGENTS.md)
const ARCHIVED_JOB_EXAMPLES: Record<
  string,
  {
    roleTitle: string;
    companyType: string;
    source: string;
    postedDate: string;
    statusLabel: string;
    requirements: string[];
    diplomaNote: string;
  }
> = {
  'web-development': {
    roleTitle: 'Junior Frontend / React Developer (Entry Level)',
    companyType: 'সফটওয়্যার ও আইটি সার্ভিস প্রতিষ্ঠান (ঢাকা)',
    source: 'Bdjobs / Tech Career Archive (সংগৃহীত রেফারেন্স)',
    postedDate: 'প্রকাশিত: অক্টোবর ২০২৫ • মেয়াদোত্তীর্ণ উদাহরণ (লাইভ ভ্যাকেন্সি নয়)',
    statusLabel: 'আর্কাইভকৃত বিজ্ঞপ্তি (উদাহরণ)',
    requirements: [
      'HTML5, CSS3, Tailwind CSS এবং Responsive Web Design-এ স্পষ্ট ধারণা',
      'JavaScript (ES6+), DOM Manipulation ও REST API ইন্টিগ্রেশন',
      'React.js বা Next.js দিয়ে অন্তত ১-২টি লাইভ হোস্টেড পোর্টফোলিও প্রজেক্ট ও GitHub লিংক',
    ],
    diplomaNote:
      'ডিপ্লোমা ইন কম্পিউটার টেকনোলজি (৮ম পর্বের ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্ট বা সদ্য উত্তীর্ণ) প্রার্থীদের গিটহাব প্রজেক্ট থাকা সাপেক্ষে অগ্রাধিকার।',
  },
  'app-development': {
    roleTitle: 'Trainee / Junior Flutter App Developer',
    companyType: 'মোবাইল অ্যাপ ও ই-কমার্স স্টার্টআপ (ঢাকা)',
    source: 'LinkedIn Bangladesh Tech Archive (সংগৃহীত রেফারেন্স)',
    postedDate: 'প্রকাশিত: সেপ্টেম্বর ২০২৫ • মেয়াদোত্তীর্ণ উদাহরণ (লাইভ ভ্যাকেন্সি নয়)',
    statusLabel: 'আর্কাইভকৃত বিজ্ঞপ্তি (উদাহরণ)',
    requirements: [
      'Dart প্রোগ্রামিং ও OOP কনসেপ্টে ভালো দখল',
      'Flutter উইজেট, স্টেট ম্যানেজমেন্ট (Provider/Riverpod) এবং REST API কলিং',
      'গিটহাবে অন্তত ১টি পূর্ণাঙ্গ অ্যাপের সোর্স কোড ও ওয়ার্কিং APK ডেমো',
    ],
    diplomaNote:
      'পলিটেকনিক গ্র্যাজুয়েটদের জন্য লিখিত পরীক্ষার চেয়ে নিজের তৈরি প্র্যাকটিক্যাল অ্যাপ ডেমো বেশি গুরুত্ব পায়।',
  },
  networking: {
    roleTitle: 'Assistant Network Support Engineer / NOC Trainee',
    companyType: 'ন্যাশনওয়াইড আইএসপি ও এন্টারপ্রাইজ নেটওয়ার্ক সার্ভিস',
    source: 'Bdjobs IT & Telecom Archive (সংগৃহীত রেফারেন্স)',
    postedDate: 'প্রকাশিত: নভেম্বর ২০২৫ • মেয়াদোত্তীর্ণ উদাহরণ (লাইভ ভ্যাকেন্সি নয়)',
    statusLabel: 'আর্কাইভকৃত বিজ্ঞপ্তি (উদাহরণ)',
    requirements: [
      'OSI Model, TCP/IP, IPv4 Subnetting ও VLSM ক্যালকুলেশন',
      'MikroTik / Cisco Router ও Switch-এ VLAN, DHCP, NAT কনফিগারেশন',
      'লিনাক্স কমান্ড লাইন ও নেটওয়ার্ক কানেক্টিভিটি ট্রাবলশুটিং দক্ষতা',
    ],
    diplomaNote:
      'ডিপ্লোমা ইন কম্পিউটার / টেলিকমিউনিকেশন ইঞ্জিনিয়ারদের সরাসরি এন্ট্রি-লেভেল NOC ও সাপোর্ট ইঞ্জিনিয়ার পদে নিয়োগের আদর্শ উদাহরণ।',
  },
};

export function TrackGuideClient({ track, deptSlug }: Props) {
  const { isLoggedIn } = useAuth();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [isSavedInPlan, setIsSavedInPlan] = useState(false);
  const [isSavingPlan, setIsSavingPlan] = useState(false);

  // Interactive First Task Verification Checkboxes
  const [checkedCriteria, setCheckedCriteria] = useState<number[]>([]);

  // Q&A state
  const [questions, setQuestions] = useState(track.questions || []);
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionBody, setQuestionBody] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [isSubmittingQ, setIsSubmittingQ] = useState(false);
  const [qSuccessMessage, setQSuccessMessage] = useState('');
  const [qError, setQError] = useState('');

  // Load saved step progress & task checklist
  useEffect(() => {
    try {
      const rawChecks = localStorage.getItem(`${LOCAL_TASK_CHECK_KEY}_${track.id}`);
      if (rawChecks) {
        setCheckedCriteria(JSON.parse(rawChecks));
      }
    } catch {}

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

  // Toggle individual roadmap step completion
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

  // Toggle task verification criterion checkbox
  const handleToggleCriterion = (idx: number) => {
    const next = checkedCriteria.includes(idx)
      ? checkedCriteria.filter((i) => i !== idx)
      : [...checkedCriteria, idx];
    setCheckedCriteria(next);
    try {
      localStorage.setItem(`${LOCAL_TASK_CHECK_KEY}_${track.id}`, JSON.stringify(next));
    } catch {}
  };

  // Save track to plan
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
      await api.createQuestion({
        trackId: track.id,
        title: questionTitle,
        body: questionBody,
        projectUrl: projectUrl.trim() || undefined,
      });

      setQSuccessMessage(
        'আপনার প্রশ্নটি সফলভাবে জমা হয়েছে! ডিপার্টমেন্ট মেন্টর শীঘ্রই উত্তর দেবেন। আপনার ড্যাশবোর্ডেও (আমার প্ল্যান) এটি দেখতে পাবেন।',
      );
      setQuestionTitle('');
      setQuestionBody('');
      setProjectUrl('');

      const updated = await api.getTrackGuide(deptSlug, track.slug);
      setQuestions(updated.questions);
    } catch (err: any) {
      setQError(err.message || 'প্রশ্ন পোস্ট করতে সমস্যা হয়েছে');
    } finally {
      setIsSubmittingQ(false);
    }
  };

  const totalSteps = track.steps.length;
  const progressPercent =
    totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;

  const criteriaLines = (track.guide?.taskVerificationCriteria || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const isFirstTaskCompleted =
    criteriaLines.length > 0 && checkedCriteria.length >= criteriaLines.length;

  const toolsList = (track.requiredTools || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const archivedJob = ARCHIVED_JOB_EXAMPLES[track.slug];

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
      {/* Breadcrumb & Track Header */}
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
          <Link href="/" className="hover:text-purple-700">
            হোম
          </Link>
          <span>/</span>
          <Link href={`/departments/${deptSlug}`} className="hover:text-purple-700">
            {track.department.name}
          </Link>
          <span>/</span>
          <span className="text-purple-700">{track.title}</span>
        </nav>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="purple">{track.department.code}</Badge>
                {track.salaryRange && <Badge variant="green">{track.salaryRange}</Badge>}
                {isLoggedIn ? (
                  <Badge variant="blue">ক্লাউড সিঙ্ক সক্রিয়</Badge>
                ) : (
                  <Badge variant="amber">এই ডিভাইসে সংরক্ষিত (Device-only)</Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
                {track.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
                {track.summary}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <Button
                variant={isSavedInPlan ? 'secondary' : 'primary'}
                onClick={handleSaveToPlan}
                isLoading={isSavingPlan}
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

              <Link
                href={`/compare?track1=${track.slug}`}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold inline-flex items-center justify-center space-x-1.5 transition-colors"
              >
                <GitCompare className="w-4 h-4 text-purple-700" />
                <span>অন্য ট্র্যাকের সাথে তুলনা</span>
              </Link>
            </div>
          </div>

          {/* 3 Summary Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-500">
                <Briefcase className="w-4 h-4 text-purple-700 shrink-0" />
                <span>দৈনন্দিন মূল কাজ</span>
              </div>
              <div className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                {track.dailyWork}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-500">
                <Users className="w-4 h-4 text-purple-700 shrink-0" />
                <span>এন্ট্রি লেভেল পদবী</span>
              </div>
              <div className="text-xs sm:text-sm text-purple-950 font-extrabold">
                {track.entryRole}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-500">
                <Wrench className="w-4 h-4 text-purple-700 shrink-0" />
                <span>প্রয়োজনীয় টুলস</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {toolsList.map((tool) => (
                  <span
                    key={tool}
                    className="px-2 py-0.5 rounded bg-white text-slate-800 border border-slate-200 text-[11px] font-semibold"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Editorial Authorship, Reviewer & Last-Reviewed Metadata with Mentor Profile Links */}
          {track.guide && (
            <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center space-x-1.5">
                  <UserCheck className="w-4 h-4 text-purple-700 shrink-0" />
                  <span>গাইড লেখক:</span>
                  {track.guide.author ? (
                    <Link
                      href={`/mentors/${track.guide.author.id}`}
                      className="font-extrabold text-purple-800 hover:text-purple-950 underline underline-offset-2"
                    >
                      {track.guide.author.name}
                    </Link>
                  ) : (
                    <strong>ডিপার্টমেন্ট মেন্টর</strong>
                  )}
                </span>

                {track.guide.reviewer && (
                  <span className="inline-flex items-center space-x-1.5">
                    <span>• পর্যালোচক:</span>
                    <Link
                      href={`/mentors/${track.guide.reviewer.id}`}
                      className="font-extrabold text-purple-800 hover:text-purple-950 underline underline-offset-2"
                    >
                      {track.guide.reviewer.name}
                    </Link>
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2 text-slate-600 font-medium">
                <span>
                  সর্বশেষ পর্যালোচনা:{' '}
                  {track.guide.publishedAt
                    ? new Date(track.guide.publishedAt).toLocaleDateString('bn-BD', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'সম্প্রতি'}
                </span>
                <Badge variant="purple" className="text-[10px]">
                  v{track.guide.version}
                </Badge>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ordered Learning Roadmap with Stable Steps */}
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              ১. ধাপভিত্তিক লার্নিং রোডম্যাপ ({totalSteps}টি ধাপ)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              প্রতিটি ধাপের ফ্রি রিসোর্স থেকে শিখুন এবং শেষ হলে বাম পাশের চেকবক্সে টিক দিন।
            </p>
          </div>
          <div className="sm:text-right space-y-1.5 shrink-0">
            <div className="text-xs font-extrabold text-purple-800">
              সম্পন্ন: {completedSteps.length} / {totalSteps} ধাপ ({progressPercent}%)
            </div>
            <div className="w-full sm:w-44 bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-700 h-full transition-all duration-300"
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
                className={`p-5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'bg-purple-50/40 border-purple-300 shadow-2xs'
                    : 'bg-white border-slate-200/90 hover:border-purple-200 shadow-2xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start space-x-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggleStep(step.id)}
                      className={`cursor-pointer mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                        isCompleted
                          ? 'bg-purple-700 border-purple-700 text-white'
                          : 'border-slate-300 hover:border-purple-600 bg-white'
                      }`}
                      aria-label={`${step.title} সম্পন্ন হিসেবে চিহ্নিত করুন`}
                    >
                      {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                    </button>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={isCompleted ? 'green' : 'purple'}>
                          ধাপ {idx + 1}
                        </Badge>
                        <h3
                          className={`text-base sm:text-lg font-extrabold ${
                            isCompleted ? 'text-purple-950 line-through opacity-85' : 'text-slate-900'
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

                  <div className="shrink-0 flex items-center space-x-1.5 text-slate-500 text-xs font-semibold bg-slate-100 px-2.5 py-1 rounded-lg self-start">
                    <Clock className="w-3.5 h-3.5 text-purple-700" />
                    <span>আনুমানিক {step.estimatedHours} ঘণ্টা</span>
                  </div>
                </div>

                {/* Free Resource Link */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-semibold">
                    নির্বাচিত ফ্রি লার্নিং রিসোর্স:
                  </span>
                  <a
                    href={step.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 font-bold text-purple-800 hover:text-purple-950 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-3 py-1.5 rounded-xl transition-colors self-start sm:self-auto"
                  >
                    <span>{step.resourceTitle}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* First Practical Task Section with Interactive Completion Check */}
      {track.guide && (
        <Card className="border-2 border-purple-200 bg-white shadow-xs">
          <CardHeader className="bg-purple-50/70 border-b border-purple-100 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center space-x-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-800">
                  <Sparkles className="w-4 h-4 text-purple-700" />
                  <span>২. প্রথম প্র্যাকটিক্যাল হ্যান্ডস-অন টাস্ক</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {track.guide.taskTitle}
                </h2>
              </div>
              <Badge variant={isFirstTaskCompleted ? 'green' : 'amber'} className="self-start sm:self-auto py-1 px-3">
                {isFirstTaskCompleted
                  ? '✓ প্র্যাকটিক্যাল টাস্ক যাচাই সম্পন্ন'
                  : `চেকলিস্ট: ${checkedCriteria.length}/${criteriaLines.length} সম্পন্ন`}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-6">
            <div className="space-y-1.5">
              <h3 className="text-sm font-extrabold text-slate-900">কাজের বিস্তারিত নির্দেশনা:</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {track.guide.taskDescription}
              </p>
            </div>

            {/* Interactive Completion Checklist */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-700" />
                  <span>টাস্ক যাচাইয়ের চেকলিস্ট (নিজে মিলিয়ে টিক দিন):</span>
                </h3>
              </div>
              <div className="space-y-2.5 pt-1">
                {criteriaLines.map((line, idx) => {
                  const isChecked = checkedCriteria.includes(idx);
                  return (
                    <label
                      key={idx}
                      onClick={() => handleToggleCriterion(idx)}
                      className={`cursor-pointer flex items-start space-x-3 p-3 rounded-xl border transition-colors ${
                        isChecked
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-purple-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-purple-700 focus:ring-purple-600"
                      />
                      <span className="text-xs sm:text-sm font-medium leading-relaxed">
                        {line}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Portfolio Outcome */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                টাস্ক শেষে আপনার পোর্টফোলিও আউটকাম:
              </div>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                {track.guide.portfolioOutcome}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dated Sourced Job Example (Required by AGENTS.md — clearly marked expired/archived) */}
      {archivedJob && (
        <Card className="border-slate-200 bg-white">
          <CardHeader className="p-5 sm:p-6 bg-slate-50/80 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Archive className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    ৩. বাস্তব জব সার্কুলার রেফারেন্স (সংগৃহীত আর্কাইভ)
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {archivedJob.roleTitle}
                </h2>
              </div>
              <Badge variant="amber">{archivedJob.statusLabel}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-100 pb-3">
              <span>প্রতিষ্ঠানের ধরন: <strong>{archivedJob.companyType}</strong></span>
              <span>{archivedJob.source} • <strong>{archivedJob.postedDate}</strong></span>
            </div>
            <div className="space-y-2">
              <div className="font-bold text-slate-800">বিজ্ঞপ্তিতে চাওয়া মূল দক্ষতাসমূহ:</div>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {archivedJob.requirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
              <strong>ডিপ্লোমা শিক্ষার্থীদের জন্য নোট:</strong> {archivedJob.diplomaNote} (এটি শুধুমাত্র
              ইন্ডাস্ট্রির চাহিদা বোঝার জন্য একটি মেয়াদোত্তীর্ণ বাস্তব বিজ্ঞপ্তির উদাহরণ, কোনো লাইভ চাকরির বিজ্ঞপ্তি নয়।)
            </div>
          </CardContent>
        </Card>
      )}

      {/* Community Q&A Thread Section */}
      <div id="qa-section" className="space-y-6 pt-4 border-t border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
            <MessageSquare className="w-6 h-6 text-purple-700" />
            <span>৪. এই ট্র্যাকের প্রশ্ন ও মেন্টর উত্তর ({questions.length})</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            প্রজেক্ট করতে গিয়ে বা কোনো ধাপে আটকে গেলে প্রশ্ন করুন, ডিপার্টমেন্ট মেন্টর উত্তর দেবেন।
          </p>
        </div>

        {/* Ask Question Form */}
        <Card className="border-slate-200 bg-white">
          <CardHeader className="p-4 sm:p-5 bg-slate-50/50">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
              <HelpCircle className="w-5 h-5 text-purple-700" />
              <span>নতুন প্রশ্ন পোস্ট করুন</span>
            </h3>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            {isLoggedIn ? (
              <form onSubmit={handleSubmitQuestion} className="space-y-4">
                {qSuccessMessage && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold">
                    {qSuccessMessage}
                  </div>
                )}
                {qError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold">
                    {qError}
                  </div>
                )}

                <Input
                  label="প্রশ্নের শিরোনাম"
                  placeholder="যেমন: ফ্লেক্সবক্সে কার্ডগুলো মোবাইলে এক লাইনে নিচে নিচে আনতে পারছি না..."
                  value={questionTitle}
                  onChange={(e) => setQuestionTitle(e.target.value)}
                  required
                />

                <Textarea
                  label="সমস্যার বিস্তারিত বিবরণ"
                  placeholder="আপনি কোন ধাপ বা প্রজেক্টে কাজ করছেন এবং কী এরর পাচ্ছেন তা স্পষ্টভাবে লিখুন..."
                  value={questionBody}
                  onChange={(e) => setQuestionBody(e.target.value)}
                  required
                  rows={3}
                />

                <Input
                  label="প্রজেক্ট বা গিটহাব রিপোজিটরি লিংক (ঐচ্ছিক)"
                  placeholder="https://github.com/your-username/project-repo"
                  value={projectUrl}
                  onChange={(e) => setProjectUrl(e.target.value)}
                />

                <div className="flex justify-end pt-1">
                  <Button type="submit" isLoading={isSubmittingQ}>
                    <Send className="w-4 h-4 mr-1.5" />
                    <span>প্রশ্ন জমা দিন</span>
                  </Button>
                </div>
              </form>
            ) : (
              <div className="p-6 text-center space-y-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <p className="text-xs sm:text-sm text-slate-700 font-medium">
                  প্রশ্ন পোস্ট করতে এবং ডিপার্টমেন্ট মেন্টরের উত্তর পেতে অনুগ্রহ করে লগইন করুন।
                </p>
                <div className="flex items-center justify-center space-x-3">
                  <Link href="/login">
                    <Button variant="primary" size="sm">
                      লগইন করুন
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="outline" size="sm">
                      অ্যাকাউন্ট খুলুন
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Existing Questions List */}
        <div className="space-y-4">
          {questions.length === 0 ? (
            <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 text-sm">
              এই ট্র্যাকে এখনো কোনো প্রশ্ন করা হয়নি। আপনিই প্রথম প্রশ্নটি করুন!
            </div>
          ) : (
            questions.map((q) => (
              <div
                key={q.id}
                id={`question-${q.id}`}
                className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3.5 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={q.status === 'ANSWERED' ? 'green' : 'amber'}>
                        {q.status === 'ANSWERED' ? 'মেন্টর উত্তর দিয়েছেন' : 'উত্তর অপেক্ষমাণ'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{q.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{q.body}</p>
                    {q.projectUrl && (
                      <a
                        href={q.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:text-purple-900 pt-1"
                      >
                        <span>প্রজেক্ট / কোড লিংক দেখুন</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <div className="sm:text-right text-xs text-slate-500 shrink-0">
                    <div>প্রশ্নকারী শিক্ষার্থী:</div>
                    <div className="font-bold text-slate-800">{q.student?.name}</div>
                  </div>
                </div>

                {/* Mentor Answers List with Clickable Mentor Profile Link */}
                {q.answers && q.answers.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                    {q.answers.map((ans) => (
                      <div
                        key={ans.id}
                        className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 text-xs sm:text-sm text-slate-800 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-purple-950 text-xs">
                          <span className="flex items-center space-x-1.5">
                            <CheckCircle2 className="w-4 h-4 text-purple-700 shrink-0" />
                            <span>মেন্টর উত্তর:</span>
                            <Link
                              href={`/mentors/${ans.author.id}`}
                              className="text-purple-800 hover:text-purple-950 underline underline-offset-2"
                            >
                              {ans.author.name}
                            </Link>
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
