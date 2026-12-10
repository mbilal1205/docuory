import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { createHash } from 'crypto';

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    
    // Visitor Hash banayein (IP + User Agent)
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';
    const visitorHash = createHash('sha256').update(ip + userAgent).digest('hex');

    // Post ID nikalein
    const postResult = await sql`SELECT id FROM posts WHERE slug = ${slug} AND status = 'published' LIMIT 1`;
    if (postResult.length === 0) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const postId = postResult[0].id;

    // Like insert karne ki koshish karein
    const insertResult = await sql`
      INSERT INTO likes (post_id, visitor_hash) 
      VALUES (${postId}, ${visitorHash})
      ON CONFLICT (post_id, visitor_hash) DO NOTHING
      RETURNING id
    `;

    if (insertResult.length === 0) {
      return NextResponse.json({ error: 'You have already liked this post' }, { status: 400 });
    }

    // Likes count update karein
    await sql`UPDATE posts SET likes = COALESCE(likes, 0) + 1 WHERE id = ${postId}`;

    const updatedPost = await sql`SELECT likes FROM posts WHERE id = ${postId}`;
    return NextResponse.json({ likes: updatedPost[0].likes });

  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}