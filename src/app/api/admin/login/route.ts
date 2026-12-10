import { NextResponse } from 'next/server';
import { SignJWT } from 'jose';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // 🔥 DEBUG LOGS - Server terminal mein dikhega
    console.log('--- Login Attempt ---');
    console.log('Received Email:', JSON.stringify(email));
    console.log('Received Password:', JSON.stringify(password));
    console.log('Env Email:', JSON.stringify(process.env.ADMIN_EMAIL));
    console.log('Env Password:', JSON.stringify(process.env.ADMIN_PASSWORD));
    console.log('Env Email Type:', typeof process.env.ADMIN_EMAIL);
    console.log('Env Password Type:', typeof process.env.ADMIN_PASSWORD);
    console.log('---------------------');

    const validEmail = process.env.ADMIN_EMAIL;
    const validPassword = process.env.ADMIN_PASSWORD;

    // Check if env variables exist
    if (!validEmail || !validPassword) {
      return NextResponse.json({ 
        error: 'Server config missing: ADMIN_EMAIL or ADMIN_PASSWORD not set in .env.local' 
      }, { status: 500 });
    }

    if (email !== validEmail || password !== validPassword) {
      return NextResponse.json({ 
        error: `Invalid credentials. Received email: ${email}` 
      }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const token = await new SignJWT({ role: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(secret);

    const response = NextResponse.json({ success: true }, { status: 200 });
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}