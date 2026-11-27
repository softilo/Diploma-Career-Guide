import { NextRequest, NextResponse } from 'next/server';

const API_ORIGIN =
  process.env.API_ORIGIN || process.env.BACKEND_URL || 'http://127.0.0.1:5000';

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const endpoint = path.join('/');
  const searchParams = request.nextUrl.search;
  const targetUrl = `${API_ORIGIN}/api/v1/${endpoint}${searchParams}`;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    // Exclude host header to prevent host mismatch
    if (key.toLowerCase() !== 'host') {
      headers.set(key, value);
    }
  });

  const method = request.method;
  let body: BodyInit | undefined = undefined;

  if (method !== 'GET' && method !== 'HEAD') {
    body = await request.arrayBuffer();
  }

  try {
    const upstreamRes = await fetch(targetUrl, {
      method,
      headers,
      body,
      // Do not cache mutations or auth requests
      cache: 'no-store',
    });

    const resHeaders = new Headers();
    upstreamRes.headers.forEach((value, key) => {
      // Forward Set-Cookie and content headers
      resHeaders.set(key, value);
    });

    const responseBody = await upstreamRes.arrayBuffer();
    return new NextResponse(responseBody, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: resHeaders,
    });
  } catch (error) {
    console.error(`[API Proxy Error] Failed to proxy to ${targetUrl}:`, error);
    return NextResponse.json(
      {
        statusCode: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'ব্যাকএন্ড সার্ভিসের সাথে যোগাযোগ করা সম্ভব হচ্ছে না। অনুগ্রহ করে সার্ভার চালু আছে কিনা নিশ্চিত করুন।',
      },
      { status: 503 },
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
export const OPTIONS = handleProxy;
