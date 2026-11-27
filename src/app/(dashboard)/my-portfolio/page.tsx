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
  Award,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Save,
} from 'lucide-react';

export default function MyPortfolioManagePage() {
  const { isLoggedIn } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState('');
  const [instituteName, setInstituteName] = useState('');
  const [semester, setSemester] = useState('');
  const [bio, setBio] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [isPortfolioPublic, setIsPortfolioPublic] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const loadPortfolio = async () => {
    try {
      const data = await api.getMyPortfolio();
      setProfile(data);
      setName(data.name || '');
      setInstituteName(data.instituteName || '');
      setSemester(data.semester || '');
      setBio(data.bio || '');
      setGithubUrl(data.githubUrl || '');
      setIsPortfolioPublic(Boolean(data.isPortfolioPublic));
    } catch (err) {
      console.error('Failed to load portfolio settings:', err);
    }
  };

  useEffect(() => {
    if (isLoggedIn) loadPortfolio();
  }, [isLoggedIn]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMsg('');
    setErrMsg('');
    try {
      await api.updateMyPortfolio({
        name,
        instituteName,
        semester,
        bio,
        githubUrl: githubUrl.trim() || undefined,
        isPortfolioPublic,
      });
      setMsg('আপনার পোর্টফোলিও প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে!');
      await loadPortfolio();
    } catch (err: any) {
      setErrMsg(err.message || 'সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleShowcase = async (sub: any) => {
    try {
      await api.toggleSubmissionShowcase(sub.id, {
        isPublicShowcase: !sub.isPublicShowcase,
      });
      setMsg(
        !sub.isPublicShowcase
          ? 'প্রজেক্টটি আপনার পাবলিক পোর্টফোলিও ও শোকেসে যুক্ত করা হয়েছে!'
          : 'প্রজেক্টটি পাবলিক শোকেস থেকে লুকানো হয়েছে।',
      );
      await loadPortfolio();
    } catch (err: any) {
      setErrMsg(err.message);
    }
  };

  const handleCopyLink = () => {
    if (!profile?.id) return;
    const url = `${window.location.origin}/portfolio/${profile.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isLoggedIn) {
    return (
      <div className="py-16 px-4 text-center space-y-4 max-w-md mx-auto">
        <Award className="w-12 h-12 text-purple-700 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">আমার পাবলিক পোর্টফোলিও</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          নিজের শেয়ারেবল ক্যারিয়ার প্রস্তুতি পোর্টফোলিও সাজাতে লগইন করুন।
        </p>
        <Link href="/login">
          <Button variant="primary">লগইন করুন</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8">
      {/* Header & Shareable Link Banner */}
      <div className="bg-white p-6 rounded-2xl border-2 border-purple-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Badge variant="purple">V4 পাবলিক পোর্টফোলিও</Badge>
            <Badge variant={isPortfolioPublic ? 'green' : 'amber'}>
              {isPortfolioPublic ? 'পাবলিক লিংক সক্রিয়' : 'প্রাইভেট মোড'}
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            আমার ক্যারিয়ার প্রস্তুতি পোর্টফোলিও ও কাজের শোকেস
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            ডিপ্লোমা শেষ করার আগেই আপনার সম্পন্ন করা ধাপ ও মেন্টর-যাচাইকৃত প্রজেক্টের শেয়ারেবল লিংক সিভিতে যুক্ত করুন।
          </p>
        </div>

        {profile?.id && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={handleCopyLink}>
              <Copy className="w-4 h-4 mr-1.5" />
              <span>{copied ? 'লিংক কপি হয়েছে!' : 'শেয়ারেবল লিংক কপি করুন'}</span>
            </Button>
            <Link href={`/portfolio/${profile.id}`} target="_blank">
              <Button size="sm" variant="primary">
                <span>লাইভ পোর্টফোলিও দেখুন</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
          {msg}
        </div>
      )}
      {errMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
          {errMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Details Form */}
        <div className="lg:col-span-5">
          <Card className="border-slate-200">
            <CardHeader className="p-5 bg-slate-50/70">
              <h2 className="text-base font-extrabold text-slate-900">
                পলিটেকনিক ও ব্যক্তিগত তথ্য
              </h2>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <Input
                  label="আপনার নাম"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="পলিটেকনিক ইনস্টিটিউটের নাম"
                  placeholder="যেমন: ঢাকা পলিটেকনিক ইনস্টিটিউট"
                  value={instituteName}
                  onChange={(e) => setInstituteName(e.target.value)}
                />
                <Input
                  label="বর্তমান পর্ব (Semester)"
                  placeholder="যেমন: ৬ষ্ঠ পর্ব (কম্পিউটার টেকনোলজি)"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                />
                <Input
                  label="GitHub বা প্রোফাইল লিংক (ঐচ্ছিক)"
                  type="url"
                  placeholder="https://github.com/username"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
                <Textarea
                  label="সংক্ষিপ্ত ক্যারিয়ার পরিচিতি (Bio)"
                  placeholder="আপনি কোন পেশায় কাজ করতে আগ্রহী এবং কী কী টুলস শিখছেন..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                />

                <label className="flex items-center space-x-2.5 text-xs font-bold text-slate-800 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={isPortfolioPublic}
                    onChange={(e) => setIsPortfolioPublic(e.target.checked)}
                    className="rounded border-slate-300 text-purple-700 h-4 w-4"
                  />
                  <span>আমার পোর্টফোলিও লিংকটি সবার জন্য দৃশ্যমান (Public) রাখুন</span>
                </label>

                <Button type="submit" variant="primary" className="w-full" isLoading={isSaving}>
                  <Save className="w-4 h-4 mr-1.5" />
                  <span>তথ্য সংরক্ষণ করুন</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Select Which Submissions to Showcase Publicly */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <FolderGit2 className="w-5 h-5 text-purple-700" />
              <span>পোর্টফোলিওতে প্রদর্শনের জন্য আপনার কাজ নির্বাচন করুন</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              ডিফল্টভাবে আপনার সকল প্রজেক্ট সাবমিশন প্রাইভেট থাকে। যে কাজগুলো আপনি পাবলিক পোর্টফোলিওতে দেখাতে চান সেগুলো চালু করুন।
            </p>
          </div>

          {!profile?.projectSubmissions || profile.projectSubmissions.length === 0 ? (
            <Card className="p-8 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-600">
                আপনি এখনো কোনো হাতে-কলমে কাজ জমা দেননি।
              </p>
              <Link href="/submissions">
                <Button size="sm" variant="primary">প্রথম প্রজেক্ট জমা দিন</Button>
              </Link>
            </Card>
          ) : (
            profile.projectSubmissions.map((sub: any) => (
              <Card key={sub.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple">{sub.track?.title}</Badge>
                      <Badge variant={sub.status === 'APPROVED' ? 'green' : 'amber'}>
                        {sub.status === 'APPROVED' ? '✓ মেন্টর কর্তৃক অনুমোদিত' : sub.status}
                      </Badge>
                      {sub.isPublicShowcase && (
                        <Badge variant="blue">পাবলিক শোকেসে যুক্ত</Badge>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {sub.title || `${sub.track?.title} — প্র্যাকটিক্যাল প্রজেক্ট (v${sub.currentVersion})`}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {sub.versions?.[0]?.notes}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant={sub.isPublicShowcase ? 'outline' : 'primary'}
                    onClick={() => handleToggleShowcase(sub)}
                  >
                    {sub.isPublicShowcase ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 mr-1.5" />
                        <span>প্রাইভেট করুন</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        <span>পোর্টফোলিওতে দেখান</span>
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
