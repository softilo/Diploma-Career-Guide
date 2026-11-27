'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { V3EscalationsTab, V3MetricsTab, V3OnboardingTab } from './v3-operations-tabs';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  FolderGit2,
  History,
  MessageSquare,
  PlusCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';

export default function StaffDashboardPage() {
  const { user, isLoggedIn, isPlatformAdmin, isDeptAdmin, isMentor, isModerator } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as any;

  const [activeTab, setActiveTabState] = useState<
    'revisions' | 'questions' | 'submissions' | 'applications' | 'reports' | 'staff' | 'metrics' | 'onboarding' | 'escalations'
  >(tabParam || 'revisions');

  useEffect(() => {
    if (tabParam && tabParam !== activeTab) {
      setActiveTabState(tabParam);
    }
  }, [tabParam]);

  const setActiveTab = (nextTab: typeof activeTab) => {
    setActiveTabState(nextTab);
    router.replace(`/staff?tab=${nextTab}`, { scroll: false });
  };
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Revisions State
  const [revisions, setRevisions] = useState<any[]>([]);
  const [isPublishing, setIsPublishing] = useState<string | null>(null);
  const [showCreateDraft, setShowCreateDraft] = useState(false);
  const [draftTrackId, setDraftTrackId] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftTaskTitle, setDraftTaskTitle] = useState('');
  const [draftTaskDesc, setDraftTaskDesc] = useState('');
  const [draftCriteria, setDraftCriteria] = useState('');
  const [draftOutcome, setDraftOutcome] = useState('');
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);
  const [requestChangesId, setRequestChangesId] = useState<string | null>(null);
  const [reviewNotesText, setReviewNotesText] = useState('');

  // Questions Queue State
  const [questionsQueue, setQuestionsQueue] = useState<any[]>([]);
  const [answeringQId, setAnsweringQId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [assigningQId, setAssigningQId] = useState<string | null>(null);
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [spamQId, setSpamQId] = useState<string | null>(null);
  const [spamReason, setSpamReason] = useState('');
  const [dupQId, setDupQId] = useState<string | null>(null);
  const [dupTargetId, setDupTargetId] = useState('');

  // V2: Submissions Review State
  const [submissionsQueue, setSubmissionsQueue] = useState<any[]>([]);
  const [reviewingSubId, setReviewingSubId] = useState<string | null>(null);
  const [reviewVersionId, setReviewVersionId] = useState('');
  const [reviewDecision, setReviewDecision] = useState<'CHANGES_REQUESTED' | 'APPROVED'>(
    'CHANGES_REQUESTED',
  );
  const [reviewFeedbackBody, setReviewFeedbackBody] = useState('');

  // V2: Mentor Applications Queue State
  const [applicationsQueue, setApplicationsQueue] = useState<any[]>([]);
  const [decisionNotesMap, setDecisionNotesMap] = useState<Record<string, string>>({});

  // V2: Reports & Moderation Logs
  const [reportsQueue, setReportsQueue] = useState<any[]>([]);
  const [moderationLogs, setModerationLogs] = useState<any[]>([]);

  // Staff & Departments State
  const [memberships, setMemberships] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [staleOnly, setStaleOnly] = useState(false);
  const [reviewedBeforeDate, setReviewedBeforeDate] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('MENTOR');
  const [newStaffExpertise, setNewStaffExpertise] = useState('');
  const [isAppointing, setIsAppointing] = useState(false);

  const loadData = async () => {
    try {
      const staffDepts = await api.getStaffDepartments().catch(() => []);
      const activeDeptId = selectedDeptId || staffDepts[0]?.id || undefined;
      if (!selectedDeptId && staffDepts[0]?.id) setSelectedDeptId(staffDepts[0].id);
      const [revs, qs, members, depts, subs, apps, reps, logs] = await Promise.all([
        api.getRevisionsFiltered({
          departmentId: activeDeptId,
          reviewedBefore: reviewedBeforeDate || undefined,
          staleDays: staleOnly ? 90 : undefined,
        }).catch(() => []),
        api.getQuestionsQueue(activeDeptId).catch(() => []),
        api.getMemberships(activeDeptId).catch(() => []),
        Promise.resolve(staffDepts),
        api.getSubmissionsQueue(activeDeptId).catch(() => []),
        api.getMentorApplicationsQueue(activeDeptId).catch(() => []),
        api.getReportsQueue(activeDeptId).catch(() => []),
        api.getModerationLogs(activeDeptId).catch(() => []),
      ]);
      setRevisions(revs);
      setQuestionsQueue(qs);
      setMemberships(members);
      setDepartments(depts);
      setSubmissionsQueue(subs);
      setApplicationsQueue(apps);
      setReportsQueue(reps);
      setModerationLogs(logs);

      const allTracks = depts.flatMap((d: any) => d.tracks || []);
      if (allTracks.length > 0 && !draftTrackId) {
        setDraftTrackId(allTracks[0].id);
      }
    } catch (err) {
      console.error('Failed to load staff data:', err);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn, selectedDeptId, staleOnly, reviewedBeforeDate]);

  const allTracks = departments.flatMap((d: any) => d.tracks || []);

  const handlePrefillDraftFromTrack = (trackId: string) => {
    setDraftTrackId(trackId);
    const existingRev = revisions.find((r) => r.track?.id === trackId && r.status === 'PUBLISHED');
    if (existingRev) {
      setDraftTitle(existingRev.title);
      setDraftSummary(existingRev.summary);
      setDraftTaskTitle(existingRev.taskTitle);
      setDraftTaskDesc(existingRev.taskDescription);
      setDraftCriteria(existingRev.taskVerificationCriteria);
      setDraftOutcome(existingRev.portfolioOutcome);
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingDraft(true);
    setActionMessage('');
    setActionError('');
    try {
      const existingRev = revisions.find(
        (r) => r.track?.id === draftTrackId && r.status === 'PUBLISHED',
      );
      const existingSteps = existingRev?.revisionSteps || [];

      await api.createRevision({
        trackId: draftTrackId,
        title: draftTitle,
        summary: draftSummary,
        taskTitle: draftTaskTitle,
        taskDescription: draftTaskDesc,
        taskVerificationCriteria: draftCriteria,
        portfolioOutcome: draftOutcome,
        steps: existingSteps.map((s: any, idx: number) => ({
          stepKey: s.stepKey || `step-${idx + 1}`,
          orderIndex: s.orderIndex || idx + 1,
          title: s.title,
          description: s.description,
          resourceTitle: s.resourceTitle,
          resourceUrl: s.resourceUrl,
        })),
      });
      setActionMessage('নতুন গাইড ড্রাফট সফলভাবে তৈরি হয়েছে!');
      setShowCreateDraft(false);
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'ড্রাফট তৈরি করতে সমস্যা হয়েছে');
    } finally {
      setIsCreatingDraft(false);
    }
  };

  const handleSubmitForReview = async (revId: string) => {
    try {
      await api.submitRevision(revId);
      setActionMessage('ড্রাফটটি রিভিউয়ের জন্য জমা দেওয়া হয়েছে।');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleRequestChanges = async (revId: string) => {
    if (!reviewNotesText.trim()) return;
    try {
      await api.requestChanges(revId, reviewNotesText.trim());
      setActionMessage('রিভিশনটিতে পরিবর্তনের অনুরোধ রেকর্ড করা হয়েছে।');
      setRequestChangesId(null);
      setReviewNotesText('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handlePublish = async (revId: string, version: number) => {
    setIsPublishing(revId);
    setActionMessage('');
    setActionError('');
    try {
      await api.publishRevision(revId, version);
      setActionMessage('গাইড রিভিশন সফলভাবে ট্রানজ্যাকশনালি লাইভ পাবলিশ করা হয়েছে!');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'পাবলিশ করতে সমস্যা হয়েছে');
    } finally {
      setIsPublishing(null);
    }
  };

  const handleSubmitAnswer = async (qId: string) => {
    if (!answerText.trim()) return;
    setIsSubmittingAnswer(true);
    try {
      await api.answerQuestion(qId, answerText.trim());
      setActionMessage('প্রশ্নের উত্তর সফলভাবে জমা হয়েছে!');
      setAnsweringQId(null);
      setAnswerText('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  const handleAssignQuestion = async (qId: string) => {
    if (!selectedMentorId) return;
    try {
      await api.assignQuestion(qId, selectedMentorId);
      setActionMessage('প্রশ্নটি নির্দিষ্ট মেন্টরকে অ্যাসাইন করা হয়েছে');
      setAssigningQId(null);
      setSelectedMentorId('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleFlagSpam = async (qId: string) => {
    if (!spamReason.trim()) return;
    try {
      await api.flagSpam(qId, spamReason.trim());
      setActionMessage('প্রশ্নটিকে স্প্যাম হিসেবে চিহ্নিত ও লুকানো হয়েছে');
      setSpamQId(null);
      setSpamReason('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleMarkDuplicate = async (qId: string) => {
    if (!dupTargetId) return;
    try {
      await api.markDuplicateQuestion(qId, dupTargetId);
      setActionMessage('প্রশ্নটিকে ডুপ্লিকেট হিসেবে লিংক করা হয়েছে');
      setDupQId(null);
      setDupTargetId('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleSubmissionFeedback = async (subId: string) => {
    if (!reviewVersionId || !reviewFeedbackBody.trim()) return;
    try {
      await api.addSubmissionFeedback(subId, {
        versionId: reviewVersionId,
        decision: reviewDecision,
        body: reviewFeedbackBody.trim(),
      });
      setActionMessage('প্রজেক্ট ফিডব্যাক পাঠানো হয়েছে এবং শিক্ষার্থীকে নোটিফিকেশন দেওয়া হয়েছে!');
      setReviewingSubId(null);
      setReviewFeedbackBody('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'ফিডব্যাক দিতে সমস্যা হয়েছে');
    }
  };

  const handleDecideApplication = async (
    appId: string,
    decision: 'APPROVED' | 'REJECTED',
  ) => {
    try {
      await api.decideMentorApplication(appId, {
        decision,
        decisionNotes: decisionNotesMap[appId] || undefined,
      });
      setActionMessage(
        decision === 'APPROVED'
          ? 'মেন্টর আবেদন অনুমোদিত হয়েছে এবং মেম্বারশিপ যুক্ত হয়েছে!'
          : 'মেন্টর আবেদন প্রত্যাখ্যান করা হয়েছে।',
      );
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleResolveReport = async (
    reportId: string,
    status: 'RESOLVED' | 'DISMISSED',
  ) => {
    try {
      await api.resolveReport(reportId, {
        status,
        resolutionNotes:
          status === 'RESOLVED' ? 'মডারেটর কর্তৃক যাচাই ও সমাধানকৃত' : 'অপ্রাসঙ্গিক রিপোর্ট বাতিল',
      });
      setActionMessage('রিপোর্ট স্ট্যাটাস আপডেট করা হয়েছে এবং মডারেশন হিস্টোরিতে যুক্ত হয়েছে।');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleAppointStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffEmail) return;
    setIsAppointing(true);
    try {
      const defaultDept = departments[0]?.id;
      if (!defaultDept) throw new Error('No department available');
      await api.appointStaff({
        departmentId: defaultDept,
        email: newStaffEmail,
        role: newStaffRole,
        expertise: newStaffExpertise || undefined,
      });
      setActionMessage('স্টাফ সদস্য সফলভাবে নিযুক্ত হয়েছেন!');
      setNewStaffEmail('');
      setNewStaffExpertise('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsAppointing(false);
    }
  };

  const handleRemoveStaff = async (membershipId: string) => {
    try {
      await api.removeStaff(membershipId);
      setActionMessage('স্টাফ মেম্বারশিপ অপসারণ করা হয়েছে।');
      await loadData();
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="py-16 px-4 text-center space-y-4 max-w-md mx-auto">
        <ShieldAlert className="w-12 h-12 text-purple-700 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">স্টাফ অথেনটিকেশন প্রয়োজন</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          স্টাফ ড্যাশবোর্ড ব্যবহারের জন্য অনুগ্রহ করে আপনার মেন্টর, মডারেটর বা অ্যাডমিন অ্যাকাউন্টে সাইন ইন করুন।
        </p>
        <Link href="/login" className="inline-block pt-2">
          <Button variant="primary">লগইন পেজে যান</Button>
        </Link>
      </div>
    );
  }

  const departmentMentors = memberships.filter((m) => m.role === 'MENTOR');

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-purple-700 font-bold text-xs mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>ডিপার্টমেন্ট অপারেশনস, মেন্টরশিপ ও মডারেশন কিউ (V2)</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">স্টাফ ড্যাশবোর্ড</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            স্বাগতম, <strong>{user?.name}</strong> •{' '}
            {isPlatformAdmin ? 'প্ল্যাটফর্ম অ্যাডমিন' : user?.memberships[0]?.role || 'স্টাফ'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-slate-600">ডিপার্টমেন্ট সুইচার:</label>
          <select
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-purple-300 bg-purple-50 text-purple-900 text-xs font-extrabold"
          >
            {departments.map((d: any) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.isPublished ? 'Live' : 'Draft'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold flex items-center justify-between">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="cursor-pointer font-bold ml-2">
            ✕
          </button>
        </div>
      )}
      {actionError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-bold flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="cursor-pointer font-bold ml-2">
            ✕
          </button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">গাইড রিভিশন কিউ</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{revisions.length}</div>
          <div className="text-[11px] text-purple-700 font-semibold mt-0.5">প্রকাশিত ও ড্রাফট সংস্করণ</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">প্রজেক্ট সাবমিশন</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{submissionsQueue.length}</div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">শিক্ষার্থীদের প্র্যাকটিক্যাল কাজ</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">কমিউনিটি প্রশ্ন কিউ</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{questionsQueue.length}</div>
          <div className="text-[11px] text-amber-700 font-semibold mt-0.5">ট্রিয়াজ ও মেন্টর উত্তর</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">ডিপার্টমেন্ট স্টাফ ও মেন্টর</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{memberships.length}</div>
          <div className="text-[11px] text-slate-600 font-semibold mt-0.5">সক্রিয় মেম্বারশিপ</div>
        </div>
      </div>

      {/* Clean Wrapped Section Pills (No Horizontal Scrollbar) */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs">
        {[
          { id: 'revisions', label: `গাইড পাবলিশিং (${revisions.length})` },
          { id: 'submissions', label: `প্রজেক্ট রিভিউ (${submissionsQueue.length})`, show: isMentor() || isDeptAdmin() || isPlatformAdmin },
          { id: 'applications', label: `মেন্টর আবেদন (${applicationsQueue.length})`, show: isDeptAdmin() || isPlatformAdmin },
          { id: 'questions', label: `প্রশ্ন ট্রিয়াজ (${questionsQueue.length})` },
          { id: 'reports', label: `রিপোর্ট ও হিস্টোরি (${reportsQueue.length})`, show: isModerator() || isDeptAdmin() || isPlatformAdmin },
          { id: 'metrics', label: 'কোয়ালিটি মেট্রিক্স (V3)' },
          { id: 'onboarding', label: 'অনবোর্ডিং ও লঞ্চ (V3)', show: isDeptAdmin() || isPlatformAdmin },
          { id: 'escalations', label: 'এসকালেশন (V3)' },
          { id: 'staff', label: `স্টাফ টিম (${memberships.length})`, show: isDeptAdmin() || isPlatformAdmin },
        ]
          .filter((t) => t.show !== false)
          .map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                activeTab === t.id
                  ? 'bg-purple-700 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-700 hover:bg-purple-50 hover:text-purple-800'
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      {/* TAB 1: Guide Revisions */}
      {activeTab === 'revisions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                রোডম্যাপ ও গাইডলাইন ড্রাফট / পাবলিশিং কিউ
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center space-x-1.5 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={staleOnly}
                    onChange={(e) => setStaleOnly(e.target.checked)}
                    className="rounded border-slate-300 text-purple-700"
                  />
                  <span>শুধু পুরাতন গাইড রিমাইন্ডার (৯০+ দিন)</span>
                </label>
                <input
                  type="date"
                  value={reviewedBeforeDate}
                  onChange={(e) => setReviewedBeforeDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>
            {(isMentor() || isDeptAdmin() || isPlatformAdmin) && (
              <Button
                size="sm"
                variant={showCreateDraft ? 'outline' : 'primary'}
                onClick={() => {
                  const next = !showCreateDraft;
                  setShowCreateDraft(next);
                  if (next && allTracks.length > 0) handlePrefillDraftFromTrack(allTracks[0].id);
                }}
              >
                <FileEdit className="w-4 h-4 mr-1.5" />
                <span>{showCreateDraft ? 'ফর্ম বন্ধ করুন' : 'নতুন গাইড ড্রাফট'}</span>
              </Button>
            )}
          </div>

          {showCreateDraft && (
            <Card className="border-2 border-purple-200">
              <CardContent className="p-5">
                <form onSubmit={handleCreateDraft} className="space-y-4">
                  <select
                    value={draftTrackId}
                    onChange={(e) => handlePrefillDraftFromTrack(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {allTracks.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                  <Input label="গাইড শিরোনাম" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} required />
                  <Textarea label="সারাংশ" value={draftSummary} onChange={(e) => setDraftSummary(e.target.value)} rows={2} required />
                  <Input label="টাস্ক শিরোনাম" value={draftTaskTitle} onChange={(e) => setDraftTaskTitle(e.target.value)} required />
                  <Textarea label="টাস্ক বিবরণ" value={draftTaskDesc} onChange={(e) => setDraftTaskDesc(e.target.value)} rows={2} required />
                  <Textarea label="যাচাই মানদণ্ড" value={draftCriteria} onChange={(e) => setDraftCriteria(e.target.value)} rows={2} required />
                  <Input label="পোর্টফোলিও আউটকাম" value={draftOutcome} onChange={(e) => setDraftOutcome(e.target.value)} required />
                  <Button type="submit" variant="primary" isLoading={isCreatingDraft}>সংরক্ষণ করুন</Button>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {revisions.map((rev) => (
              <Card key={rev.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple">{rev.track?.department?.name}</Badge>
                      <Badge variant={rev.status === 'PUBLISHED' ? 'green' : 'amber'}>{rev.status}</Badge>
                      <span className="text-xs font-bold text-slate-600">v{rev.version}</span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{rev.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {rev.status === 'DRAFT' && (
                      <Button size="sm" variant="secondary" onClick={() => handleSubmitForReview(rev.id)}>
                        সাবমিট করুন
                      </Button>
                    )}
                    {(isPlatformAdmin || isDeptAdmin()) && rev.status !== 'PUBLISHED' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => setRequestChangesId(rev.id)}>
                          পরিবর্তন অনুরোধ
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handlePublish(rev.id, rev.version)}
                          isLoading={isPublishing === rev.id}
                        >
                          পাবলিশ করুন (v{rev.version})
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {requestChangesId === rev.id && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <Textarea label="নোট" value={reviewNotesText} onChange={(e) => setReviewNotesText(e.target.value)} rows={2} />
                    <Button size="sm" onClick={() => handleRequestChanges(rev.id)}>পাঠান</Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2 (V2): Project Submissions Review Queue */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <FolderGit2 className="w-5 h-5 text-purple-700" />
            <span>শিক্ষার্থীদের প্রজেক্ট সাবমিশন রিভিউ কিউ</span>
          </h2>

          {submissionsQueue.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">কোনো প্রজেক্ট সাবমিশন নেই।</Card>
          ) : (
            submissionsQueue.map((sub) => {
              const latestVer = sub.versions?.[0];
              return (
                <Card key={sub.id} className="p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="purple">{sub.track?.title}</Badge>
                        <Badge variant="slate">ভার্সন v{sub.currentVersion}</Badge>
                        <Badge variant={sub.status === 'APPROVED' ? 'green' : 'amber'}>{sub.status}</Badge>
                      </div>
                      <div className="text-sm font-extrabold text-slate-900">
                        শিক্ষার্থী: {sub.student?.name} ({sub.student?.email})
                      </div>
                      {latestVer && (
                        <div className="text-xs text-slate-600 space-y-1">
                          <p>{latestVer.notes}</p>
                          <a
                            href={latestVer.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-purple-700 font-bold hover:underline"
                          >
                            <span>সোর্স কোড (v{latestVer.version})</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Link href={`/submissions/${sub.id}`}>
                        <Button size="sm" variant="outline">পূর্ণ ইতিহাস</Button>
                      </Link>
                      {latestVer && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setReviewingSubId(reviewingSubId === sub.id ? null : sub.id);
                            setReviewVersionId(latestVer.id);
                          }}
                        >
                          রিভিউ / ফিডব্যাক দিন
                        </Button>
                      )}
                    </div>
                  </div>

                  {reviewingSubId === sub.id && (
                    <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1">ভার্সন নির্বাচন</label>
                          <select
                            value={reviewVersionId}
                            onChange={(e) => setReviewVersionId(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            {sub.versions?.map((v: any) => (
                              <option key={v.id} value={v.id}>ভার্সন v{v.version}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-800 mb-1">সিদ্ধান্ত</label>
                          <select
                            value={reviewDecision}
                            onChange={(e) => setReviewDecision(e.target.value as any)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                          >
                            <option value="CHANGES_REQUESTED">সংশোধন প্রয়োজন (CHANGES_REQUESTED)</option>
                            <option value="APPROVED">অনুমোদিত (APPROVED)</option>
                          </select>
                        </div>
                      </div>
                      <Textarea
                        label="মেন্টর ফিডব্যাক"
                        placeholder="কোড স্ট্রাকচার, রেসপন্সিভনেস বা পরবর্তী করণীয় সম্পর্কে ফিডব্যাক লিখুন..."
                        value={reviewFeedbackBody}
                        onChange={(e) => setReviewFeedbackBody(e.target.value)}
                        rows={3}
                      />
                      <div className="flex justify-end space-x-2">
                        <Button size="sm" variant="ghost" onClick={() => setReviewingSubId(null)}>বাতিল</Button>
                        <Button size="sm" variant="primary" onClick={() => handleSubmissionFeedback(sub.id)}>
                          ফিডব্যাক পাঠান
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3 (V2): Mentor Applications Queue */}
      {activeTab === 'applications' && (isPlatformAdmin || isDeptAdmin()) && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-700" />
            <span>মেন্টর আবেদন পর্যালোচনা কিউ</span>
          </h2>

          {applicationsQueue.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">কোনো মেন্টর আবেদন নেই।</Card>
          ) : (
            applicationsQueue.map((app) => (
              <Card key={app.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple">{app.department?.name}</Badge>
                      <Badge
                        variant={
                          app.status === 'APPROVED'
                            ? 'green'
                            : app.status === 'REJECTED'
                              ? 'red'
                              : 'amber'
                        }
                      >
                        {app.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {app.applicant?.name} ({app.applicant?.email})
                    </h3>
                    <div className="text-xs font-bold text-purple-800">দক্ষতা: {app.expertise}</div>
                    <p className="text-xs text-slate-700">{app.motivation}</p>
                    <a
                      href={app.workSampleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:underline"
                    >
                      <span>কাজের নমুনা দেখুন</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {app.status === 'PENDING' && (
                    <div className="space-y-2 shrink-0 sm:w-64">
                      <Input
                        placeholder="সিদ্ধান্তের নোট (ঐচ্ছিক)"
                        value={decisionNotesMap[app.id] || ''}
                        onChange={(e) =>
                          setDecisionNotesMap({ ...decisionNotesMap, [app.id]: e.target.value })
                        }
                      />
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="primary"
                          className="flex-1"
                          onClick={() => handleDecideApplication(app.id, 'APPROVED')}
                        >
                          অনুমোদন দিন
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          className="flex-1"
                          onClick={() => handleDecideApplication(app.id, 'REJECTED')}
                        >
                          প্রত্যাখ্যান
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Questions Queue & Duplicate Links */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            শিক্ষার্থীদের প্রশ্ন ট্রিয়াজ ও উত্তর কিউ
          </h2>
          {questionsQueue.map((q) => (
            <Card key={q.id} className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple">{q.track?.title}</Badge>
                    <Badge variant={q.status === 'ANSWERED' ? 'green' : 'amber'}>{q.status}</Badge>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{q.title}</h3>
                  <p className="text-xs text-slate-700">{q.body}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {(isMentor() || isDeptAdmin() || isPlatformAdmin) && (
                    <Button size="sm" variant="primary" onClick={() => setAnsweringQId(q.id)}>
                      <MessageSquare className="w-3.5 h-3.5 mr-1" />
                      <span>উত্তর</span>
                    </Button>
                  )}
                  {(isModerator() || isDeptAdmin() || isPlatformAdmin) && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => setAssigningQId(q.id)}>
                        মেন্টর অ্যাসাইন
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDupQId(q.id)}>
                        ডুপ্লিকেট লিংক
                      </Button>
                      {q.status !== 'SPAM' && (
                        <Button size="sm" variant="danger" onClick={() => setSpamQId(q.id)}>
                          স্প্যাম
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {answeringQId === q.id && (
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 space-y-2">
                  <Textarea value={answerText} onChange={(e) => setAnswerText(e.target.value)} rows={3} />
                  <Button size="sm" onClick={() => handleSubmitAnswer(q.id)} isLoading={isSubmittingAnswer}>
                    উত্তর পোস্ট করুন
                  </Button>
                </div>
              )}

              {assigningQId === q.id && (
                <div className="p-4 rounded-xl bg-slate-100 space-y-2">
                  <select
                    value={selectedMentorId}
                    onChange={(e) => setSelectedMentorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border bg-white"
                  >
                    <option value="">মেন্টর বেছে নিন...</option>
                    {departmentMentors.map((m) => (
                      <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                    ))}
                  </select>
                  <Button size="sm" onClick={() => handleAssignQuestion(q.id)}>অ্যাসাইন</Button>
                </div>
              )}

              {dupQId === q.id && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                  <select
                    value={dupTargetId}
                    onChange={(e) => setDupTargetId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border bg-white"
                  >
                    <option value="">মূল প্রশ্ন নির্বাচন করুন...</option>
                    {questionsQueue
                      .filter((other) => other.id !== q.id)
                      .map((other) => (
                        <option key={other.id} value={other.id}>{other.title}</option>
                      ))}
                  </select>
                  <Button size="sm" onClick={() => handleMarkDuplicate(q.id)}>ডুপ্লিকেট লিংক সংরক্ষণ করুন</Button>
                </div>
              )}

              {spamQId === q.id && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2">
                  <Input
                    placeholder="স্প্যাম কারণ..."
                    value={spamReason}
                    onChange={(e) => setSpamReason(e.target.value)}
                  />
                  <Button size="sm" variant="danger" onClick={() => handleFlagSpam(q.id)}>লুকান</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* TAB 5 (V2): Reports & Moderation History */}
      {activeTab === 'reports' && (isModerator() || isDeptAdmin() || isPlatformAdmin) && (
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>রিপোর্ট করা কনটেন্ট কিউ ({reportsQueue.length})</span>
            </h2>
            {reportsQueue.length === 0 ? (
              <Card className="p-8 text-center text-sm text-slate-500">কোনো পেন্ডিং রিপোর্ট নেই।</Card>
            ) : (
              reportsQueue.map((rep) => (
                <Card key={rep.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Badge variant={rep.status === 'OPEN' ? 'amber' : 'green'}>{rep.status}</Badge>
                      <span className="text-xs text-slate-500">রিপোর্টার: {rep.reporter?.name}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      প্রশ্ন: {rep.question?.title || rep.targetType}
                    </div>
                    <p className="text-xs text-slate-600">কারণ: {rep.reason}</p>
                  </div>
                  {rep.status === 'OPEN' && (
                    <div className="flex space-x-2">
                      <Button size="sm" variant="primary" onClick={() => handleResolveReport(rep.id, 'RESOLVED')}>
                        সমাধানকৃত
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleResolveReport(rep.id, 'DISMISSED')}>
                        বাতিল
                      </Button>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <History className="w-5 h-5 text-purple-700" />
              <span>মডারেশন অডিট হিস্টোরি ({moderationLogs.length})</span>
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="py-3 px-4">অ্যাকশন</th>
                    <th className="py-3 px-4">মডারেটর</th>
                    <th className="py-3 px-4">বিস্তারিত</th>
                    <th className="py-3 px-4">সময়</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {moderationLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 font-bold text-purple-800">{log.action}</td>
                      <td className="py-3 px-4">{log.actor?.name}</td>
                      <td className="py-3 px-4 text-slate-600">{log.details}</td>
                      <td className="py-3 px-4 text-slate-400">
                        {new Date(log.createdAt).toLocaleString('bn-BD')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'metrics' && (
        <V3MetricsTab departmentId={selectedDeptId || departments[0]?.id} />
      )}

      {activeTab === 'onboarding' && (isPlatformAdmin || isDeptAdmin()) && (
        <V3OnboardingTab
          isPlatformAdmin={isPlatformAdmin}
          staffDepartments={departments}
          onRefresh={loadData}
          onNotify={setActionMessage}
          onError={setActionError}
        />
      )}

      {activeTab === 'escalations' && (
        <V3EscalationsTab
          departmentId={selectedDeptId || departments[0]?.id}
          isPlatformAdmin={isPlatformAdmin}
          onNotify={setActionMessage}
          onError={setActionError}
        />
      )}

      {/* TAB 6: Staff & Memberships */}
      {activeTab === 'staff' && (isPlatformAdmin || isDeptAdmin()) && (
        <div className="space-y-8">
          <Card className="border-slate-200">
            <CardHeader className="p-5 bg-slate-50/50">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-purple-700" />
                <span>নতুন স্টাফ বা মেন্টর নিয়োগ করুন</span>
              </h2>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleAppointStaff} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="স্টাফের রেজিস্টার্ড ইমেইল"
                  type="email"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  required
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-800">পদবী</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="MENTOR">মেন্টর (MENTOR)</option>
                    <option value="MODERATOR">মডারেটর (MODERATOR)</option>
                    {isPlatformAdmin && <option value="DEPARTMENT_ADMIN">ডিপার্টমেন্ট অ্যাডমিন</option>}
                  </select>
                </div>
                <Input
                  label="দক্ষতা (ঐচ্ছিক)"
                  value={newStaffExpertise}
                  onChange={(e) => setNewStaffExpertise(e.target.value)}
                />
                <div className="sm:col-span-3 flex justify-end">
                  <Button type="submit" variant="primary" isLoading={isAppointing}>
                    নিয়োগ নিশ্চিত করুন
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-3 px-4">নাম ও ইমেইল</th>
                  <th className="py-3 px-4">ডিপার্টমেন্ট</th>
                  <th className="py-3 px-4">পদবী</th>
                  <th className="py-3 px-4">দক্ষতা</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {memberships.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4">
                      <Link href={`/mentors/${m.user?.id}`} className="font-bold text-slate-900 hover:text-purple-700">
                        {m.user?.name}
                      </Link>
                      <div className="text-xs text-slate-500">{m.user?.email}</div>
                    </td>
                    <td className="py-3 px-4">{m.department?.name}</td>
                    <td className="py-3 px-4"><Badge variant="purple">{m.role}</Badge></td>
                    <td className="py-3 px-4 text-slate-600">{m.expertise || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      {(isPlatformAdmin || m.role !== 'DEPARTMENT_ADMIN') && (
                        <button
                          onClick={() => handleRemoveStaff(m.id)}
                          className="cursor-pointer p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
