'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Lock, LogIn, Mail } from 'lucide-react';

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
      <Card className="max-w-md w-full border-slate-200 shadow-md">
        <CardHeader className="text-center space-y-2 pb-6">
          <div className="w-12 h-12 rounded-xl bg-purple-700 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-sm">
            DCG
          </div>
          <h1 className="text-2xl font-bold text-slate-900">লগইন করুন</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            আপনার ক্যারিয়ার প্ল্যান ও মেন্টরশিপ ড্যাশবোর্ডে প্রবেশ করতে সাইন-ইন করুন।
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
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
              <Link href="/register" className="font-bold text-purple-700 hover:text-purple-800">
                নতুন অ্যাকাউন্ট তৈরি করুন
              </Link>
            </div>

            {/* Quick Demo Credentials Guide */}
            <div className="mt-4 pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
              <div className="font-semibold text-slate-700">টেস্টিং ডেমো অ্যাকাউন্টস:</div>
              <div>• অ্যাডমিন: admin@dcg.local / Admin@123456</div>
              <div>• ডিপার্টমেন্ট অ্যাডমিন: deptadmin.cse@dcg.local / DeptAdmin@123456</div>
              <div>• মেন্টর: mentor.cse@dcg.local / Mentor@123456</div>
              <div>• মডারেটর: moderator.cse@dcg.local / Moderator@123456</div>
              <div>• শিক্ষার্থী: student@dcg.local / Student@123456</div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
