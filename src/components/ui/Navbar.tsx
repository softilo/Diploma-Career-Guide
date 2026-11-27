'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api/client';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderGit2,
  GitCompare,
  HelpCircle,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: 'প্ল্যাটফর্ম অ্যাডমিন',
  DEPARTMENT_ADMIN: 'ডিপার্টমেন্ট অ্যাডমিন',
  MENTOR: 'ডিপার্টমেন্ট মেন্টর',
  MODERATOR: 'কমিউনিটি মডারেটর',
  STUDENT: 'শিক্ষার্থী',
};

export function Navbar() {
  const pathname = usePathname();
  const DASHBOARD_ROUTES = ['/staff', '/plan', '/submissions', '/notifications', '/my-portfolio'];
  if (DASHBOARD_ROUTES.some((r) => pathname === r || pathname.startsWith(r + '/'))) {
    return null;
  }
  const { user, isLoggedIn, isStaff, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const navLinks = [
    { href: '/', label: 'হোম', icon: Compass },
    { href: '/departments/computer', label: 'কম্পিউটার বিভাগ', icon: BookOpen },
    { href: '/compare', label: 'ট্র্যাক তুলনা', icon: GitCompare },
    { href: '/plan', label: 'আমার প্ল্যান', icon: CheckCircle2 },
    { href: '/submissions', label: 'প্রজেক্ট জমা', icon: FolderGit2 },
    { href: '/showcase', label: 'শিক্ষার্থীদের কাজ', icon: FolderGit2 },
    { href: '/community', label: 'কমিউনিটি Q&A', icon: HelpCircle },
    { href: '/search', label: 'খুঁজুন', icon: Compass },
  ];

  const userRoleKey =
    user?.globalRole === 'PLATFORM_ADMIN'
      ? 'PLATFORM_ADMIN'
      : user?.memberships?.[0]?.role || 'STUDENT';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Brand Logo & Name */}
          <Link
            href="/"
            className="flex items-center space-x-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded-xl py-1 pr-2 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-700 flex items-center justify-center text-white font-extrabold text-sm tracking-wider shadow-xs">
              DCG
            </div>
            <div className="hidden lg:block">
              <span className="text-sm font-extrabold text-slate-900 block leading-tight">
                Diploma Career Guide
              </span>
              <span className="text-[11px] font-semibold text-purple-700 block">
                পলিটেকনিক ক্যারিয়ার কমিউনিটি
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden md:flex items-center space-x-1"
          >
            {navLinks.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                    isActive
                      ? 'bg-purple-50 text-purple-800 ring-1 ring-purple-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {isStaff && (
              <Link
                href="/staff"
                className={`px-2.5 py-2 rounded-xl text-xs lg:text-sm font-semibold flex items-center space-x-1 whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                  pathname.startsWith('/staff')
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-purple-700 bg-purple-50/70 hover:bg-purple-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>স্টাফ ড্যাশবোর্ড</span>
              </Link>
            )}
          </nav>

          {/* Desktop User Profile / Notifications / Auth */}
          <div className="hidden md:flex items-center space-x-2 shrink-0">
            {isLoggedIn && user ? (
              <div className="flex items-center space-x-2.5 border-l border-slate-200 pl-3">
                <Link
                  href="/notifications"
                  title="নোটিফিকেশন ইনবক্স"
                  className="relative p-2 rounded-xl text-slate-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-purple-700 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-700">
                    {ROLE_LABELS[userRoleKey] || userRoleKey}
                  </div>
                </div>

                <button
                  onClick={() => logout()}
                  title="লগআউট করুন"
                  aria-label="লগআউট করুন"
                  className="cursor-pointer p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-3 py-2 text-xs lg:text-sm font-semibold text-slate-700 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-colors"
                >
                  লগইন
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-2 text-xs lg:text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-xs transition-colors"
                >
                  অ্যাকাউন্ট খুলুন
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center space-x-1.5">
            {isLoggedIn && (
              <Link
                href="/notifications"
                className="relative p-2 rounded-xl text-slate-600 hover:bg-purple-50"
                aria-label="নোটিফিকেশন"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-purple-700 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="cursor-pointer p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100"
              aria-label="নেভিগেশন মেনু খুলুন"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-1.5 shadow-lg">
          {navLinks.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive
                    ? 'bg-purple-50 text-purple-800 ring-1 ring-purple-200'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <item.icon className="w-4 h-4 text-purple-700 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <Link
            href="/mentor-apply"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0" />
            <span>মেন্টর আবেদন</span>
          </Link>

          {isStaff && (
            <Link
              href="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-purple-800 bg-purple-50 border border-purple-200"
            >
              <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0" />
              <span>স্টাফ ড্যাশবোর্ড</span>
            </Link>
          )}

          <div className="pt-4 mt-2 border-t border-slate-200">
            {isLoggedIn && user ? (
              <div className="space-y-3">
                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-sm font-bold text-slate-900">{user.name}</div>
                  <div className="text-xs text-slate-500">{user.email}</div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="cursor-pointer w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200"
                >
                  <LogOut className="w-4 h-4" />
                  <span>লগআউট করুন</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  লগইন
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 shadow-xs"
                >
                  অ্যাকাউন্ট খুলুন
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
