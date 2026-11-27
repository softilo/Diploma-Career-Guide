'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import {
  ArrowRight,
  Award,
  Building2,
  ExternalLink,
  FolderGit2,
  ShieldCheck,
} from 'lucide-react';

export default function PublicShowcaseGalleryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api
      .getPublicShowcase()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="purple">V4 ভেরিফাইড কাজের শোকেস</Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          ডিপ্লোমা শিক্ষার্থীদের হাতে-কলমে তৈরি কাজের শোকেস
        </h1>
        <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
          পড়াশোনা চলাকালীনই ডিপ্লোমা শিক্ষার্থীরা যে বাস্তব প্রজেক্টগুলো তৈরি করেছে এবং বিভাগের
          মেন্টরদের কাছ থেকে যাচাই করিয়ে নিয়েছে, সেগুলোর পাবলিক সংগ্রহশালা।
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-56 bg-slate-200/70 rounded-2xl animate-pulse" />
          <div className="h-56 bg-slate-200/70 rounded-2xl animate-pulse" />
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          এখনো কোনো প্রজেক্ট পাবলিক শোকেসে প্রকাশিত হয়নি।
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <Card
              key={item.id}
              className="p-6 flex flex-col justify-between space-y-4 hover:border-purple-300 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="purple">{item.track?.title}</Badge>
                  {item.verifiedByMentor ? (
                    <Badge variant="green">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      <span>মেন্টর যাচাইকৃত</span>
                    </Badge>
                  ) : (
                    <Badge variant="slate">শিক্ষার্থীর কাজ</Badge>
                  )}
                </div>

                <h2 className="text-lg font-extrabold text-slate-900">{item.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {item.notes}
                </p>

                {item.mentorFeedbackExcerpt && (
                  <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 text-xs text-slate-700">
                    <strong className="text-purple-900">
                      মেন্টর রিভিউ ({item.verifiedByMentor?.name || 'মেন্টর'}):
                    </strong>{' '}
                    &ldquo;{item.mentorFeedbackExcerpt}&rdquo;
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Link
                    href={`/portfolio/${item.student?.id}`}
                    className="text-sm font-extrabold text-slate-900 hover:text-purple-700"
                  >
                    {item.student?.name}
                  </Link>
                  {item.student?.instituteName && (
                    <div className="text-[11px] text-slate-500 flex items-center space-x-1">
                      <Building2 className="w-3 h-3 text-purple-700" />
                      <span>
                        {item.student.instituteName}
                        {item.student.semester ? ` • ${item.student.semester}` : ''}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {item.projectUrl && (
                    <a
                      href={item.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center space-x-1"
                    >
                      <span>কোড</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <Link
                    href={`/portfolio/${item.student?.id}`}
                    className="px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold inline-flex items-center space-x-1"
                  >
                    <span>পোর্টফোলিও</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
