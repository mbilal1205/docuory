import type { PageItem as BasePageItem } from "@/lib/pdf-utils";

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type FontFamily = "sans" | "serif" | "mono";

export type TextOverlay = {
  id: string;
  type: "text";
  pageId: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  color: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: "left" | "center" | "right" | "justify";
  lineHeight?: number;
  fontFamily?: FontFamily;
  z?: number;
  width?: number;
};

export type ShapeOverlay = {
  id: string;
  type: "shape";
  pageId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shapeType: "rect" | "circle" | "line";
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  z?: number;
};

export type NoteOverlay = {
  id: string;
  type: "note";
  pageId: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  color: string;
  bgColor: string;
  z?: number;
  width?: number;
  // 🔥 Ye properties add karein taake TS error khatam ho
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: "left" | "center" | "right" | "justify";
  lineHeight?: number;
  fontFamily?: FontFamily; 
};

export type ImageOverlay = {
  id: string;
  type: "image";
  pageId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
  z?: number;
};

export type Overlay = TextOverlay | ImageOverlay | ShapeOverlay | NoteOverlay;
export type PageItem = BasePageItem & { rotation?: number };
export type EditorMode = "view" | "text" | "sign" | "annotate" | "shape" | "note";
export type ExportFormat = "pdf" | "docx" | "md" | "html" | "txt";
export type PageSizeKey = "A4" | "Letter" | "Legal" | "Executive" | "Custom";
export type Orientation = "portrait" | "landscape";

export type PageSetup = {
  size: PageSizeKey;
  orientation: Orientation;
  margins: { top: number; right: number; bottom: number; left: number };
  showHeader: boolean; showFooter: boolean; showPageNumbers: boolean;
};

export type Watermark = { text: string; opacity: number; rotation: number; enabled: boolean; };
export type ToastKind = "success" | "error" | "info";
export type ToastState = { kind: ToastKind; message: string } | null;

export type DialogKey = "findReplace" | "merge" | "split" | "watermark" | "signature" | "pageSetup" | "ai" | null;
export type AIAction = "fix" | "rewrite" | "shorten" | "expand" | "summarize" | "translate";