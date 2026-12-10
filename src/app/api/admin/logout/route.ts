import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true });
  // Cookie delete kar dein
  response.cookies.delete('admin_token');
  return response;
}