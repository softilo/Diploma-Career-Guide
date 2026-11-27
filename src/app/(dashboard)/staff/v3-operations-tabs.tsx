'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { AlertOctagon, BarChart3, Building2, Rocket } from 'lucide-react';

export function V3MetricsTab({ departmentId }: { departmentId: string }) {
  const [windowDays, setWindowDays] = useState(30);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!departmentId) return;
    setLoading(true);
    api
      .getDepartmentMetrics(departmentId, windowDays)
      .then(setMetrics)
      .catch(() => setMetrics(null))
      .finally(() => setLoading(false));
  }, [departmentId, windowDays]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-purple-700" />
            <span>ডিপার্টমেন্ট কোয়ালিটি ও রেসপন্স মেট্রিক্স (V3)</span>
          </h2>
          <p className="text-xs text-slate-600">
            শুধুমাত্র আপনার অ্যাসাইনকৃত ডিপার্টমেন্টের স্কোপ অনুযায়ী হিসাবকৃত।
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setWindowDays(d)}
              className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold ${
                windowDays === d
                  ? 'bg-purple-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              গত {d} দিন
            </button>
          ))}
        </div>
      </div>

      {loading || !metrics ? (
        <Card className="p-8 text-center text-xs text-slate-500">মেট্রিক্স লোড হচ্ছে...</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="p-5 space-y-2">
            <Badge variant="amber">উত্তরবিহীন প্রশ্নের বয়স</Badge>
            <div className="text-2xl font-extrabold text-slate-900">
              {metrics.unansweredQueue.oldestAgeHours !== null
                ? `${metrics.unansweredQueue.oldestAgeHours} ঘণ্টা (সর্বোচ্চ)`
                : '০ ঘণ্টা'}
            </div>
            <div className="text-xs text-slate-600">
              হর (Denominator): {metrics.unansweredQueue.count}টি খোলা উত্তরবিহীন প্রশ্ন
              {metrics.unansweredQueue.averageAgeHours !== null &&
                ` • গড় বয়স: ${metrics.unansweredQueue.averageAgeHours} ঘণ্টা`}
            </div>
            {metrics.unansweredQueue.emptyDataBehavior && (
              <p className="text-xs text-emerald-700 font-semibold">
                {metrics.unansweredQueue.emptyDataBehavior}
              </p>
            )}
          </Card>

          <Card className="p-5 space-y-2">
            <Badge variant="purple">প্রথম মেন্টর উত্তরের মিডিয়ান সময়</Badge>
            <div className="text-2xl font-extrabold text-slate-900">
              {metrics.firstAnswerMedian.medianHours !== null
                ? `${metrics.firstAnswerMedian.medianHours} ঘণ্টা`
                : 'তথ্য নেই'}
            </div>
            <div className="text-xs text-slate-600">
              সময়সীমা: গত {metrics.firstAnswerMedian.windowDays} দিন • হর:{' '}
              {metrics.firstAnswerMedian.answeredDenominator}টি উত্তরপ্রাপ্ত প্রশ্ন
            </div>
            {metrics.firstAnswerMedian.emptyDataBehavior && (
              <p className="text-xs text-slate-500">
                {metrics.firstAnswerMedian.emptyDataBehavior}
              </p>
            )}
          </Card>

          <Card className="p-5 space-y-2">
            <Badge variant="green">রিভিউয়ের পর সংশোধিত সাবমিশন হার</Badge>
            <div className="text-2xl font-extrabold text-slate-900">
              {metrics.submissionRevisionRate.percentage !== null
                ? `${metrics.submissionRevisionRate.percentage}%`
                : 'তথ্য নেই'}
            </div>
            <div className="text-xs text-slate-600">
              সময়সীমা: গত {metrics.submissionRevisionRate.windowDays} দিন • অনুপাত:{' '}
              {metrics.submissionRevisionRate.revisedNumerator} /{' '}
              {metrics.submissionRevisionRate.reviewedDenominator}টি রিভিউকৃত সাবমিশন
            </div>
            {metrics.submissionRevisionRate.emptyDataBehavior && (
              <p className="text-xs text-slate-500">
                {metrics.submissionRevisionRate.emptyDataBehavior}
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

export function V3OnboardingTab({
  isPlatformAdmin,
  staffDepartments,
  onRefresh,
  onNotify,
  onError,
}: {
  isPlatformAdmin: boolean;
  staffDepartments: any[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptSlug, setDeptSlug] = useState('');
  const [deptDesc, setDeptDesc] = useState('');

  const [trackDeptId, setTrackDeptId] = useState(staffDepartments[0]?.id || '');
  const [trackTitle, setTrackTitle] = useState('');
  const [trackSlug, setTrackSlug] = useState('');
  const [trackSummary, setTrackSummary] = useState('');
  const [trackDaily, setTrackDaily] = useState('');
  const [trackRole, setTrackRole] = useState('');
  const [trackTools, setTrackTools] = useState('');

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createDepartment({
        name: deptName,
        code: deptCode,
        slug: deptSlug,
        description: deptDesc || undefined,
      });
      onNotify('নতুন ডিপার্টমেন্ট ড্রাফট মোডে অনবোর্ড করা হয়েছে। গাইড রিভিউ শেষে লঞ্চ করুন।');
      setDeptName('');
      setDeptCode('');
      setDeptSlug('');
      setDeptDesc('');
      await onRefresh();
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleCreateTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTrack({
        departmentId: trackDeptId || staffDepartments[0]?.id,
        title: trackTitle,
        slug: trackSlug,
        summary: trackSummary,
        dailyWork: trackDaily,
        entryRole: trackRole,
        requiredTools: trackTools,
      });
      onNotify('নতুন ট্র্যাক যুক্ত হয়েছে! এখন গাইড রিভিশন তৈরি ও পাবলিশ করুন।');
      setTrackTitle('');
      setTrackSlug('');
      setTrackSummary('');
      setTrackDaily('');
      setTrackRole('');
      setTrackTools('');
      await onRefresh();
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleLaunch = async (deptId: string) => {
    try {
      await api.launchDepartment(deptId);
      onNotify('ডিপার্টমেন্ট সফলভাবে পাবলিক ক্যাটালগে লঞ্চ করা হয়েছে!');
      await onRefresh();
    } catch (err: any) {
      onError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
          <Building2 className="w-5 h-5 text-purple-700" />
          <span>ডিপার্টমেন্ট অনবোর্ডিং ও লঞ্চ গেট</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {staffDepartments.map((d) => (
            <Card key={d.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Badge variant="purple">{d.code}</Badge>
                  <Badge variant={d.isPublished ? 'green' : 'amber'}>
                    {d.isPublished ? 'পাবলিক ও লঞ্চকৃত' : 'ড্রাফট (লঞ্চ অপেক্ষমাণ)'}
                  </Badge>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{d.name}</h3>
                <p className="text-xs text-slate-600">
                  ট্র্যাক সংখ্যা: {d.tracks?.length || 0}টি • রিভিউকৃত গাইড:{' '}
                  {(d.tracks || []).filter((t: any) => t.publishedRevisionId).length}টি
                </p>
              </div>
              {!d.isPublished && (
                <Button size="sm" variant="primary" onClick={() => handleLaunch(d.id)}>
                  <Rocket className="w-4 h-4 mr-1.5" />
                  <span>গাইড যাচাইপূর্বক ডিপার্টমেন্ট লঞ্চ করুন</span>
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>

      {isPlatformAdmin && (
        <Card className="p-5 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">নতুন ডিপার্টমেন্ট তৈরি করুন</h3>
          <form onSubmit={handleCreateDept} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="ডিপার্টমেন্ট নাম" value={deptName} onChange={(e) => setDeptName(e.target.value)} required />
            <Input label="কোড (যেমন: ET)" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} required />
            <Input label="স্লাগ (যেমন: electrical)" value={deptSlug} onChange={(e) => setDeptSlug(e.target.value)} required />
            <div className="sm:col-span-3">
              <Textarea label="বিবরণ" value={deptDesc} onChange={(e) => setDeptDesc(e.target.value)} rows={2} />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <Button type="submit" variant="primary">ডিপার্টমেন্ট অনবোর্ড করুন</Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-5 space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">ডিপার্টমেন্টে নতুন ক্যারিয়ার ট্র্যাক যুক্ত করুন</h3>
        <form onSubmit={handleCreateTrack} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">ডিপার্টমেন্ট</label>
            <select
              value={trackDeptId}
              onChange={(e) => setTrackDeptId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {staffDepartments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <Input label="ট্র্যাক শিরোনাম" value={trackTitle} onChange={(e) => setTrackTitle(e.target.value)} required />
          <Input label="ট্র্যাক স্লাগ" value={trackSlug} onChange={(e) => setTrackSlug(e.target.value)} required />
          <Input label="এন্ট্রি পদবী" value={trackRole} onChange={(e) => setTrackRole(e.target.value)} required />
          <Input label="দৈনন্দিন কাজ" value={trackDaily} onChange={(e) => setTrackDaily(e.target.value)} required />
          <Input label="প্রয়োজনীয় টুলস (কমা দিয়ে)" value={trackTools} onChange={(e) => setTrackTools(e.target.value)} required />
          <div className="sm:col-span-2">
            <Textarea label="সারাংশ" value={trackSummary} onChange={(e) => setTrackSummary(e.target.value)} rows={2} required />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" variant="primary">ট্র্যাক যুক্ত করুন</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export function V3EscalationsTab({
  departmentId,
  isPlatformAdmin,
  onNotify,
  onError,
}: {
  departmentId: string;
  isPlatformAdmin: boolean;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [escalations, setEscalations] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [targetId, setTargetId] = useState('');

  const loadEscalations = async () => {
    const rows = await api.getEscalations(departmentId || undefined).catch(() => []);
    setEscalations(rows);
  };

  useEffect(() => {
    loadEscalations();
  }, [departmentId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createEscalation({
        departmentId,
        targetType: 'QUESTION',
        targetId: targetId || 'general',
        title,
        reason,
      });
      onNotify('প্ল্যাটফর্ম অ্যাডমিনের কাছে এসকালেশন পাঠানো হয়েছে।');
      setTitle('');
      setReason('');
      setTargetId('');
      await loadEscalations();
    } catch (err: any) {
      onError(err.message);
    }
  };

  const handleStatus = async (
    id: string,
    status: 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED',
  ) => {
    try {
      await api.handleEscalation(id, {
        status,
        resolutionNotes: `প্ল্যাটফর্ম অ্যাডমিন কর্তৃক ${status} হিসেবে চিহ্নিত`,
      });
      onNotify('এসকালেশন আপডেট ও অডিট লগে রেকর্ড করা হয়েছে।');
      await loadEscalations();
    } catch (err: any) {
      onError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
        <AlertOctagon className="w-5 h-5 text-red-600" />
        <span>প্ল্যাটফর্ম এসকালেশন ও অডিট হিস্টোরি ({escalations.length})</span>
      </h2>

      {departmentId && (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900">নতুন এসকালেশন জমা দিন</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="শিরোনাম" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <Input label="রেফারেন্স আইডি (ঐচ্ছিক)" value={targetId} onChange={(e) => setTargetId(e.target.value)} />
            <div className="sm:col-span-2">
              <Textarea label="কারণ ও বিবরণ" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} required />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="primary" size="sm">এসকালেশন পাঠান</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-4">
        {escalations.map((esc) => (
          <Card key={esc.id} className="p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center space-x-2">
                  <Badge variant="purple">{esc.department?.name}</Badge>
                  <Badge variant={esc.status === 'RESOLVED' ? 'green' : 'amber'}>{esc.status}</Badge>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">{esc.title}</h3>
                <p className="text-xs text-slate-600">{esc.reason}</p>
              </div>
              {isPlatformAdmin && esc.status !== 'RESOLVED' && (
                <div className="flex space-x-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => handleStatus(esc.id, 'IN_REVIEW')}>
                    ইন-রিভিউ
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => handleStatus(esc.id, 'RESOLVED')}>
                    সমাধান
                  </Button>
                </div>
              )}
            </div>
            {esc.auditLogs && esc.auditLogs.length > 0 && (
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                <div className="font-bold text-slate-700">অডিট হিস্টোরি:</div>
                {esc.auditLogs.map((log: any) => (
                  <div key={log.id}>
                    • <strong>{log.action}</strong> ({log.actor?.name}) — {log.notes}
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
