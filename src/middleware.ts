import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { method, url, headers } = request;
  const userAgent = headers.get('user-agent') || 'Unknown';
  const timestamp = new Date().toISOString();

  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${method} ${url} - User-Agent: ${userAgent}`);

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
