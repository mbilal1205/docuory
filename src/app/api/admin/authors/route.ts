import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const authors = await sql`SELECT * FROM authors ORDER BY name ASC`;
    return NextResponse.json(authors);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch authors' }, { status: 500 });
  }
}