import { notFound } from 'next/navigation';
import { api } from '@/lib/api/client';
import { TrackGuideClient } from './track-guide-client';

export function generateStaticParams() {
  return [
    { slug: 'computer', trackSlug: 'web-development' },
    { slug: 'computer', trackSlug: 'app-development' },
    { slug: 'computer', trackSlug: 'networking' },
  ];
}

export default async function TrackGuidePage({
  params,
}: {
  params: Promise<{ slug: string; trackSlug: string }>;
}) {
  const { slug, trackSlug } = await params;
  let trackData;
  try {
    trackData = await api.getTrackGuide(slug, trackSlug);
  } catch (error) {
    console.error(`Track '${trackSlug}' in department '${slug}' not found:`, error);
    notFound();
  }

  return <TrackGuideClient track={trackData} deptSlug={slug} />;
}
