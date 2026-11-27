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
  GitCompare,
  Network,
  Smartphone,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';

export function generateStaticParams() {
  return [{ slug: 'computer' }];
}

function formatSalaryBadge(salaryRange?: string | null) {
  if (!salaryRange) return 'আলোচনা সাপেক্ষে';
  return salaryRange.split('(')[0].trim();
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
      {/* Department Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purple">{dept.code}</Badge>
          <Badge variant="slate">BTEB ডিপ্লোমা ইন ইঞ্জিনিয়ারিং</Badge>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              {dept.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              {dept.description ||
                'বাংলাদেশ কারিগরি শিক্ষা বোর্ডের অধীনে এই ডিপার্টমেন্টের শিক্ষার্থীদের জন্য প্র্যাকটিক্যাল ক্যারিয়ার গাইডলাইন ও রোডম্যাপ।'}
            </p>
          </div>
          <Link
            href="/compare"
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-bold inline-flex items-center space-x-1.5 transition-colors shrink-0 shadow-2xs"
          >
            <GitCompare className="w-4 h-4" />
            <span>ট্র্যাকগুলোর তুলনা দেখুন</span>
          </Link>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-6 text-xs font-bold text-slate-700">
          <div className="flex items-center space-x-1.5">
            <BookOpen className="w-4 h-4 text-purple-700" />
            <span>মোট ক্যারিয়ার ট্র্যাক: {dept.tracks.length}টি</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Users className="w-4 h-4 text-purple-700" />
            <span>ডিপার্টমেন্ট মেন্টর ও স্টাফ: {dept.memberships?.length || 0} জন</span>
          </div>
        </div>
      </div>

      {/* Tracks Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            উপলব্ধ ক্যারিয়ার ট্র্যাকসমূহ ({dept.tracks.length})
          </h2>
          <Link
            href="/compare"
            className="text-xs sm:text-sm font-bold text-purple-700 hover:text-purple-900"
          >
            পাশাপাশি তুলনা করুন &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {dept.tracks.map((track) => {
            const Icon = trackIcons[track.slug] || Code2;
            const toolsList = (track.requiredTools || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <Card
                key={track.id}
                className="flex flex-col justify-between hover:border-purple-300 hover:shadow-md transition-all"
              >
                <div>
                  <CardHeader className="space-y-3 pb-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="green" className="text-xs font-bold">
                        {formatSalaryBadge(track.salaryRange)}
                      </Badge>
                    </div>
                    <div className="min-h-[4.5rem]">
                      <h3 className="text-lg font-extrabold text-slate-900">{track.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {track.summary}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3.5 text-xs sm:text-sm pt-4">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Briefcase className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>দৈনন্দিন কাজ:</span>
                      </div>
                      <p className="text-slate-700 pl-5 text-xs leading-relaxed">{track.dailyWork}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-purple-50/40 border border-purple-100 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Users className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>এন্ট্রি পদবী:</span>
                      </div>
                      <p className="text-purple-950 pl-5 text-xs font-bold">{track.entryRole}</p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-1.5 font-bold text-slate-800 text-xs">
                        <Wrench className="w-4 h-4 text-purple-700 shrink-0" />
                        <span>প্রয়োজনীয় টুলস:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pl-5">
                        {toolsList.map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-3">
                  <Link
                    href={`/departments/${dept.slug}/tracks/${track.slug}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-1.5 transition-colors shadow-2xs"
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

      {/* Department Staff & Mentors with Public Profile Links */}
      {dept.memberships && dept.memberships.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-xl font-extrabold text-slate-900">
              ডিপার্টমেন্ট মেন্টর ও সমন্বয়কারী টিম
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              যে কোনো মেন্টরের নামের উপর ক্লিক করে তাঁর দক্ষতা, প্রকাশিত গাইড এবং কমিউনিটি অবদান দেখুন।
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {dept.memberships.map((m) => (
              <Link
                key={m.id}
                href={`/mentors/${m.user.id}`}
                className="group p-5 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-full bg-purple-100 border border-purple-200 text-purple-800 font-extrabold text-sm flex items-center justify-center">
                      {m.user.name.charAt(0)}
                    </div>
                    <Badge variant={m.role === 'MENTOR' ? 'purple' : 'slate'}>
                      {m.role === 'MENTOR'
                        ? 'ডিপার্টমেন্ট মেন্টর'
                        : m.role === 'DEPARTMENT_ADMIN'
                          ? 'ডিপার্টমেন্ট অ্যাডমিন'
                          : 'কমিউনিটি মডারেটর'}
                    </Badge>
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 group-hover:text-purple-700 text-base transition-colors">
                      {m.user.name}
                    </div>
                    {m.expertise && (
                      <div className="text-xs text-purple-700 font-semibold mt-0.5">
                        বিশেষজ্ঞতা: {m.expertise}
                      </div>
                    )}
                  </div>
                  {m.user.bio && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {m.user.bio}
                    </p>
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100 text-xs font-bold text-purple-700 flex items-center justify-between">
                  <span>পাবলিক প্রোফাইল ও অবদান দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
