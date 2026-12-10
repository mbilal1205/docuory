"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadCloud, Loader2, Save, Plus, Trash2 } from "lucide-react";

export default function NewPostPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [authors, setAuthors] = useState<any[]>([]);
  
  // Basic Data
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [tags, setTags] = useState("");

  // SEO Data
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");

  // Custom Fields
  const [shortAnswer, setShortAnswer] = useState("");
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([]);
  const [sources, setSources] = useState<{ label: string; url: string }[]>([]);

  useEffect(() => {
    if (title) setSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  }, [title]);

  useEffect(() => {
    fetch('/api/admin/categories').then(res => res.json()).then(data => setCategories(Array.isArray(data) ? data : []));
    fetch('/api/admin/authors').then(res => res.json()).then(data => setAuthors(Array.isArray(data) ? data : []));
  }, []);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.url) setCoverImage(data.url);
  };

  const handleSubmit = async (status: "draft" | "published") => {
    if (!title || !content) return alert("Title and Content are required");
    setIsSaving(true);

    const customFieldsObj: Record<string, any> = {};
    if (shortAnswer.trim()) customFieldsObj.short_answer = shortAnswer;
    if (faqs.length > 0) customFieldsObj.faqs = faqs.filter(f => f.question && f.answer);
    if (sources.length > 0) customFieldsObj.sources = sources.filter(s => s.label && s.url);

    const res = await fetch('/api/admin/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title, slug, excerpt, content, cover_image: coverImage,
        category_id: categoryId ? parseInt(categoryId) : null,
        author_id: authorId ? parseInt(authorId) : null,
        status, 
        seo_title: seoTitle || title,
        seo_description: seoDescription || excerpt,
        custom_fields: customFieldsObj,
        tags 
      })
    });

    if (res.ok) {
      router.push('/admin/posts');
    } else {
      const error = await res.json();
      alert(error.error || "Failed to create post");
      setIsSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_350px] gap-8 pb-20">
      {/* Left Side */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
          <div>
            <Label className="text-base font-semibold">Post Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. How to Merge PDF Files in 2026" className="text-2xl font-bold h-14 mt-2" />
          </div>
          <div>
            <Label>URL Slug</Label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="font-mono text-sm mt-1" />
          </div>
          <div>
            <Label>Excerpt</Label>
            <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="mt-1 h-20 resize-none" />
          </div>
        </div>
        <div>
          <Label className="text-base font-semibold mb-2 block">Content</Label>
          <RichTextEditor content={content} onChange={setContent} />
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Publish</CardTitle></CardHeader>
          <CardContent className="flex gap-3">
            <Button onClick={() => handleSubmit("draft")} variant="outline" className="flex-1" disabled={isSaving}>Save Draft</Button>
            <Button onClick={() => handleSubmit("published")} className="flex-1 gap-2" disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Publish
            </Button>
          </CardContent>
        </Card>

        {/* 🔥 AUTHOR & CATEGORY DROPDOWNS */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Post Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Category</Label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-md border p-2 text-sm mt-1">
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Author</Label>
              <select value={authorId} onChange={(e) => setAuthorId(e.target.value)} className="w-full rounded-md border p-2 text-sm mt-1">
                <option value="">Select Author</option>
                {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Tags (comma separated)</Label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="pdf, tools" className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Cover Image</CardTitle></CardHeader>
          <CardContent>
            {coverImage ? (
              <div className="relative aspect-video rounded-lg overflow-hidden border">
                <img src={coverImage} alt="Cover" className="object-cover w-full h-full" />
                <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => setCoverImage("")}>Remove</Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center aspect-video rounded-lg border-2 border-dashed hover:bg-gray-50 cursor-pointer">
                <UploadCloud className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-500">Upload Cover</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleCoverUpload} />
              </label>
            )}
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/30">
          <CardHeader className="pb-3 border-b border-green-100"><CardTitle className="text-base text-green-900">Short Answer</CardTitle></CardHeader>
          <CardContent className="pt-4">
            <Textarea value={shortAnswer} onChange={(e) => setShortAnswer(e.target.value)} className="h-24 resize-none border-green-200" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 border-b flex flex-row justify-between">
            <CardTitle className="text-base">FAQs</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setFaqs([...faqs, { question: "", answer: "" }])} className="h-8 text-xs"><Plus className="h-3 w-3 mr-1"/> Add</Button>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 max-h-[300px] overflow-y-auto">
            {faqs.map((faq, i) => (
              <div key={i} className="p-3 border rounded-lg bg-gray-50 relative group">
                <button onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
                <Input placeholder="Question" value={faq.question} onChange={(e) => { const f = [...faqs]; f[i].question = e.target.value; setFaqs(f); }} className="mb-2 text-sm" />
                <Textarea placeholder="Answer" value={faq.answer} onChange={(e) => { const f = [...faqs]; f[i].answer = e.target.value; setFaqs(f); }} className="h-16 text-sm resize-none" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}