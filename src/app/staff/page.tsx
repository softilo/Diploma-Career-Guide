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
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';

export default function StaffDashboardPage() {
  const { user, isLoggedIn, isPlatformAdmin, isDeptAdmin, isMentor, isModerator } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'revisions' | 'questions' | 'staff'>('revisions');

  // Revisions State
  const [revisions, setRevisions] = useState<any[]>([]);
  const [isPublishing, setIsPublishing] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Questions Queue State
  const [questionsQueue, setQuestionsQueue] = useState<any[]>([]);
  const [answeringQId, setAnsweringQId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);

  // Assign & Spam Modal
  const [assigningQId, setAssigningQId] = useState<string | null>(null);
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [spamQId, setSpamQId] = useState<string | null>(null);
  const [spamReason, setSpamReason] = useState('');

  // Staff Memberships State
  const [memberships, setMemberships] = useState<any[]>([]);
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('MENTOR');
  const [newStaffExpertise, setNewStaffExpertise] = useState('');
  const [isAppointing, setIsAppointing] = useState(false);

  // Departments list
  const [departments, setDepartments] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const [revs, qs, members, depts] = await Promise.all([
        api.getRevisions().catch(() => []),
        api.getQuestionsQueue().catch(() => []),
        api.getMemberships().catch(() => []),
        api.getDepartments().catch(() => []),
      ]);
      setRevisions(revs);
      setQuestionsQueue(qs);
      setMemberships(members);
      setDepartments(depts);
    } catch (err) {
      console.error('Failed to load staff data:', err);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadData();
    }
  }, [isLoggedIn]);

  // Handle Publish Revision
  const handlePublish = async (revId: string, version: number) => {
    setIsPublishing(revId);
    setActionMessage('');
    setActionError('');
    try {
      await api.publishRevision(revId, version);
      setActionMessage('গাইড রিভিশন সফলভাবে লাইভ পাবলিশ করা হয়েছে!');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'পাবলিশ করতে সমস্যা হয়েছে');
    } finally {
      setIsPublishing(null);
    }
  };

  // Handle Mentor Answer Submission
  const handleSubmitAnswer = async (qId: string) => {
    if (!answerText.trim()) return;
    setIsSubmittingAnswer(true);
    setActionMessage('');
    setActionError('');
    try {
      await api.answerQuestion(qId, answerText.trim());
      setActionMessage('প্রশ্নের উত্তর সফলভাবে জমা হয়েছে!');
      setAnsweringQId(null);
      setAnswerText('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'উত্তর জমা দিতে ব্যর্থ হয়েছে');
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  // Handle Moderator Question Assignment
  const handleAssignQuestion = async (qId: string) => {
    if (!selectedMentorId) return;
    try {
      await api.assignQuestion(qId, selectedMentorId);
      setActionMessage('প্রশ্নটি নির্দিষ্ট মেন্টরকে অ্যাসাইন করা হয়েছে');
      setAssigningQId(null);
      setSelectedMentorId('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'অ্যাসাইন করতে সমস্যা হয়েছে');
    }
  };

  // Handle Flag Spam
  const handleFlagSpam = async (qId: string) => {
    if (!spamReason.trim()) return;
    try {
      await api.flagSpam(qId, spamReason.trim());
      setActionMessage('প্রশ্নটিকে স্প্যাম হিসেবে চিহ্নিত করা হয়েছে');
      setSpamQId(null);
      setSpamReason('');
      await loadData();
    } catch (err: any) {
      setActionError(err.message || 'স্প্যাম ফ্ল্যাগ করতে সমস্যা হয়েছে');
    }
  };

  // Handle Staff Appointment
  const handleAppointStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffEmail) return;
    setIsAppointing(true);
    setActionMessage('');
    setActionError('');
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
      setActionError(err.message || 'স্টাফ নিয়োগ ব্যর্থ হয়েছে');
    } finally {
      setIsAppointing(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="py-16 px-4 text-center space-y-4 max-w-md mx-auto">
        <ShieldAlert className="w-12 h-12 text-purple-700 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">স্টাফ অথেনটিকেশন প্রয়োজন</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          স্টাফ ড্যাশবোর্ড ব্যবহারের জন্য অনুগ্রহ করে আপনার মেন্টর বা স্টাফ অ্যাকাউন্টে সাইন ইন করুন।
        </p>
        <Link href="/login" className="inline-block pt-2">
          <Button variant="primary">লগইন করুন</Button>
        </Link>
      </div>
    );
  }

  // Active mentors for question assignment
  const departmentMentors = memberships.filter((m) => m.role === 'MENTOR');

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-purple-700 font-semibold text-xs mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>অ্যাডমিন ও মেন্টরশিপ কন্ট্রোল</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            স্টাফ ড্যাশবোর্ড
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            স্বাগতম, <strong>{user?.name}</strong> •{' '}
            {isPlatformAdmin ? 'প্ল্যাটফর্ম অ্যাডমিন' : user?.memberships[0]?.role || 'স্টাফ'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Badge variant="purple" className="px-3 py-1">
            {isPlatformAdmin
              ? 'গ্লোবাল ফুল এক্সেস'
              : `${user?.memberships[0]?.departmentName || 'কম্পিউটার'} ডিপার্টমেন্ট`}
          </Badge>
        </div>
      </div>

      {/* Global Alerts */}
      {actionMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center justify-between">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="text-emerald-700 font-bold ml-2">
            ✕
          </button>
        </div>
      )}
      {actionError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="text-red-700 font-bold ml-2">
            ✕
          </button>
        </div>
      )}

      {/* Role-Based Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-2 sm:gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('revisions')}
          className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'revisions'
              ? 'border-purple-700 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          গাইড পাবলিশিং কিউ ({revisions.length})
        </button>

        <button
          onClick={() => setActiveTab('questions')}
          className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'questions'
              ? 'border-purple-700 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          প্রশ্ন ট্রিয়াজ ও উত্তর কিউ ({questionsQueue.length})
        </button>

        {(isPlatformAdmin || isDeptAdmin()) && (
          <button
            onClick={() => setActiveTab('staff')}
            className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'staff'
                ? 'border-purple-700 text-purple-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            স্টাফ ও মেন্টর ব্যবস্থাপনা ({memberships.length})
          </button>
        )}
      </div>

      {/* TAB 1: Guide Revisions Queue */}
      {activeTab === 'revisions' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              রোডম্যাপ ও গাইডলাইন ড্রাফট / পাবলিশিং কিউ
            </h2>
            <span className="text-xs text-slate-500">
              পাবলিশ বাটনে ক্লিক করলে ট্রানজ্যাকশনালি লাইভ রিভিশন আপডেট হবে।
            </span>
          </div>

          <div className="space-y-4">
            {revisions.map((rev) => (
              <Card key={rev.id} className="border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Badge variant="purple">{rev.track?.department?.name || 'কম্পিউটার'}</Badge>
                      <Badge
                        variant={
                          rev.status === 'PUBLISHED'
                            ? 'green'
                            : rev.status === 'CHANGES_REQUESTED'
                              ? 'amber'
                              : 'slate'
                        }
                      >
                        {rev.status}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-500">
                        ভার্সন: v{rev.version}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{rev.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{rev.summary}</p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Publish Action (for Dept Admin & Platform Admin) */}
                    {(isPlatformAdmin || isDeptAdmin()) && rev.status !== 'PUBLISHED' && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handlePublish(rev.id, rev.version)}
                        isLoading={isPublishing === rev.id}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        <span>পাবলিশ করুন (v{rev.version})</span>
                      </Button>
                    )}

                    <Link
                      href={`/departments/computer/tracks/${rev.track?.slug}`}
                      target="_blank"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center space-x-1"
                    >
                      <span>লাইভ দেখুন</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Practical Task Details */}
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <span className="font-bold text-slate-800">প্রথম প্র্যাকটিক্যাল টাস্ক:</span>{' '}
                  <span className="text-slate-700">{rev.taskTitle}</span>
                  <div className="text-slate-500 pt-0.5">
                    পোর্টফোলিও আউটকাম: {rev.portfolioOutcome}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <div>লেখক: {rev.author?.name || 'মেন্টর'}</div>
                  {rev.publishedAt && (
                    <div>
                      পাবলিশ তারিখ:{' '}
                      {new Date(rev.publishedAt).toLocaleDateString('bn-BD', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Questions Queue & Triage */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              শিক্ষার্থীদের প্রশ্ন ট্রিয়াজ ও উত্তর কিউ
            </h2>
            <span className="text-xs text-slate-500">
              মডারেটর অ্যাসাইন করবেন এবং মেন্টররা উত্তর দেবেন।
            </span>
          </div>

          <div className="space-y-4">
            {questionsQueue.map((q) => (
              <Card key={q.id} className="border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple">{q.track?.title}</Badge>
                      <Badge
                        variant={
                          q.status === 'ANSWERED'
                            ? 'green'
                            : q.status === 'ASSIGNED'
                              ? 'blue'
                              : q.status === 'SPAM'
                                ? 'red'
                                : 'amber'
                        }
                      >
                        {q.status === 'ANSWERED'
                          ? 'উত্তর প্রদান সম্পন্ন'
                          : q.status === 'ASSIGNED'
                            ? 'মেন্টরকে অ্যাসাইন করা হয়েছে'
                            : q.status === 'SPAM'
                              ? 'স্প্যাম'
                              : 'নতুন প্রশ্ন'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString('bn-BD')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mt-1">{q.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{q.body}</p>

                    {q.projectUrl && (
                      <a
                        href={q.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
                      >
                        <span>কোড রিপোজিটরি লিংক</span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}
                  </div>

                  {/* Moderator & Mentor Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Mentor Answer Button */}
                    {(isMentor() || isDeptAdmin() || isPlatformAdmin) && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setAnsweringQId(answeringQId === q.id ? null : q.id);
                          setAnswerText('');
                        }}
                      >
                        <MessageSquare className="w-3.5 h-3.5 mr-1" />
                        <span>উত্তর দিন</span>
                      </Button>
                    )}

                    {/* Moderator Assign Button */}
                    {(isModerator() || isDeptAdmin() || isPlatformAdmin) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAssigningQId(assigningQId === q.id ? null : q.id)}
                      >
                        <UserCheck className="w-3.5 h-3.5 mr-1" />
                        <span>মেন্টর দিন</span>
                      </Button>
                    )}

                    {/* Spam Flag Button */}
                    {(isModerator() || isDeptAdmin() || isPlatformAdmin) && q.status !== 'SPAM' && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setSpamQId(spamQId === q.id ? null : q.id)}
                      >
                        <span>স্প্যাম</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Assigned Mentor Details */}
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <div>প্রশ্নকারী: {q.student?.name} ({q.student?.email})</div>
                  <div>
                    দায়িত্বপ্রাপ্ত মেন্টর:{' '}
                    <strong>{q.assignedMentor ? q.assignedMentor.name : 'অ্যাসাইন হয়নি'}</strong>
                  </div>
                </div>

                {/* Inline Mentor Answer Box */}
                {answeringQId === q.id && (
                  <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 space-y-3">
                    <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                      মেন্টর উত্তর লিখুন:
                    </h4>
                    <Textarea
                      placeholder="শিক্ষার্থীকে স্পষ্ট ও সহযোগিতাপূর্ণ গাইডলাইন দিন..."
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      rows={3}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => setAnsweringQId(null)}>
                        বাতিল
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleSubmitAnswer(q.id)}
                        isLoading={isSubmittingAnswer}
                      >
                        <Send className="w-3.5 h-3.5 mr-1" />
                        <span>উত্তর পোস্ট করুন</span>
                      </Button>
                    </div>
                  </div>
                )}

                {/* Inline Assign Mentor Box */}
                {assigningQId === q.id && (
                  <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 space-y-3">
                    <h4 className="text-xs font-bold text-slate-900">
                      এই প্রশ্নের জন্য মেন্টর নির্বাচন করুন:
                    </h4>
                    <select
                      value={selectedMentorId}
                      onChange={(e) => setSelectedMentorId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded border border-slate-300 bg-white"
                    >
                      <option value="">মেন্টর বেছে নিন...</option>
                      {departmentMentors.map((m) => (
                        <option key={m.user.id} value={m.user.id}>
                          {m.user.name} ({m.expertise || 'মেন্টর'})
                        </option>
                      ))}
                    </select>
                    <div className="flex justify-end space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => setAssigningQId(null)}>
                        বাতিল
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleAssignQuestion(q.id)}
                      >
                        অ্যাসাইন কনফার্ম করুন
                      </Button>
                    </div>
                  </div>
                )}

                {/* Inline Flag Spam Box */}
                {spamQId === q.id && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
                    <h4 className="text-xs font-bold text-red-900">
                      স্প্যাম হিসেবে লুকানোর কারণ লিপিবদ্ধ করুন:
                    </h4>
                    <Input
                      placeholder="কারণ (যেমন: অপ্রাসঙ্গিক লিংক / অবমাননাকর মন্তব্য)..."
                      value={spamReason}
                      onChange={(e) => setSpamReason(e.target.value)}
                    />
                    <div className="flex justify-end space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => setSpamQId(null)}>
                        বাতিল
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleFlagSpam(q.id)}>
                        স্প্যাম হিসেবে রেকর্ড করুন
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Staff & Memberships Administration */}
      {activeTab === 'staff' && (isPlatformAdmin || isDeptAdmin()) && (
        <div className="space-y-8">
          {/* Appoint New Staff Form */}
          <Card className="border-slate-200">
            <CardHeader className="p-5">
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-purple-700" />
                <span>নতুন স্টাফ বা মেন্টর নিয়োগ করুন</span>
              </h2>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleAppointStaff} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="স্টাফের রেজিস্টার্ড ইমেইল"
                  placeholder="mentor@example.com"
                  type="email"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  required
                />

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-800">পদবী (Role)</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="MENTOR">মেন্টর (MENTOR)</option>
                    <option value="MODERATOR">মডারেটর (MODERATOR)</option>
                    {isPlatformAdmin && (
                      <option value="DEPARTMENT_ADMIN">ডিপার্টমেন্ট অ্যাডমিন (ADMIN)</option>
                    )}
                  </select>
                </div>

                <Input
                  label="দক্ষতা বা স্পেশালাইজেশন (ঐচ্ছিক)"
                  placeholder="Full-Stack Web Dev / CCNA"
                  value={newStaffExpertise}
                  onChange={(e) => setNewStaffExpertise(e.target.value)}
                />

                <div className="sm:col-span-3 flex justify-end pt-2">
                  <Button type="submit" variant="primary" isLoading={isAppointing}>
                    <PlusCircle className="w-4 h-4 mr-1.5" />
                    <span>নিয়োগ নিশ্চিত করুন</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Memberships Table */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">বর্তমান স্টাফ ও মেন্টর তালিকা</h3>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">নাম ও ইমেইল</th>
                    <th className="py-3 px-4">ডিপার্টমেন্ট</th>
                    <th className="py-3 px-4">পদবী</th>
                    <th className="py-3 px-4">দক্ষতা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {memberships.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{m.user?.name}</div>
                        <div className="text-slate-500 text-xs">{m.user?.email}</div>
                      </td>
                      <td className="py-3 px-4">{m.department?.name}</td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            m.role === 'MENTOR'
                              ? 'purple'
                              : m.role === 'DEPARTMENT_ADMIN'
                                ? 'amber'
                                : 'slate'
                          }
                        >
                          {m.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {m.expertise || 'সাধারণ নির্দেশনা'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
