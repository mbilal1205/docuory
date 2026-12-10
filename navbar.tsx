import {
  Combine,
  Crop,
  GitCompareArrowsIcon,
  Edit3,
  FileImage,
  FileSearch,
  FileText,
  Files,
  ImageDown,
  Lock,
  Merge,
  PenTool,
  Scissors,
  ShieldCheck,
  Sparkles,
  Split,
  Stamp,
  Unlock,
  Wand2,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "Organize"
  | "Optimize"
  | "Convert"
  | "Edit"
  | "Security"
  | "AI";

export type ToolStatus = "active" | "soon";

export type Tool = {
  slug: string;
  title: string;
  description: string;
  category: ToolCategory;
  status: ToolStatus;
  icon: LucideIcon;
  color: string;
};

export const TOOLS: Tool[] = [
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDFs into one document in seconds.",
    category: "Organize",
    status: "active",
    icon: Combine,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    description: "Split a PDF into separate pages or ranges.",
    category: "Organize",
    status: "active",
    icon: Split,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    description: "Reduce PDF file size without losing quality.",
    category: "Optimize",
    status: "active",
    icon: GitCompareArrowsIcon,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "pdf-to-word",
    title: "PDF to Word",
    description: "Convert PDF to editable Word documents.",
    category: "Convert",
    status: "active",
    icon: FileText,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert Word, Excel and PowerPoint to PDF.",
    category: "Convert",
    status: "active",
    icon: Files,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "jpg-to-pdf",
    title: "JPG to PDF",
    description: "Turn images into a clean PDF in one click.",
    category: "Convert",
    status: "active",
    icon: FileImage,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "pdf-to-jpg",
    title: "PDF to JPG",
    description: "Convert PDF pages to high-quality JPG images.",
    category: "Convert",
    status: "soon",
    icon: ImageDown,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate pages and fix sideways PDFs.",
    category: "Edit",
    status: "active",
    icon: Crop,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "delete-pages",
    title: "Delete Pages",
    description: "Remove unwanted pages from your PDF.",
    category: "Edit",
    status: "active",
    icon: Scissors,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "edit-pdf",
    title: "Edit PDF",
    description: "Add text, images and shapes to your PDF.",
    category: "Edit",
    status: "soon",
    icon: Edit3,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "sign-pdf",
    title: "Sign PDF",
    description: "Sign documents electronically, no printing needed.",
    category: "Edit",
    status: "active",
    icon: PenTool,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "watermark-pdf",
    title: "Watermark",
    description: "Add a text or image watermark to your PDF.",
    category: "Edit",
    status: "soon",
    icon: Stamp,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "protect-pdf",
    title: "Protect PDF",
    description: "Add a password and protect your PDF files.",
    category: "Security",
    status: "active",
    icon: Lock,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "unlock-pdf",
    title: "Unlock PDF",
    description: "Remove password protection from your PDF.",
    category: "Security",
    status: "active",
    icon: Unlock,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "ocr-pdf",
    title: "OCR PDF",
    description: "Turn scanned PDFs into searchable text with AI.",
    category: "AI",
    status: "soon",
    icon: FileSearch,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "ai-summarize",
    title: "AI Summarize",
    description: "Summarize long PDFs in seconds with AI.",
    category: "AI",
    status: "soon",
    icon: Sparkles,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "ai-chat-pdf",
    title: "Chat with PDF",
    description: "Ask questions and chat with your PDF document.",
    category: "AI",
    status: "soon",
    icon: Wand2,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "merge-images",
    title: "Merge Images",
    description: "Combine images into one PDF file.",
    category: "Organize",
    status: "soon",
    icon: Merge,
    color: "bg-brand-soft-blue text-brand-blue",
  },
  {
    slug: "pdf-reader",
    title: "PDF Reader",
    description: "Read PDFs online, fast and without install.",
    category: "Organize",
    status: "active",
    icon: ShieldCheck,
    color: "bg-teal-50 text-brand-teal",
  },
  {
    slug: "compress-images",
    title: "Compress Images",
    description: "Compress JPG and PNG images inside PDFs.",
    category: "Optimize",
    status: "soon",
    icon: GitCompareArrowsIcon,
    color: "bg-teal-50 text-brand-teal",
  },
];
