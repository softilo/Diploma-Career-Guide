'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRight, Bell, CheckCheck } from 'lucide-react';

export default function NotificationsPage() {
  const { isLoggedIn } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.getNotifications();
      setItems(res.items || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadNotifications();
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn]);

  const handleMarkRead = async (id: string) => {
    await api.markNotificationRead(id);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    await loadNotifications();
  };

  if (!isLoggedIn) {
    return (
      <div className="py-16 px-4 text-center space-y-4 max-w-md mx-auto">
        <Bell className="w-12 h-12 text-purple-700 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">নোটিফিকেশন ইনবক্স</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          আপনার প্রজেক্ট ফিডব্যাক ও মেন্টর আবেদনের নোটিফিকেশন দেখতে লগইন করুন।
        </p>
        <Link href="/login" className="inline-block">
          <Button variant="primary">লগইন করুন</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-purple-700 font-bold text-xs mb-1">
            <Bell className="w-4 h-4" />
            <span>ইন-অ্যাপ নোটিফিকেশন ও ফিডব্যাক ইনবক্স</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            নোটিফিকেশন ({unreadCount}টি অপঠিত)
          </h1>
        </div>
        {unreadCount > 0 && (
          <Button size="sm" variant="outline" onClick={handleMarkAllRead}>
            <CheckCheck className="w-4 h-4 mr-1.5" />
            <span>সবগুলো পঠিত হিসেবে চিহ্নিত করুন</span>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <div className="h-20 bg-slate-200/70 rounded-2xl animate-pulse" />
          <div className="h-20 bg-slate-200/70 rounded-2xl animate-pulse" />
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          আপনার এখনো কোনো নোটিফিকেশন আসেনি।
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.isRead
                  ? 'bg-white border-slate-200'
                  : 'bg-purple-50/70 border-purple-300 shadow-2xs'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  {!n.isRead && <Badge variant="purple">নতুন</Badge>}
                  <span className="text-xs text-slate-400">
                    {new Date(n.createdAt).toLocaleString('bn-BD')}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{n.title}</h3>
                <p className="text-xs sm:text-sm text-slate-700">{n.body}</p>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                {!n.isRead && (
                  <Button size="sm" variant="ghost" onClick={() => handleMarkRead(n.id)}>
                    পঠিত
                  </Button>
                )}
                <Link
                  href={n.linkUrl || '/plan'}
                  onClick={() => {
                    if (!n.isRead) handleMarkRead(n.id);
                  }}
                >
                  <Button size="sm" variant="primary">
                    <span>বিস্তারিত দেখুন</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
