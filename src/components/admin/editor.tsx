"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';

import { 
  Bold, Italic, Strikethrough, Heading2, Heading3, List, ListOrdered, 
  Image as ImageIcon, Link as LinkIcon, Table as TableIcon, Minus, Code, Code2
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

export function RichTextEditor({ content, onChange }: { content: string, onChange: (html: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showSource, setShowSource] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Write your amazing blog post here...' }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[500px] max-w-none p-6',
      },
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) editor.chain().focus().setImage({ src: data.url }).run();
    } catch (error) { alert('Image upload failed'); }
  };

  if (!editor) return null;

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/50 p-2 sticky top-0 z-10">
        {!showSource ? (
          <>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'bg-accent' : ''}><Bold className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'bg-accent' : ''}><Italic className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleStrike().run()} className={editor.isActive('strike') ? 'bg-accent' : ''}><Strikethrough className="h-4 w-4" /></Button>
            <div className="w-px h-4 bg-border mx-1" />
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={editor.isActive('heading', { level: 2 }) ? 'bg-accent' : ''}><Heading2 className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={editor.isActive('heading', { level: 3 }) ? 'bg-accent' : ''}><Heading3 className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'bg-accent' : ''}><List className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive('orderedList') ? 'bg-accent' : ''}><ListOrdered className="h-4 w-4" /></Button>
            <div className="w-px h-4 bg-border mx-1" />
            <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()}><ImageIcon className="h-4 w-4" /></Button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            <Button type="button" variant="ghost" size="icon" onClick={() => {
              const url = window.prompt('Enter URL:');
              if (url) editor.chain().focus().setLink({ href: url }).run();
            }}><LinkIcon className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="h-4 w-4" /></Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={editor.isActive('codeBlock') ? 'bg-accent' : ''}><Code className="h-4 w-4" /></Button>
          </>
        ) : (
          <span className="text-xs font-semibold px-2 text-primary">HTML Source Mode</span>
        )}
        
        <div className="ml-auto flex items-center">
          <Button 
            type="button" 
            variant={showSource ? "default" : "outline"} 
            size="sm" 
            className="h-8 gap-1.5 text-xs"
            onClick={() => {
              if (showSource) {
                // Jab wapas visual mode mein aayen, to HTML ko render karein
                editor.commands.setContent(editor.getHTML());
              }
              setShowSource(!showSource);
            }}
          >
            <Code2 className="h-3.5 w-3.5" />
            {showSource ? "Visual Mode" : "HTML Source"}
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      {showSource ? (
        <textarea
          className="w-full h-[500px] p-6 font-mono text-sm bg-gray-900 text-green-400 outline-none resize-none"
          value={editor.getHTML()}
          onChange={(e) => {
            // Yahan hum raw HTML ko editor mein feed kar rahe hain
            editor.commands.setContent(e.target.value);
          }}
        />
      ) : (
        <div className="flex-1 overflow-y-auto cursor-text" onClick={() => editor.chain().focus().run()}>
          <EditorContent editor={editor} />
        </div>
      )}
    </div>
  );
}