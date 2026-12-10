import {
  FileText, FileImage, FileCode, FileJson, FileSpreadsheet, FileArchive,
  FileType, Image, Images, Hash, AlignLeft, Sparkles,
  ScanLine, Palette, Boxes, Code, Braces, BookOpen, FileCode2,
  Contrast, Files, LayoutGrid, Brush, LibraryBig, Table,
} from "lucide-react";
import type { ToolDef, SettingField } from "./types";
import * as C from "./converters";

export const CATEGORIES = [
  { id: "pdf-to",     label: "PDF → Other",   desc: "Convert PDFs to other formats" },
  { id: "to-pdf",     label: "Other → PDF",   desc: "Convert files to PDF" },
  { id: "img-to-img", label: "Image → Image", desc: "Convert between image formats" },
  { id: "data",       label: "Data",          desc: "Convert between data formats" },
  { id: "pdf-util",   label: "PDF Utilities", desc: "Optimize and archive PDFs" },
  { id: "extract",    label: "Extract",       desc: "Pull content out of files" },
] as const;

/* ═══════ reusable fields ═══════ */

const PAGES: SettingField = { kind: "range", key: "pages", label: "Pages", default: "all", placeholder: "1-3, 5, 8-10 (or 'all')", group: "Page selection" };

const SCALE: SettingField = { kind: "slider", key: "scale", label: "Resolution", min: 1, max: 6, step: 0.5, unit: "×", default: 2, hint: "1× = 72 DPI · 6× ≈ 432 DPI", group: "Quality" };

const QUALITY: SettingField = { kind: "slider", key: "quality", label: "Quality", min: 30, max: 100, step: 2, unit: "%", default: 90, group: "Quality" };

const ROTATION: SettingField = {
  kind: "select", key: "rotation", label: "Rotate output",
  options: [{ value: "0", label: "0°" }, { value: "90", label: "90°" }, { value: "180", label: "180°" }, { value: "270", label: "270°" }],
  default: "0", group: "Image",
};

const COLOR_MODE: SettingField = {
  kind: "select", key: "colorMode", label: "Color mode",
  options: [{ value: "normal", label: "Normal" }, { value: "grayscale", label: "Grayscale" }, { value: "sepia", label: "Sepia" }, { value: "invert", label: "Inverted" }],
  default: "normal", group: "Image",
};

const MARGIN: SettingField = { kind: "slider", key: "margin", label: "Margin", min: 0, max: 80, step: 2, unit: "pt", default: 40, group: "Layout" };

const PAGE_SIZE: SettingField = {
  kind: "select", key: "pageSize", label: "Page size",
  options: [{ value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }, { value: "Legal", label: "Legal" }, { value: "A3", label: "A3" }, { value: "A5", label: "A5" }],
  default: "A4", group: "Layout",
};

const ORIENTATION: SettingField = {
  kind: "select", key: "orientation", label: "Orientation",
  options: [{ value: "auto", label: "Auto" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }],
  default: "portrait", group: "Layout",
};

const FONT: SettingField = {
  kind: "select", key: "font", label: "Font",
  options: [{ value: "Helvetica", label: "Helvetica" }, { value: "TimesRoman", label: "Times Roman" }, { value: "Courier", label: "Courier" }],
  default: "Helvetica", group: "Typography",
};

const FONT_SIZE: SettingField = { kind: "slider", key: "fontSize", label: "Font size", min: 8, max: 24, step: 1, unit: "pt", default: 11, group: "Typography" };

const LINE_HEIGHT: SettingField = { kind: "slider", key: "lineHeight", label: "Line height", min: 1.1, max: 2.0, step: 0.1, default: 1.4, group: "Typography", advanced: true };

const TEXT_COLOR: SettingField = { kind: "color", key: "textColor", label: "Text color", default: "#000000", group: "Colors", advanced: true };
const BG_COLOR: SettingField = { kind: "color", key: "backgroundColor", label: "Background", default: "#ffffff", group: "Colors", advanced: true };

