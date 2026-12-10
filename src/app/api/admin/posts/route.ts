import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const posts = await sql`SELECT p.*, c.name as category_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC`;
    return NextResponse.json(posts);
  } catch (error) { return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 }); }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, slug, excerpt, content, cover_image, status, category_id, seo_title, seo_description, custom_fields, tags } = body;

    if (!title || !slug || !content) return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });

    // 1. Insert Post
    const result = await sql`
      INSERT INTO posts (title, slug, excerpt, content, cover_image, status, category_id, seo_title, seo_description, custom_fields, published_at)
      VALUES (${title}, ${slug}, ${excerpt || null}, ${content}, ${cover_image || null}, ${status || 'draft'}, ${category_id || null}, ${seo_title || title}, ${seo_description || excerpt || null}, ${JSON.stringify(custom_fields || {})}, ${status === 'published' ? new Date().toISOString() : null})
      RETURNING id
    `;
    
    const postId = result[0].id;

    // 2. Handle Tags (Agar tags aaye hain)
    if (tags && tags.trim() !== "") {
      const tagList = tags.split(',').map((t: string) => t.trim()).filter(Boolean);
      
      for (const tagName of tagList) {
        const tagSlug = tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        
        // Insert tag if not exists
        const tagResult = await sql`
          INSERT INTO tags (name, slug) VALUES (${tagName}, ${tagSlug})
          ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
          RETURNING id
        `;
        
        const tagId = tagResult[0].id;
        
        // Link tag to post
        await sql`INSERT INTO post_tags (post_id, tag_id) VALUES (${postId}, ${tagId}) ON CONFLICT DO NOTHING`;
      }
    }

    return NextResponse.json({ success: true, id: postId }, { status: 201 });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}