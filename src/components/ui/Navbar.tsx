'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { user, isLoggedIn, isStaff, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'হোম', icon: Compass },
    { href: '/departments/computer', label: 'কম্পিউটার বিভাগ', icon: BookOpen },
    { href: '/compare', label: 'ট্র্যাক তুলনা', icon: CheckCircle2 },
    { href: '/plan', label: 'আমার প্ল্যান', icon: CheckCircle2 },
    { href: '/community', label: 'কমিউনিটি Q&A', icon: HelpCircle },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <Link
              href="/"
              className="flex items-center space-x-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 rounded-lg p-1"
            >
              <div className="w-9 h-9 rounded-lg bg-purple-700 flex items-center justify-center text-white font-bold text-lg tracking-wider shadow-sm">
                DCG
              </div>
              <div className="hidden sm:block">
                <span className="text-lg font-bold text-slate-900 tracking-tight block leading-tight">
                  Diploma Career Guide
                </span>
                <span className="text-[11px] font-medium text-purple-700 block -mt-0.5">
                  পলিটেকনিক ক্যারিয়ার কমিউনিটি
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                    isActive
                      ? 'bg-purple-50 text-purple-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {isStaff && (
              <Link
                href="/staff"
                className={`px-3 py-2 rounded-md text-sm font-semibold flex items-center space-x-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                  pathname.startsWith('/staff')
                    ? 'bg-purple-700 text-white shadow-sm'
                    : 'text-purple-700 hover:bg-purple-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4 mr-1 inline" />
                <span>স্টাফ ড্যাশবোর্ড</span>
              </Link>
            )}
          </nav>

          {/* User Profile / Auth Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {isLoggedIn && user ? (
              <div className="flex items-center space-x-3 border-l border-slate-200 pl-4">
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-purple-700 capitalize">
                    {user.globalRole === 'PLATFORM_ADMIN'
                      ? 'অ্যাডমিন'
                      : user.memberships[0]?.role || 'শিক্ষার্থী'}
                  </div>
                </div>
                <button
                  onClick={() => logout()}
                  title="লগআউট"
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
                >
                  লগইন
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-lg shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
                >
                  অ্যাকাউন্ট খুলুন
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-base font-medium text-slate-800 hover:bg-purple-50 hover:text-purple-700"
            >
              <item.icon className="w-5 h-5 text-purple-700" />
              <span>{item.label}</span>
            </Link>
          ))}

          {isStaff && (
            <Link
              href="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-base font-semibold text-purple-800 bg-purple-50"
            >
              <ShieldCheck className="w-5 h-5 text-purple-700" />
              <span>স্টাফ ড্যাশবোর্ড</span>
            </Link>
          )}

          <div className="pt-4 border-t border-slate-200">
            {isLoggedIn && user ? (
              <div className="space-y-3">
                <div className="px-3">
                  <div className="text-sm font-semibold text-slate-900">{user.name}</div>
                  <div className="text-xs text-purple-700">{user.email}</div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100"
                >
                  <LogOut className="w-4 h-4" />
                  <span>লগআউট করুন</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  লগইন
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-purple-700 hover:bg-purple-800 shadow-sm"
                >
                  রেজিস্ট্রেশন
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