const TEXT_COMMON: SettingField[] = [
  PAGE_SIZE, ORIENTATION, MARGIN,
  FONT, FONT_SIZE, LINE_HEIGHT,
  { kind: "toggle", key: "pageNumbers", label: "Page numbers", default: false, group: "Extras" },
  { kind: "select", key: "pageNumberFormat", label: "Number format", options: [{ value: "n", label: "1" }, { value: "page-n", label: "Page 1" }, { value: "n-of-total", label: "1 / N" }], default: "n", group: "Extras", advanced: true, visibleWhen: (s) => !!s.pageNumbers },
  { kind: "text", key: "header", label: "Header text", default: "", placeholder: "Optional header", group: "Extras", advanced: true },
  { kind: "text", key: "footer", label: "Footer text", default: "", placeholder: "Optional footer", group: "Extras", advanced: true },
  { kind: "text", key: "watermarkText", label: "Watermark text", default: "", placeholder: "e.g. DRAFT", group: "Extras", advanced: true },
  { kind: "color", key: "watermarkColor", label: "Watermark color", default: "#DC2626", group: "Extras", advanced: true, visibleWhen: (s) => !!s.watermarkText },
  { kind: "slider", key: "watermarkOpacity", label: "Watermark opacity", min: 5, max: 60, step: 5, unit: "%", default: 15, group: "Extras", advanced: true, visibleWhen: (s) => !!s.watermarkText },
  TEXT_COLOR, BG_COLOR,
];

const IMAGE_TO_PDF_COMMON: SettingField[] = [
  { kind: "select", key: "pageSize", label: "Page size", options: [{ value: "fit", label: "Fit image" }, { value: "A4", label: "A4" }, { value: "Letter", label: "Letter" }, { value: "Legal", label: "Legal" }, { value: "A3", label: "A3" }, { value: "A5", label: "A5" }], default: "fit", group: "Layout" },
  ORIENTATION,
  MARGIN,
  { kind: "select", key: "fitMode", label: "Fit mode", options: [{ value: "contain", label: "Contain" }, { value: "cover", label: "Cover" }, { value: "stretch", label: "Stretch" }, { value: "original", label: "Original size" }], default: "contain", group: "Layout" },
  ROTATION,
  { kind: "color", key: "bgColor", label: "Background", default: "#ffffff", group: "Colors", advanced: true },
];

const IMG_OUTPUT_COMMON: SettingField[] = [
  QUALITY,
  { kind: "slider", key: "resize", label: "Resize", min: 10, max: 200, step: 5, unit: "%", default: 100, group: "Size" },
  ROTATION,
  COLOR_MODE,
  { kind: "toggle", key: "flipH", label: "Flip horizontally", default: false, group: "Image", advanced: true },
  { kind: "toggle", key: "flipV", label: "Flip vertically", default: false, group: "Image", advanced: true },
];

/* ═══════ tools ═══════ */

