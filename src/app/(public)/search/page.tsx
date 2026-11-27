'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ArrowRight, BookOpen, MessageSquare, Search } from 'lucide-react';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [departmentSlug, setDepartmentSlug] = useState('');
  const [departments, setDepartments] = useState<any[]>([]);
  const [results, setResults] = useState<{
    tracks: any[];
    guides: any[];
    questions: any[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    api.getDepartments().then(setDepartments).catch(() => {});
    if (initialQ) {
      runSearch(initialQ, '');
    }
  }, []);

  const runSearch = async (q: string, dept: string) => {
    if (!q.trim()) return;
    setIsLoading(true);
    try {
      const res = await api.searchPublished(q.trim(), dept || undefined);
      setResults(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, departmentSlug);
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <Badge variant="purple">ক্রস-ডিপার্টমেন্ট সার্চ</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          প্রকাশিত গাইড, ট্র্যাক ও প্রশ্ন খুঁজুন
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          সকল প্রকাশিত ডিপার্টমেন্টের রোডম্যাপ, প্র্যাকটিক্যাল টাস্ক এবং প্রশ্নোত্তর থেকে মুহূর্তেই খুঁজে নিন। (কোনো অপ্রকাশিত ড্রাফট এখানে দেখানো হয় না)
        </p>
      </div>

      <Card className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-6">
            <Input
              label="কী খুঁজতে চান?"
              placeholder="যেমন: React, Flutter, VLAN, Portfolio..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-4 space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800">ডিপার্টমেন্ট</label>
            <select
              value={departmentSlug}
              onChange={(e) => setDepartmentSlug(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">সকল প্রকাশিত ডিপার্টমেন্ট</option>
              {departments.map((d) => (
                <option key={d.id} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
              <Search className="w-4 h-4 mr-1" />
              <span>খুঁজুন</span>
            </Button>
          </div>
        </form>
      </Card>

      {results && (
        <div className="space-y-8">
          {/* Published Tracks */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-purple-700" />
              <span>প্রকাশিত ট্র্যাক ও গাইড ({results.tracks.length + results.guides.length})</span>
            </h2>
            {results.tracks.length === 0 && results.guides.length === 0 ? (
              <p className="text-xs text-slate-500">কোনো প্রকাশিত ট্র্যাক বা গাইড পাওয়া যায়নি।</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.tracks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/departments/${t.department.slug}/tracks/${t.slug}`}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 transition-all space-y-2"
                  >
                    <Badge variant="purple">{t.department.name}</Badge>
                    <div className="font-extrabold text-slate-900">{t.title}</div>
                    <p className="text-xs text-slate-600 line-clamp-2">{t.summary}</p>
                    <div className="text-xs font-bold text-purple-700 inline-flex items-center">
                      <span>গাইড দেখুন</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Published Questions */}
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-purple-700" />
              <span>কমিউনিটি প্রশ্নোত্তর ({results.questions.length})</span>
            </h2>
            {results.questions.length === 0 ? (
              <p className="text-xs text-slate-500">কোনো প্রশ্ন পাওয়া যায়নি।</p>
            ) : (
              <div className="space-y-3">
                {results.questions.map((q) => (
                  <Link
                    key={q.id}
                    href={`/departments/${q.department.slug}/tracks/${q.track.slug}#question-${q.id}`}
                    className="block p-4 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 transition-all space-y-1.5"
                  >
                    <div className="flex items-center space-x-2">
                      <Badge variant="purple">{q.department.name}</Badge>
                      <Badge variant="slate">{q.track.title}</Badge>
                    </div>
                    <div className="font-extrabold text-slate-900">{q.title}</div>
                    <p className="text-xs text-slate-600 line-clamp-2">{q.body}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
