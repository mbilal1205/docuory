import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    // Sirf published posts fetch karein
    const posts = await sql`
      SELECT p.id, p.title, p.slug, p.excerpt, p.cover_image, p.created_at, 
             c.name as category_name 
      FROM posts p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.status = 'published'
      ORDER BY p.created_at DESC
    `;
    return NextResponse.json(posts);
  } catch (error) {
    console.error('Blog Fetch Error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}