export const TOOLS: ToolDef[] = [
  /* ─────── PDF → Text ─────── */
  {
    id: "pdf-to-txt", name: "PDF → TXT", description: "Extract raw text from every page",
    category: "pdf-to", inputKind: "pdf", outputExt: "txt", status: "ready", icon: AlignLeft,
    settings: [
      PAGES,
      { kind: "select", key: "separator", label: "Page separator", options: [{ value: "dashed", label: "--- Page N ---" }, { value: "blank", label: "Blank line" }, { value: "page-num", label: "[N]" }, { value: "none", label: "None" }], default: "dashed", group: "Format" },
      { kind: "toggle", key: "includePageNumbers", label: "Include page numbers", default: true, group: "Format" },
      { kind: "toggle", key: "stripBlankLines", label: "Remove blank lines", default: false, group: "Format", advanced: true },
      { kind: "toggle", key: "joinHyphenation", label: "Join hyphenation", default: false, group: "Format", advanced: true },
      { kind: "select", key: "lineEnding", label: "Line endings", options: [{ value: "lf", label: "LF (Unix)" }, { value: "crlf", label: "CRLF (Windows)" }, { value: "cr", label: "CR (Old Mac)" }], default: "lf", group: "Format", advanced: true },
      { kind: "select", key: "encoding", label: "Encoding", options: [{ value: "utf-8", label: "UTF-8" }, { value: "utf-16", label: "UTF-16" }, { value: "iso-8859-1", label: "ISO-8859-1" }], default: "utf-8", group: "Format", advanced: true },
    ],
    convert: C.pdfToTxt,
  },
  {
    id: "pdf-to-html", name: "PDF → HTML", description: "Convert pages to styled HTML",
    category: "pdf-to", inputKind: "pdf", outputExt: "html", status: "ready", icon: FileCode,
    settings: [
      PAGES,
      { kind: "select", key: "style", label: "Style", options: [{ value: "styled", label: "Styled" }, { value: "plain", label: "Plain" }], default: "styled", group: "Style" },
      { kind: "toggle", key: "darkTheme", label: "Dark theme", default: false, group: "Style" },
      { kind: "select", key: "fontFamily", label: "Font", options: [{ value: "system-ui", label: "System" }, { value: "Georgia", label: "Georgia" }, { value: "Arial", label: "Arial" }, { value: "Courier New", label: "Courier" }], default: "system-ui", group: "Style" },
    ],
    convert: C.pdfToHtml,
  },
  {
    id: "pdf-to-md", name: "PDF → Markdown", description: "Markdown with page headers",
    category: "pdf-to", inputKind: "pdf", outputExt: "md", status: "ready", icon: Hash,
    settings: [
      PAGES,
      { kind: "toggle", key: "headers", label: "Page headers", default: true, group: "Format" },
      { kind: "select", key: "headerLevel", label: "Header level", options: [{ value: "1", label: "H1" }, { value: "2", label: "H2" }, { value: "3", label: "H3" }], default: "2", group: "Format", visibleWhen: (s) => !!s.headers },
      { kind: "toggle", key: "frontmatter", label: "Add YAML frontmatter", default: false, group: "Format", advanced: true },
      { kind: "toggle", key: "hr", label: "Horizontal rules between pages", default: false, group: "Format", advanced: true },
    ],
    convert: C.pdfToMd,
  },
  {
    id: "pdf-to-json", name: "PDF → JSON", description: "Structured JSON per page",
    category: "pdf-to", inputKind: "pdf", outputExt: "json", status: "ready", icon: Braces,
    settings: [
      PAGES,
      { kind: "select", key: "mode", label: "Structure", options: [{ value: "per-page", label: "Per-page array" }, { value: "merged", label: "Merged text" }], default: "per-page", group: "Structure" },
      { kind: "toggle", key: "includeMeta", label: "Include metadata", default: true, group: "Structure" },
      { kind: "toggle", key: "prettyPrint", label: "Pretty print", default: true, group: "Format", advanced: true },
    ],
    convert: C.pdfToJson,
  },
  {
    id: "pdf-to-csv", name: "PDF → CSV", description: "Page / line / text rows",
    category: "pdf-to", inputKind: "pdf", outputExt: "csv", status: "ready", icon: Table,
    settings: [
      PAGES,
      { kind: "select", key: "delimiter", label: "Delimiter", options: [{ value: ",", label: "Comma" }, { value: ";", label: "Semicolon" }, { value: "\t", label: "Tab" }], default: ",", group: "CSV" },
      { kind: "select", key: "quote", label: "Quote style", options: [{ value: "minimal", label: "Minimal" }, { value: "all", label: "All strings" }, { value: "none", label: "None" }], default: "minimal", group: "CSV" },
      { kind: "toggle", key: "includePageCol", label: "Page column", default: true, group: "Columns", advanced: true },
      { kind: "toggle", key: "includeLineCol", label: "Line column", default: true, group: "Columns", advanced: true },
    ],
    convert: C.pdfToCsv,
  },
  {
    id: "pdf-to-rtf", name: "PDF → RTF", description: "Rich text with page formatting",
    category: "pdf-to", inputKind: "pdf", outputExt: "rtf", status: "ready", icon: FileType,
    settings: [
      PAGES,
      { kind: "slider", key: "fontSize", label: "Font size", min: 8, max: 20, step: 1, unit: "pt", default: 11, group: "Typography" },
      { kind: "toggle", key: "boldHeaders", label: "Bold page headers", default: true, group: "Format" },
      { kind: "toggle", key: "pageBreaks", label: "Page breaks between pages", default: false, group: "Format", advanced: true },
    ],
    convert: C.pdfToRtf,
  },
  {
    id: "pdf-to-docx", name: "PDF → DOCX", description: "Editable Word with extracted text",
    category: "pdf-to", inputKind: "pdf", outputExt: "docx", status: "ready", icon: FileText,
    settings: [
      PAGES,
      { kind: "toggle", key: "headers", label: "Page headers", default: true, group: "Format" },
      { kind: "slider", key: "fontSize", label: "Font size", min: 8, max: 18, step: 1, unit: "pt", default: 11, group: "Typography" },
      { kind: "toggle", key: "pageBreaks", label: "Page breaks", default: false, group: "Format", advanced: true },
    ],
    convert: C.pdfToDocx,
  },
  {
    id: "pdf-to-excel", name: "PDF → XLSX (beta)", description: "One sheet per page, line rows",
    category: "pdf-to", inputKind: "pdf", outputExt: "xlsx", status: "beta", icon: FileSpreadsheet,
    settings: [
      PAGES,
      { kind: "toggle", key: "oneSheet", label: "Single sheet", default: false, group: "Structure" },
      { kind: "toggle", key: "includeLineNumbers", label: "Line numbers", default: false, group: "Structure", advanced: true },
    ],
    convert: C.pdfToExcel,
  },

  /* ─────── PDF → Images ─────── */
  {
    id: "pdf-to-jpg", name: "PDF → JPG", description: "High-quality JPGs in a ZIP",
    category: "pdf-to", inputKind: "pdf", outputExt: "zip", status: "ready", icon: Image,
    settings: [SCALE, QUALITY, COLOR_MODE, ROTATION, PAGES,
      { kind: "toggle", key: "trimWhitespace", label: "Trim whitespace", default: false, group: "Advanced", advanced: true, hint: "Auto-crop page margins" },
      { kind: "toggle", key: "sharpen", label: "Sharpen", default: false, group: "Advanced", advanced: true },
      { kind: "text", key: "prefix", label: "Filename prefix", default: "", placeholder: "Default: original name", group: "Output", advanced: true },
    ],
    convert: C.pdfToJpg,
  },
  {
    id: "pdf-to-png", name: "PDF → PNG", description: "Crisp PNGs in a ZIP",
    category: "pdf-to", inputKind: "pdf", outputExt: "zip", status: "ready", icon: FileImage,
    settings: [SCALE, COLOR_MODE, ROTATION, PAGES,
      { kind: "toggle", key: "trimWhitespace", label: "Trim whitespace", default: false, group: "Advanced", advanced: true },
    ],
    convert: C.pdfToPng,
  },
  {
    id: "pdf-to-webp", name: "PDF → WebP", description: "Lightweight WebP in a ZIP",
    category: "pdf-to", inputKind: "pdf", outputExt: "zip", status: "ready", icon: Image,
    settings: [SCALE, QUALITY, COLOR_MODE, ROTATION, PAGES],
    convert: C.pdfToWebp,
  },
  {
    id: "pdf-to-svg", name: "PDF → SVG", description: "SVG wrapper per page in a ZIP",
    category: "pdf-to", inputKind: "pdf", outputExt: "zip", status: "ready", icon: Palette,
    settings: [SCALE, ROTATION, PAGES],
    convert: C.pdfToSvg,
  },

  /* ─────── Other → PDF ─────── */
  { id: "txt-to-pdf", name: "TXT → PDF", description: "Plain text to clean PDF", category: "to-pdf", inputKind: "text", outputExt: "pdf", status: "ready", icon: FileText, settings: TEXT_COMMON, convert: C.txtToPdf },
  { id: "md-to-pdf", name: "Markdown → PDF", description: "Markdown to PDF (text)", category: "to-pdf", inputKind: "text", outputExt: "pdf", status: "ready", icon: FileCode2, settings: TEXT_COMMON, convert: C.mdToPdf },
  { id: "html-to-pdf", name: "HTML → PDF", description: "HTML text to PDF", category: "to-pdf", inputKind: "text", outputExt: "pdf", status: "ready", icon: FileCode, settings: TEXT_COMMON, convert: C.htmlToPdf },
  { id: "rtf-to-pdf", name: "RTF → PDF", description: "Rich text to PDF", category: "to-pdf", inputKind: "text", outputExt: "pdf", status: "ready", icon: FileType, settings: TEXT_COMMON, convert: C.rtfToPdf },
  { id: "docx-to-pdf", name: "DOCX → PDF", description: "Word document to PDF", category: "to-pdf", inputKind: "document", outputExt: "pdf", status: "ready", icon: FileText, settings: TEXT_COMMON, convert: C.docxToPdf },
  {
    id: "xlsx-to-pdf", name: "XLSX → PDF (beta)", description: "Spreadsheet to PDF", category: "to-pdf", inputKind: "document", outputExt: "pdf", status: "beta", icon: FileSpreadsheet,
    settings: [PAGE_SIZE, { ...ORIENTATION, default: "landscape" }, MARGIN, FONT_SIZE],
    convert: C.xlsxToPdf,
  },
  {
    id: "csv-to-pdf", name: "CSV → PDF", description: "CSV as monospace table", category: "to-pdf", inputKind: "data", outputExt: "pdf", status: "ready", icon: FileSpreadsheet,
    settings: [
      PAGE_SIZE, { ...ORIENTATION, default: "landscape" }, MARGIN,
      { ...FONT, default: "Courier" },
      { ...FONT_SIZE, default: 9 },
      { kind: "toggle", key: "tableBorders", label: "Table borders", default: false, group: "Format" },
      { kind: "toggle", key: "zebra", label: "Zebra stripes", default: false, group: "Format", advanced: true },
    ],
    convert: C.csvToPdf,
  },
  { id: "image-to-pdf", name: "Image → PDF", description: "Any image to single-page PDF", category: "to-pdf", inputKind: "image", outputExt: "pdf", status: "ready", icon: Image, settings: IMAGE_TO_PDF_COMMON, convert: C.imageToPdf },
  { id: "heic-to-pdf", name: "HEIC → PDF", description: "iPhone photos to PDF", category: "to-pdf", inputKind: "image", outputExt: "pdf", status: "ready", icon: Image, settings: IMAGE_TO_PDF_COMMON, convert: C.heicToPdf },
  { id: "svg-to-pdf", name: "SVG → PDF", description: "Vector logo to PDF", category: "to-pdf", inputKind: "image", outputExt: "pdf", status: "ready", icon: Brush, settings: IMAGE_TO_PDF_COMMON, convert: C.svgToPdf },

  /* ─────── Image → Image ─────── */
  { id: "png-to-jpg", name: "PNG → JPG", description: "Compress PNG to JPG", category: "img-to-img", inputKind: "image", outputExt: "jpg", status: "ready", icon: Image,
    settings: [{ ...QUALITY, group: "Quality" }, { kind: "slider", key: "resize", label: "Resize", min: 10, max: 200, step: 5, unit: "%", default: 100, group: "Size" }, { kind: "color", key: "bgColor", label: "Background", default: "#ffffff", group: "Colors" }, ROTATION, COLOR_MODE, { kind: "toggle", key: "flipH", label: "Flip horizontally", default: false, group: "Image", advanced: true }, { kind: "toggle", key: "flipV", label: "Flip vertically", default: false, group: "Image", advanced: true }],
    convert: (f, s) => C.imageConvert(f, s, "image/jpeg", "jpg") },
  { id: "jpg-to-png", name: "JPG → PNG", description: "Lossless PNG conversion", category: "img-to-img", inputKind: "image", outputExt: "png", status: "ready", icon: FileImage,
    settings: [{ kind: "slider", key: "resize", label: "Resize", min: 10, max: 200, step: 5, unit: "%", default: 100, group: "Size" }, ROTATION, COLOR_MODE, { kind: "toggle", key: "flipH", label: "Flip horizontally", default: false, group: "Image", advanced: true }, { kind: "toggle", key: "flipV", label: "Flip vertically", default: false, group: "Image", advanced: true }],
    convert: (f, s) => C.imageConvert(f, s, "image/png", "png") },
  { id: "webp-to-jpg", name: "WebP → JPG", description: "WebP to universal JPG", category: "img-to-img", inputKind: "image", outputExt: "jpg", status: "ready", icon: Image, settings: IMG_OUTPUT_COMMON, convert: (f, s) => C.imageConvert(f, s, "image/jpeg", "jpg") },
  { id: "webp-to-png", name: "WebP → PNG", description: "WebP to PNG", category: "img-to-img", inputKind: "image", outputExt: "png", status: "ready", icon: FileImage, settings: IMG_OUTPUT_COMMON, convert: (f, s) => C.imageConvert(f, s, "image/png", "png") },
  { id: "jpg-to-webp", name: "JPG → WebP", description: "Shrink JPG for the web", category: "img-to-img", inputKind: "image", outputExt: "webp", status: "ready", icon: Image, settings: IMG_OUTPUT_COMMON, convert: (f, s) => C.imageConvert(f, s, "image/webp", "webp") },
  { id: "png-to-webp", name: "PNG → WebP", description: "Convert PNG to WebP", category: "img-to-img", inputKind: "image", outputExt: "webp", status: "ready", icon: Image, settings: IMG_OUTPUT_COMMON, convert: (f, s) => C.imageConvert(f, s, "image/webp", "webp") },
  { id: "heic-to-jpg", name: "HEIC → JPG", description: "iPhone photos to JPG", category: "img-to-img", inputKind: "image", outputExt: "jpg", status: "ready", icon: Image, settings: [{ ...QUALITY, group: "Quality" }], convert: (f, s) => C.heicToImage(f, s, "jpg", "image/jpeg") },
  { id: "heic-to-png", name: "HEIC → PNG", description: "HEIC to lossless PNG", category: "img-to-img", inputKind: "image", outputExt: "png", status: "ready", icon: FileImage, settings: [], convert: (f, s) => C.heicToImage(f, s, "png", "image/png") },
  { id: "svg-to-png", name: "SVG → PNG", description: "Vector to raster PNG", category: "img-to-img", inputKind: "image", outputExt: "png", status: "ready", icon: Brush,
    settings: [{ ...SCALE, group: "Size" }, { kind: "color", key: "bgColor", label: "Background", default: "", group: "Colors", advanced: true }, { ...COLOR_MODE, advanced: true }],
    convert: C.svgToPng },

  /* ─────── Data ─────── */
  {
    id: "json-to-csv", name: "JSON → CSV", description: "Flatten JSON into rows", category: "data", inputKind: "data", outputExt: "csv", status: "ready", icon: Braces,
    settings: [
      { kind: "select", key: "delimiter", label: "Delimiter", options: [{ value: ",", label: "Comma" }, { value: ";", label: "Semicolon" }, { value: "\t", label: "Tab" }], default: ",", group: "Format" },
      { kind: "select", key: "quote", label: "Quote style", options: [{ value: "minimal", label: "Minimal" }, { value: "all", label: "All" }, { value: "none", label: "None" }], default: "minimal", group: "Format" },
      { kind: "toggle", key: "flatten", label: "Flatten nested objects", default: true, group: "Structure" },
      { kind: "text", key: "flatSep", label: "Nesting separator", default: ".", group: "Structure", advanced: true, visibleWhen: (s) => !!s.flatten },
    ],
    convert: C.jsonToCsv,
  },
  {
    id: "csv-to-json", name: "CSV → JSON", description: "Rows as JSON objects", category: "data", inputKind: "data", outputExt: "json", status: "ready", icon: FileJson,
    settings: [
      { kind: "select", key: "delimiter", label: "Delimiter", options: [{ value: ",", label: "Comma" }, { value: ";", label: "Semicolon" }, { value: "\t", label: "Tab" }], default: ",", group: "Format" },
      { kind: "toggle", key: "headerRow", label: "First row is header", default: true, group: "Structure" },
      { kind: "slider", key: "indent", label: "Indent", min: 0, max: 4, step: 2, default: 2, group: "Format" },
      { kind: "toggle", key: "inferTypes", label: "Infer types (number, boolean)", default: false, group: "Structure", advanced: true },
    ],
    convert: C.csvToJson,
  },
  {
    id: "xml-to-json", name: "XML → JSON", description: "XML tree to JSON", category: "data", inputKind: "data", outputExt: "json", status: "ready", icon: Code,
    settings: [
      { kind: "text", key: "attrPrefix", label: "Attribute prefix", default: "@", placeholder: "@", group: "Structure" },
      { kind: "toggle", key: "prettyPrint", label: "Pretty print", default: true, group: "Format" },
      { kind: "text", key: "textKey", label: "Text node key", default: "#text", group: "Structure", advanced: true },
    ],
    convert: C.xmlToJson,
  },
  {
    id: "json-to-yaml", name: "JSON → YAML", description: "JSON to clean YAML", category: "data", inputKind: "data", outputExt: "yaml", status: "ready", icon: Boxes,
    settings: [
      { kind: "select", key: "indent", label: "Indent", options: [{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }], default: "2", group: "Format" },
      { kind: "select", key: "flowStyle", label: "Flow style", options: [{ value: "block", label: "Block" }, { value: "flow", label: "Flow" }, { value: "auto", label: "Auto" }], default: "block", group: "Format" },
      { kind: "slider", key: "lineWidth", label: "Line width", min: 80, max: 200, step: 20, default: 120, group: "Format", advanced: true },
    ],
    convert: C.jsonToYaml,
  },
  {
    id: "md-to-html", name: "Markdown → HTML", description: "Markdown to HTML page", category: "data", inputKind: "text", outputExt: "html", status: "ready", icon: BookOpen,
    settings: [
      { kind: "select", key: "style", label: "Style", options: [{ value: "styled", label: "Styled" }, { value: "plain", label: "Plain" }], default: "styled", group: "Style" },
      { kind: "select", key: "theme", label: "Theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], default: "light", group: "Style" },
    ],
    convert: C.mdToHtml,
  },

  /* ─────── PDF Utilities ─────── */
  {
    id: "pdf-to-grayscale", name: "PDF → Grayscale", description: "Save ink — black & white PDF", category: "pdf-util", inputKind: "pdf", outputExt: "pdf", status: "ready", icon: Contrast,
    settings: [
      PAGES, SCALE, QUALITY,
      { kind: "select", key: "mode", label: "Mode", options: [{ value: "grayscale", label: "Grayscale" }, { value: "threshold", label: "Threshold (B&W)" }], default: "grayscale", group: "Image" },
      { kind: "slider", key: "threshold", label: "Threshold", min: 40, max: 220, step: 5, default: 128, group: "Image", visibleWhen: (s) => s.mode === "threshold" },
    ],
    convert: C.pdfToGrayscale,
  },
  {
    id: "pdf-to-high-contrast", name: "PDF → High Contrast", description: "Sharpen scanned notes", category: "pdf-util", inputKind: "pdf", outputExt: "pdf", status: "beta", icon: Sparkles,
    settings: [
      PAGES, SCALE,
      { kind: "slider", key: "threshold", label: "Threshold", min: 80, max: 220, step: 5, default: 160, group: "Image" },
      { kind: "select", key: "colorScheme", label: "Color scheme", options: [{ value: "bw", label: "Black & White" }, { value: "b-on-w", label: "Black on White" }, { value: "w-on-b", label: "White on Black" }], default: "bw", group: "Image" },
    ],
    convert: C.pdfToHighContrast,
  },
  {
    id: "pdf-to-zip", name: "PDF → ZIP (by pages)", description: "Split pages into separate PDFs", category: "pdf-util", inputKind: "pdf", outputExt: "zip", status: "ready", icon: FileArchive,
    settings: [
      { kind: "slider", key: "pagesPerFile", label: "Pages per file", min: 1, max: 50, step: 1, default: 1, group: "Split" },
      { kind: "text", key: "prefix", label: "Filename prefix", default: "", placeholder: "Default: original name", group: "Output" },
      { kind: "slider", key: "padding", label: "Number padding", min: 1, max: 5, step: 1, default: 3, group: "Output", advanced: true, hint: "part-001, part-002…" },
      { kind: "toggle", key: "includeIndex", label: "Include README index", default: false, group: "Output", advanced: true },
    ],
    convert: C.pdfToZipPages,
  },
  {
    id: "pdf-to-pdfa", name: "PDF → PDF/A (lite)", description: "Archive-ready metadata", category: "pdf-util", inputKind: "pdf", outputExt: "pdf", status: "ready", icon: LibraryBig,
    settings: [
      { kind: "text", key: "title", label: "Title", default: "", placeholder: "Document title", group: "Metadata" },
      { kind: "text", key: "author", label: "Author", default: "", placeholder: "Author name", group: "Metadata" },
      { kind: "text", key: "subject", label: "Subject", default: "", placeholder: "Subject", group: "Metadata" },
      { kind: "text", key: "keywords", label: "Keywords", default: "", placeholder: "comma, separated", group: "Metadata", advanced: true },
    ],
    convert: C.pdfToPdfa,
  },

  /* ─────── OCR / Extract ─────── */
  {
    id: "pdf-to-searchable", name: "PDF → Searchable (OCR)", description: "Add searchable text with OCR", category: "extract", inputKind: "pdf", outputExt: "pdf", status: "ready", icon: ScanLine,
    settings: [
      PAGES,
      { kind: "select", key: "language", label: "Language", options: [{ value: "eng", label: "English" }, { value: "urd", label: "Urdu" }, { value: "ara", label: "Arabic" }, { value: "hin", label: "Hindi" }, { value: "fra", label: "French" }, { value: "deu", label: "German" }, { value: "spa", label: "Spanish" }], default: "eng", group: "OCR" },
      SCALE,
      { kind: "select", key: "output", label: "Output", options: [{ value: "searchable", label: "Searchable PDF (invisible text)" }, { value: "text-only", label: "Image only" }], default: "searchable", group: "OCR" },
    ],
    convert: C.pdfToSearchable,
  },
  {
    id: "extract-images", name: "Extract Images", description: "Extract page images as ZIP", category: "extract", inputKind: "pdf", outputExt: "zip", status: "ready", icon: Images,
    settings: [
      PAGES, SCALE,
      { kind: "select", key: "format", label: "Image format", options: [{ value: "png", label: "PNG (lossless)" }, { value: "jpg", label: "JPG (smaller)" }, { value: "webp", label: "WebP (smallest)" }], default: "png", group: "Output" },
      { kind: "slider", key: "quality", label: "Quality", min: 50, max: 100, step: 5, unit: "%", default: 90, group: "Output", visibleWhen: (s) => s.format !== "png" },
    ],
    convert: C.extractImages,
  },

  /* ─────── SOON ─────── */
  { id: "pdf-to-pptx", name: "PDF → PPTX",  description: "Slides — coming soon",    category: "pdf-to",     inputKind: "pdf",      outputExt: "pptx", status: "soon", icon: LayoutGrid, settings: [], convert: C.comingSoon },
  { id: "pptx-to-pdf", name: "PPTX → PDF",  description: "Slides — coming soon",    category: "to-pdf",     inputKind: "document", outputExt: "pdf",  status: "soon", icon: LayoutGrid, settings: [], convert: C.comingSoon },
  { id: "pdf-to-epub", name: "PDF → EPUB",  description: "E-book — coming soon",    category: "pdf-to",     inputKind: "pdf",      outputExt: "epub", status: "soon", icon: BookOpen,   settings: [], convert: C.comingSoon },
  { id: "epub-to-pdf", name: "EPUB → PDF",  description: "E-book — coming soon",    category: "to-pdf",     inputKind: "document", outputExt: "pdf",  status: "soon", icon: BookOpen,   settings: [], convert: C.comingSoon },
  { id: "image-to-ico",name: "Image → ICO", description: "Favicon — coming soon",   category: "img-to-img", inputKind: "image",    outputExt: "ico",  status: "soon", icon: Files,      settings: [], convert: C.comingSoon },
  { id: "pdf-to-tiff", name: "PDF → TIFF",  description: "TIFF — coming soon",      category: "pdf-to",     inputKind: "pdf",      outputExt: "zip",  status: "soon", icon: Image,      settings: [], convert: C.comingSoon },
];

export const toolsForKind = (kind: string | null): ToolDef[] => {
  if (!kind) return TOOLS;
  return TOOLS.filter((t) => t.inputKind === kind || t.inputKind === "any");
};

export const toolById = (id: string): ToolDef | undefined => TOOLS.find((t) => t.id === id);