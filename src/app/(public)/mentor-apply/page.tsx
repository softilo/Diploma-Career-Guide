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
import { Award, ExternalLink, Send } from 'lucide-react';

export default function MentorApplyPage() {
  const { isLoggedIn } = useAuth();
  const [departments, setDepartments] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [departmentId, setDepartmentId] = useState('');
  const [expertise, setExpertise] = useState('');
  const [workSampleUrl, setWorkSampleUrl] = useState('');
  const [motivation, setMotivation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    const depts = await api.getDepartments().catch(() => []);
    setDepartments(depts);
    if (depts.length > 0 && !departmentId) {
      setDepartmentId(depts[0].id);
    }
    if (isLoggedIn) {
      const apps = await api.getMyMentorApplications().catch(() => []);
      setApplications(apps);
    }
  };

  useEffect(() => {
    loadData();
  }, [isLoggedIn]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.applyForMentor({
        departmentId,
        expertise,
        workSampleUrl,
        motivation,
      });
      setSuccessMsg('আপনার মেন্টর আবেদনটি সফলভাবে জমা হয়েছে! ডিপার্টমেন্ট অ্যাডমিন এটি পর্যালোচনা করবেন।');
      setExpertise('');
      setWorkSampleUrl('');
      setMotivation('');
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'আবেদন জমা দিতে সমস্যা হয়েছে');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-5">
        <Badge variant="purple">মেন্টরশিপ প্রোগ্রাম</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          ডিপার্টমেন্ট মেন্টর হিসেবে আবেদন করুন
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          আপনার কাজের নমুনা (Portfolio/GitHub) ও অভিজ্ঞতা জমা দিন। ডিপার্টমেন্ট অ্যাডমিন অনুমোদন করলে
          আপনি শিক্ষার্থীদের প্রজেক্ট রিভিউ ও প্রশ্নের উত্তর দিতে পারবেন।
        </p>
      </div>

      {!isLoggedIn ? (
        <Card className="p-8 text-center space-y-4">
          <Award className="w-12 h-12 text-purple-700 mx-auto" />
          <p className="text-sm text-slate-700 font-medium">
            মেন্টর হিসেবে আবেদন করতে অনুগ্রহ করে আগে আপনার অ্যাকাউন্টে লগইন করুন।
          </p>
          <Link href="/login" className="inline-block">
            <Button variant="primary">লগইন করুন</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-8">
          <Card className="border-slate-200">
            <CardHeader className="bg-slate-50/70 p-5">
              <h2 className="text-lg font-extrabold text-slate-900">নতুন মেন্টর আবেদন ফর্ম</h2>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {successMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                    {successMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-800">ডিপার্টমেন্ট</label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                    required
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="আপনার দক্ষতার ক্ষেত্র (Expertise)"
                  placeholder="যেমন: React, Next.js, Node.js ও REST API"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  required
                />

                <Input
                  label="কাজের নমুনা লিংক (Work Sample / GitHub / Portfolio URL)"
                  type="url"
                  placeholder="https://github.com/your-username"
                  value={workSampleUrl}
                  onChange={(e) => setWorkSampleUrl(e.target.value)}
                  required
                />

                <Textarea
                  label="কেন মেন্টর হতে চান এবং কীভাবে সাহায্য করবেন?"
                  placeholder="আপনার ডিপ্লোমা বা ইন্ডাস্ট্রি অভিজ্ঞতা সংক্ষেপে লিখুন..."
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  rows={4}
                  required
                />

                <div className="flex justify-end">
                  <Button type="submit" variant="primary" isLoading={isSubmitting}>
                    <Send className="w-4 h-4 mr-1.5" />
                    <span>আবেদন জমা দিন</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {applications.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">আমার পূর্ববর্তী আবেদনসমূহ</h2>
              {applications.map((app) => (
                <Card key={app.id} className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                      {app.status === 'APPROVED'
                        ? 'অনুমোদিত (APPROVED)'
                        : app.status === 'REJECTED'
                          ? 'বাতিল (REJECTED)'
                          : 'রিভিউয়ের জন্য অপেক্ষমাণ'}
                    </Badge>
                  </div>
                  <div className="text-sm font-bold text-slate-900">দক্ষতা: {app.expertise}</div>
                  <a
                    href={app.workSampleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs font-bold text-purple-700 hover:underline"
                  >
                    <span>কাজের নমুনা দেখুন</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {app.decisionNotes && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <strong>অ্যাডমিনের মন্তব্য:</strong> {app.decisionNotes}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
