'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await register({ name, email, password });
      router.push('/plan');
    } catch (err: any) {
      setError(err.message || 'নিবন্ধন সম্পন্ন করা সম্ভব হয়নি। তথ্য যাচাই করুন।');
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
          <h1 className="text-2xl font-bold text-slate-900">অ্যাকাউন্ট তৈরি করুন</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            ডিপ্লোমা শিক্ষার্থীদের ক্যারিয়ার প্ল্যাটফর্মে বিনামূল্যে যুক্ত হোন।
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
              label="আপনার পূর্ণ নাম"
              placeholder="যেমন: তানভীর আহমেদ"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="ইমেইল ঠিকানা"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />

            <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
              <UserPlus className="w-4 h-4 mr-1.5" />
              <span>নিবন্ধন সম্পন্ন করুন</span>
            </Button>

            <div className="pt-2 text-center text-xs text-slate-600">
              ইতিমধ্যে অ্যাকাউন্ট আছে?{' '}
              <Link href="/login" className="font-bold text-purple-700 hover:text-purple-800">
                লগইন করুন
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
