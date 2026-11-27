'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { LogIn } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'শিক্ষার্থী', email: 'student@dcg.local', pass: 'Student@123456' },
  { label: 'মেন্টর', email: 'mentor.cse@dcg.local', pass: 'Mentor@123456' },
  { label: 'ডিপার্টমেন্ট অ্যাডমিন', email: 'deptadmin.cse@dcg.local', pass: 'DeptAdmin@123456' },
  { label: 'মডারেটর', email: 'moderator.cse@dcg.local', pass: 'Moderator@123456' },
  { label: 'প্ল্যাটফর্ম অ্যাডমিন', email: 'admin@dcg.local', pass: 'Admin@123456' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login({ email, password });
      router.push('/plan');
    } catch (err: any) {
      setError(err.message || 'লগইন ব্যর্থ হয়েছে। ইমেইল ও পাসওয়ার্ড যাচাই করুন।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full border-slate-200 shadow-sm">
        <CardHeader className="text-center space-y-2 pb-5">
          <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white font-extrabold text-xl flex items-center justify-center mx-auto shadow-xs">
            DCG
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">অ্যাকাউন্টে লগইন করুন</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            আপনার ক্যারিয়ার প্ল্যান ও মেন্টরশিপ ড্যাশবোর্ডে প্রবেশ করুন।
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <Input
              label="ইমেইল ঠিকানা"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="পাসওয়ার্ড"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
              <LogIn className="w-4 h-4 mr-1.5" />
              <span>লগইন করুন</span>
            </Button>

            <div className="pt-2 text-center text-xs text-slate-600">
              অ্যাকাউন্ট নেই?{' '}
              <Link href="/register" className="font-extrabold text-purple-700 hover:text-purple-900">
                নতুন অ্যাকাউন্ট তৈরি করুন
              </Link>
            </div>

            {/* 1-Click Quick Fill Demo Credentials */}
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700">
                ১-ক্লিকে ডেমো অ্যাকাউন্ট নির্বাচন করুন:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                    }}
                    className="cursor-pointer px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 text-[11px] font-semibold transition-colors"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
