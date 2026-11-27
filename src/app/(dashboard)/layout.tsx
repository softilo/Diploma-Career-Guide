'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderGit2,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Users,
  X,
} from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: 'প্ল্যাটফর্ম অ্যাডমিন',
  DEPARTMENT_ADMIN: 'ডিপার্টমেন্ট অ্যাডমিন',
  MENTOR: 'ডিপার্টমেন্ট মেন্টর',
  MODERATOR: 'কমিউনিটি মডারেটর',
  STUDENT: 'শিক্ষার্থী',
};

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'revisions';
  const {
    user,
    isLoggedIn,
    isStaff,
    isPlatformAdmin,
    isDeptAdmin,
    isMentor,
    isModerator,
    logout,
  } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isLoggedIn) {
      setUnreadCount(0);
      return;
    }
    api
      .getNotifications()
      .then((res) => setUnreadCount(res.unreadCount || 0))
      .catch(() => {});
  }, [isLoggedIn, pathname]);

  const userRoleKey =
    user?.globalRole === 'PLATFORM_ADMIN'
      ? 'PLATFORM_ADMIN'
      : user?.memberships?.[0]?.role || 'STUDENT';

  const studentNav = [
    { href: '/plan', label: 'আমার লার্নিং প্ল্যান', icon: CheckCircle2 },
    { href: '/submissions', label: 'প্রজেক্ট সাবমিশন ও রিভিউ', icon: FolderGit2 },
    { href: '/my-portfolio', label: 'আমার পাবলিক পোর্টফোলিও (V4)', icon: Award },
    { href: '/notifications', label: 'নোটিফিকেশন ইনবক্স', icon: Bell, badge: unreadCount },
    { href: '/mentor-apply', label: 'মেন্টর হিসেবে আবেদন', icon: Award },
  ];

  const staffNav = [
    { tab: 'revisions', label: 'গাইড পাবলিশিং কিউ', icon: FileText, show: true },
    {
      tab: 'submissions',
      label: 'প্রজেক্ট সাবমিশন রিভিউ',
      icon: FolderGit2,
      show: isMentor() || isDeptAdmin() || isPlatformAdmin,
    },
    { tab: 'questions', label: 'প্রশ্ন ট্রিয়াজ ও উত্তর', icon: MessageSquare, show: true },
    {
      tab: 'applications',
      label: 'মেন্টর আবেদন যাচাই',
      icon: Award,
      show: isDeptAdmin() || isPlatformAdmin,
    },
    {
      tab: 'reports',
      label: 'রিপোর্ট ও মডারেশন লগ',
      icon: AlertTriangle,
      show: isModerator() || isDeptAdmin() || isPlatformAdmin,
    },
    { tab: 'metrics', label: 'কোয়ালিটি মেট্রিক্স (V3)', icon: BarChart3, show: true },
    {
      tab: 'onboarding',
      label: 'ডিপার্টমেন্ট অনবোর্ডিং ও লঞ্চ',
      icon: Building2,
      show: isDeptAdmin() || isPlatformAdmin,
    },
    { tab: 'escalations', label: 'প্ল্যাটফর্ম এসকালেশন', icon: AlertOctagon, show: true },
    {
      tab: 'staff',
      label: 'স্টাফ ও মেন্টর টিম',
      icon: Users,
      show: isDeptAdmin() || isPlatformAdmin,
    },
  ].filter((item) => item.show);

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
      {/* Sidebar Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <Link href="/plan" className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-700 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">
            DCG
          </div>
          <div>
            <span className="text-sm font-extrabold text-slate-900 block leading-tight">
              DCG ড্যাশবোর্ড
            </span>
            <span className="text-[11px] font-semibold text-purple-700 block">
              {ROLE_LABELS[userRoleKey] || 'শিক্ষার্থী প্যানেল'}
            </span>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="সাইডবার বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Staff Operations Section */}
        {isStaff && (
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
              স্টাফ ও ডিপার্টমেন্ট অপারেশনস
            </div>
            {staffNav.map((item) => {
              const isActive = pathname === '/staff' && currentTab === item.tab;
              return (
                <Link
                  key={item.tab}
                  href={`/staff?tab=${item.tab}`}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-purple-50 hover:text-purple-800'
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-purple-700'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}

        {/* Student Learning Section */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
            লার্নিং ও প্রজেক্ট ওয়ার্কস্পেস
          </div>
          {studentNav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-purple-50 text-purple-800 ring-1 ring-purple-200 font-bold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center space-x-2.5 truncate">
                  <item.icon className="w-4 h-4 text-purple-700 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="px-2 py-0.5 rounded-full bg-purple-700 text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>

        {/* Public Site Shortcuts */}
        <div className="space-y-1 pt-2 border-t border-slate-100">
          <div className="px-3 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
            পাবলিক পোর্টাল
          </div>
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <span className="flex items-center space-x-2.5">
              <Home className="w-4 h-4 text-slate-500" />
              <span>হোম ও ক্যারিয়ার গাইড</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link
            href="/compare"
            className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span>ট্র্যাক তুলনা করুন</span>
          </Link>
          <Link
            href="/community"
            className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <MessageSquare className="w-4 h-4 text-slate-500" />
            <span>পাবলিক কমিউনিটি Q&A</span>
          </Link>
        </div>
      </div>

      {/* Sidebar User Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/80 shrink-0">
        {isLoggedIn && user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">{user.name}</div>
                <div className="text-[11px] font-semibold text-purple-700 truncate">
                  {ROLE_LABELS[userRoleKey] || userRoleKey}
                </div>
              </div>
            </div>
            <button
              onClick={() => logout()}
              title="লগআউট করুন"
              className="cursor-pointer p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="block w-full text-center py-2 px-3 rounded-xl bg-purple-700 text-white text-xs font-bold hover:bg-purple-800"
          >
            লগইন করুন
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Dashboard Topbar (NO public navbar!) */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="মেনু খুলুন"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2 truncate">
              <span className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {pathname.startsWith('/staff')
                  ? 'স্টাফ ও ডিপার্টমেন্ট অপারেশনস'
                  : pathname.startsWith('/submissions')
                    ? 'প্রজেক্ট সাবমিশন ও মেন্টর ফিডব্যাক'
                    : pathname.startsWith('/notifications')
                      ? 'নোটিফিকেশন ইনবক্স'
                      : 'আমার লার্নিং প্ল্যান'}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 shrink-0">
            <Link
              href="/search"
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-800 text-xs font-bold inline-flex items-center space-x-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">গাইড খুঁজুন</span>
            </Link>

            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold hidden sm:inline-flex items-center space-x-1 transition-colors"
            >
              <span>পাবলিক সাইট</span>
              <ExternalLink className="w-3 h-3" />
            </Link>

            {isLoggedIn && (
              <Link
                href="/notifications"
                className="relative p-2 rounded-xl text-slate-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                aria-label="নোটিফিকেশন"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-purple-700 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <Suspense
            fallback={
              <div className="py-16 px-4 text-center text-slate-500 text-sm">
                ড্যাশবোর্ড লোড হচ্ছে...
              </div>
            }
          >
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
