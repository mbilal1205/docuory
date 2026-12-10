import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value;
  const isLoginPage = req.nextUrl.pathname === '/admin/login';

  // Agar token nahi hai aur user admin page par jana chahta hai
  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  // Agar token hai, to verify karein
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      await jwtVerify(token, secret);
      
      // Agar user login hai aur login page par jana chahta hai, to dashboard par bhej dein
      if (isLoginPage) {
        return NextResponse.redirect(new URL('/admin', req.url));
      }
    } catch (error) {
      // Token invalid hai, to login page par bhej dein
      if (!isLoginPage) {
        return NextResponse.redirect(new URL('/admin/login', req.url));
      }
    }
  }

  return NextResponse.next();
}

// Ye middleware sirf /admin routes par chalega
export const config = {
  matcher: ['/admin/:path*'],
};