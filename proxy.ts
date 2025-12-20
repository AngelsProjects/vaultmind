import { NextRequest, NextResponse } from 'next/server';

/**
 * Rate limiting state (in-memory only)
 * Resets on server restart (by design)
 */
const rateLimitStore = new Map<
  string,
  {
    minuteCount: number;
    minuteWindowStart: number;
    hourCount: number;
    hourWindowStart: number;
  }
>();

/**
 * Get client IP address
 */
function getClientIP(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Check rate limits for IP
 */
function checkRateLimit(ip: string): {
  allowed: boolean;
  resetAt?: number;
  limit?: string;
} {
  const now = Date.now();
  const minuteWindow = 60 * 1000; // 1 minute
  const hourWindow = 60 * 60 * 1000; // 1 hour

  const limits = {
    perMinute: parseInt(process.env.RATE_LIMIT_PER_MINUTE || '10'),
    perHour: parseInt(process.env.RATE_LIMIT_PER_HOUR || '100'),
  };

  let state = rateLimitStore.get(ip);

  // Initialize or reset if windows expired
  if (
    !state ||
    now - state.minuteWindowStart > minuteWindow ||
    now - state.hourWindowStart > hourWindow
  ) {
    state = {
      minuteCount: 0,
      minuteWindowStart: now,
      hourCount: 0,
      hourWindowStart: now,
    };
    rateLimitStore.set(ip, state);
  }

  // Reset minute window if expired
  if (now - state.minuteWindowStart > minuteWindow) {
    state.minuteCount = 0;
    state.minuteWindowStart = now;
  }

  // Reset hour window if expired
  if (now - state.hourWindowStart > hourWindow) {
    state.hourCount = 0;
    state.hourWindowStart = now;
  }

  // Check limits
  if (state.minuteCount >= limits.perMinute) {
    return {
      allowed: false,
      resetAt: state.minuteWindowStart + minuteWindow,
      limit: 'per-minute',
    };
  }

  if (state.hourCount >= limits.perHour) {
    return {
      allowed: false,
      resetAt: state.hourWindowStart + hourWindow,
      limit: 'per-hour',
    };
  }

  // Increment counters
  state.minuteCount++;
  state.hourCount++;

  return { allowed: true };
}

/**
 * Clean up old rate limit entries (runs periodically)
 */
function cleanupRateLimits() {
  const now = Date.now();
  const maxAge = 2 * 60 * 60 * 1000; // 2 hours

  for (const [ip, state] of rateLimitStore.entries()) {
    if (now - state.hourWindowStart > maxAge) {
      rateLimitStore.delete(ip);
    }
  }
}

// Run cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupRateLimits, 5 * 60 * 1000);
}

/**
 * Proxy function (replaces middleware in Next.js 16+)
 */
export function proxy(request: NextRequest) {
  // Only apply to API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const ip = getClientIP(request);
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      const resetDate = rateLimit.resetAt
        ? new Date(rateLimit.resetAt).toISOString()
        : 'soon';

      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          code: 'RATE_LIMIT_EXCEEDED',
          details: `Too many requests. Limit: ${rateLimit.limit}. Try again after ${resetDate}`,
        },
        {
          status: 429,
          headers: {
            'Retry-After': rateLimit.resetAt
              ? Math.ceil((rateLimit.resetAt - Date.now()) / 1000).toString()
              : '60',
          },
        }
      );
    }

    // Enforce request size limit (50KB)
    /* const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 50 * 1024) {
      return NextResponse.json(
        {
          error: 'Request too large',
          code: 'PAYLOAD_TOO_LARGE',
          details: 'Request body must be less than 50KB',
        },
        { status: 413 }
      );
    } */
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
