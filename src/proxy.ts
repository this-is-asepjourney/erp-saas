import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function proxy(req: NextRequest) {
  const headersList = await req.headers;
  const hostname = headersList.get('host') || '';
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
  
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only" });
  const url = req.nextUrl.clone();
  
  const subdomain = hostname.replace(`.${rootDomain}`, '');

  // Allow auth routes and public APIs to proceed
  const isPublicApi = url.pathname.startsWith('/api/auth') || url.pathname.startsWith('/api/v1/platform/register') || url.pathname.startsWith('/api/v1/platform/plans');
  if (isPublicApi || url.pathname.startsWith('/login') || url.pathname.startsWith('/register')) {
    return NextResponse.next();
  }

  // If unauthenticated, redirect to login unless on public pages (like pricing)
  const isPublicPage = url.pathname === '/' || url.pathname.startsWith('/pricing');
  if (!token && !isPublicPage) {
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Admin panel
  if (url.pathname.startsWith('/admin') || subdomain === 'admin') {
    if (!token) {
      url.hostname = rootDomain;
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
    // Jika akses via subdomain admin, rewrite ke /admin supaya path file system Next.js terbaca dengan benar
    if (subdomain === 'admin' && !url.pathname.startsWith('/admin')) {
        const rewriteUrl = req.nextUrl.clone();
        rewriteUrl.pathname = `/admin${url.pathname === '/' ? '' : url.pathname}`;
        return NextResponse.rewrite(rewriteUrl);
    }
    return NextResponse.next();
  }

  // Kalau akses root domain
  if (hostname === rootDomain) {
    // Platform Onboarding logic
    if (token && !token.tenant_id && url.pathname !== '/onboarding' && !url.pathname.startsWith('/api') && token.role !== 'super_admin') {
      // User is logged in but has no tenant -> Redirect to onboarding
      url.pathname = '/onboarding';
      return NextResponse.redirect(url);
    }
    
    // Redirect super_admin ke panel admin jika mereka mendarat di halaman utama setelah login
    if (token?.role === 'super_admin' && url.pathname === '/') {
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // Tenant subdomain -> inject tenant slug ke header
  // Validasi: pastikan token.tenant_slug cocok dengan subdomain, kecuali super admin
  if (token && token.role !== 'super_admin' && token.tenant_slug !== subdomain && subdomain !== '') {
    // User mencoba akses tenant orang lain
    url.hostname = rootDomain;
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  res.headers.set('x-tenant-slug', subdomain);
  return res;
}

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'],
};
