import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api/client';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Code2,
  DollarSign,
  GraduationCap,
  Network,
  Smartphone,
  Users,
  Wrench,
} from 'lucide-react';

export function generateStaticParams() {
  return [{ slug: 'computer' }];
}

export default async function DepartmentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let dept;
  try {
    dept = await api.getDepartment(slug);
  } catch (error) {
    console.error(`Department '${slug}' not found:`, error);
    notFound();
  }

  const trackIcons: Record<string, any> = {
    'web-development': Code2,
    'app-development': Smartphone,
    networking: Network,
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
      {/* Department Header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purple">{dept.code}</Badge>
          <span className="text-xs text-slate-500 font-medium">BTEB ডিপ্লোমা ইঞ্জিনিয়ারিং কারিকুলাম</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {dept.name}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          {dept.description ||
            'বাংলাদেশ কারিগরি শিক্ষা বোর্ডের অধীনে এই ডিপার্টমেন্টের শিক্ষার্থীদের জন্য প্র্যাকটিক্যাল গাইডলাইন ও রোডম্যাপ।'}
        </p>

        <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
          <div className="flex items-center space-x-1.5">
            <BookOpen className="w-4 h-4 text-purple-700" />
            <span>মোট ক্যারিয়ার ট্র্যাক: {dept.tracks.length}টি</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Users className="w-4 h-4 text-purple-700" />
            <span>অ্যাক্টিভ মেন্টর ও স্টাফ: {dept.memberships?.length || 0} জন</span>
          </div>
        </div>
      </div>

      {/* Tracks Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            উপলব্ধ ক্যারিয়ার ট্র্যাকসমূহ
          </h2>
          <Link
            href="/compare"
            className="text-xs sm:text-sm font-semibold text-purple-700 hover:text-purple-900"
          >
            ট্র্যাকগুলোর তুলনা দেখুন &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dept.tracks.map((track) => {
            const Icon = trackIcons[track.slug] || Code2;
            return (
              <Card key={track.id} className="flex flex-col hover:border-purple-300 transition-all">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    {track.salaryRange && (
                      <Badge variant="green" className="text-[11px]">
                        {track.salaryRange.split('/')[0]}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{track.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{track.summary}</p>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-3 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Briefcase className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>দৈনন্দিন কাজ:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs">{track.dailyWork}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Users className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>এন্ট্রি পদবী:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs font-medium">{track.entryRole}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                      <Wrench className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>প্রয়োজনীয় টুলস:</span>
                    </div>
                    <p className="text-slate-600 pl-5 text-xs">{track.requiredTools}</p>
                  </div>
                </CardContent>

                <CardFooter className="pt-2">
                  <Link
                    href={`/departments/${dept.slug}/tracks/${track.slug}`}
                    className="w-full py-2.5 px-4 rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs sm:text-sm flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                  >
                    <span>গাইড ও রোডম্যাপ দেখুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Department Staff & Mentors */}
      {dept.memberships && dept.memberships.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            ডিপার্টমেন্ট মেন্টর ও সমন্বয়কারী টিম
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {dept.memberships.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={m.role === 'MENTOR' ? 'purple' : 'slate'} className="text-[10px]">
                      {m.role === 'MENTOR'
                        ? 'মেন্টর'
                        : m.role === 'DEPARTMENT_ADMIN'
                          ? 'ডিপার্টমেন্ট অ্যাডমিন'
                          : 'মডারেটর'}
                    </Badge>
                  </div>
                  <div className="font-bold text-slate-900 text-sm">{m.user.name}</div>
                  {m.expertise && (
                    <div className="text-xs text-purple-700 font-medium mt-0.5">
                      দক্ষতা: {m.expertise}
                    </div>
                  )}
                  {m.user.bio && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.user.bio}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
