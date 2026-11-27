import React, { Suspense } from 'react';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 flex flex-col bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <div className="py-16 px-4 text-center text-slate-500 text-sm">
            তথ্য লোড হচ্ছে...
          </div>
        }
      >
        {children}
      </Suspense>
    </main>
  );
}
