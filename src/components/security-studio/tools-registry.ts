import {
  Lock, KeyRound, ShieldOff, FileLock2, FileKey, FileCheck2, Unlock,
  PaintBucket, UserX, Fingerprint, EyeOff, ScanFace, Search, FileWarning,
  Brush, TextSearch, FileSearch,
} from "lucide-react";
import type { ToolDef, SettingField } from "./types";
import * as C from "./converters";

export const SECURITY_CATEGORIES = [
  { id: "encryption", label: "Encryption", desc: "Password protect and restrict" },
  { id: "redaction",  label: "Redaction",  desc: "Remove sensitive information" },
] as const;

/* ═══════════ Reusable fields ═══════════ */

const PAGES: SettingField = {
  kind: "range", key: "pages", label: "Pages",
  default: "all", placeholder: "1-3, 5, 8-10 (or 'all')",
  group: "Page selection",
};

const STYLE: SettingField = {
  kind: "radio", key: "style", label: "Redaction style",
  options: [
    { value: "black",  label: "Black",  description: "Solid opaque" },
    { value: "white",  label: "White",  description: "Blends in" },
    { value: "red",    label: "Red",    description: "Visibility alert" },
    { value: "custom", label: "Custom", description: "Pick color" },
    { value: "blur",   label: "Blur",   description: "Soften content" },
  ],
  default: "black",
  columns: 3,
  group: "Style",
};

const CUSTOM_COLOR: SettingField = {
  kind: "color", key: "customColor", label: "Custom color",
  default: "#1F2937", group: "Style",
  visibleWhen: (s) => s.style === "custom",
};

const BLUR: SettingField = {
  kind: "slider", key: "blurStrength", label: "Blur strength",
  min: 5, max: 50, step: 1, unit: "px", default: 15,
  group: "Style", visibleWhen: (s) => s.style === "blur",
};

const LABEL: SettingField = {
  kind: "toggle", key: "addLabel", label: "Show 'REDACTED' label",
  default: false, group: "Style",
  hint: "Adds text inside each redaction box",
};

const BORDER: SettingField = {
  kind: "toggle", key: "addBorder", label: "Add border outline",
  default: false, group: "Style", advanced: true,
};

const AREAS: SettingField = {
  kind: "areas", key: "redactionAreas", label: "Redaction areas",
  default: {}, group: "Page selection",
  hint: "Draw rectangles on the page preview",
};

const USER_PASS: SettingField = {
  kind: "password", key: "userPassword", label: "User password (to open)",
  default: "", placeholder: "Password required to open",
  showStrength: true, generateButton: true,
  group: "Passwords",
  hint: "Required to open the PDF. Leave empty for no open password.",
};

const USER_PASS_CONFIRM: SettingField = {
  kind: "password", key: "userPasswordConfirm", label: "Confirm password",
  default: "", placeholder: "Re-enter password",
  showStrength: false, generateButton: false,
  group: "Passwords",
  visibleWhen: (s) => !!s.userPassword,
};

const OWNER_PASS: SettingField = {
  kind: "password", key: "ownerPassword", label: "Owner password",
  default: "owner", placeholder: "Password to change permissions",
  showStrength: true, generateButton: true,
  group: "Passwords",
  hint: "Needed to change permissions later. Keep it safe.",
};

const PRINT_RADIO: SettingField = {
  kind: "radio", key: "printing", label: "Print permission",
  options: [
    { value: "highResolution", label: "Allow all",     description: "Full quality" },
    { value: "lowResolution",  label: "Limited",       description: "Low quality only" },
    { value: "none",           label: "Block printing", description: "No printing" },
  ],
  default: "highResolution",
  columns: 3,
  group: "Permissions",
};

const COPY_RADIO: SettingField = {
  kind: "radio", key: "copyAccess", label: "Copy permission",
  options: [
    { value: "full", label: "Allow",   description: "Copy text/images" },
    { value: "none", label: "Block",   description: "No copying" },
  ],
  default: "full",
  columns: 2,
  group: "Permissions",
};

const MODIFY_RADIO: SettingField = {
  kind: "radio", key: "modifyAccess", label: "Modify permission",
  options: [
    { value: "full", label: "Allow all",   description: "Edit anything" },
    { value: "annotate", label: "Comments only", description: "Add notes/forms" },
    { value: "none", label: "Block",       description: "Read-only" },
  ],
  default: "full",
  columns: 3,
  group: "Permissions",
};

const FILL: SettingField = { kind: "toggle", key: "fillingForms", label: "Allow form filling", default: true, group: "Permissions", advanced: true };
const ACCESS: SettingField = { kind: "toggle", key: "contentAccessibility", label: "Allow screen readers", default: true, group: "Permissions", advanced: true };
const ANNOT: SettingField = { kind: "toggle", key: "annotating", label: "Allow annotations", default: true, group: "Permissions", advanced: true };

// 🔥 FIXED: label: "" added
const NOTICE_PASSWORD = (text: string): SettingField => ({
  kind: "notice", key: `notice-${Math.random()}`, tone: "warning", text, label: "",
});

/* ═══════════ Tools (19) ═══════════ */

export const SECURITY_TOOLS: ToolDef[] = [
  /* ─── ENCRYPTION (10) ─── */
  {
    id: "security-protect-pdf",
    name: "Protect PDF",
    description: "AES-256 encrypt with user/owner passwords",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: Lock,
    settings: [
      USER_PASS,
      USER_PASS_CONFIRM,
      OWNER_PASS,
      PRINT_RADIO,
      COPY_RADIO,
      MODIFY_RADIO,
      FILL,
      ANNOT,
      ACCESS,
    ],
    convert: C.protectPdf,
  },
  {
    id: "security-unlock-pdf",
    name: "Unlock PDF",
    description: "Remove password protection",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: KeyRound,
    settings: [
      {
        kind: "password", key: "password", label: "Current password",
        default: "", placeholder: "Enter the PDF's password",
        showStrength: false, generateButton: false,
        group: "Password",
      },
      NOTICE_PASSWORD("You need the current password to unlock. There's no backdoor — that's what makes PDF encryption secure."),
    ],
    convert: C.unlockPdf,
  },
  {
    id: "security-restrict-print",
    name: "Restrict Print",
    description: "Block or limit printing",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: ShieldOff,
    settings: [
      OWNER_PASS,
      {
        kind: "radio", key: "quality", label: "Print permission",
        options: [
          { value: "none",           label: "Block all",   description: "Cannot print" },
          { value: "lowResolution",  label: "Low quality", description: "Watermarked" },
          { value: "highResolution", label: "Full quality","description": "Unrestricted" } as any,
        ],
        default: "none",
        columns: 3,
        group: "Permissions",
      },
      NOTICE_PASSWORD("Advanced tools can bypass print restrictions. Use a password-protected open for stronger security."),
    ],
    convert: C.restrictPrint,
  },
  {
    id: "security-disable-copy",
    name: "Disable Copy",
    description: "Block copy & paste",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: FileLock2,
    settings: [
      OWNER_PASS,
      NOTICE_PASSWORD("Copy blocking is a deterrent — advanced users can bypass it. For hard protection, use Protect PDF with a user password."),
    ],
    convert: C.disableCopy,
  },
  {
    id: "security-prevent-edit",
    name: "Prevent Edit",
    description: "Lock PDF as read-only",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: FileKey,
    settings: [
      OWNER_PASS,
      { kind: "toggle", key: "lockAnnotations", label: "Also block annotations", default: true, group: "Extras" },
      { kind: "toggle", key: "lockForms", label: "Also block form fields", default: false, group: "Extras" },
    ],
    convert: C.preventEdit,
  },
  {
    id: "security-set-permissions",
    name: "Set Permissions",
    description: "Custom permission toggles",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: FileCheck2,
    settings: [
      OWNER_PASS,
      PRINT_RADIO,
      COPY_RADIO,
      MODIFY_RADIO,
      FILL,
      ANNOT,
      ACCESS,
    ],
    convert: C.setPermissions,
  },
  {
    id: "security-batch-encrypt",
    name: "Batch Encrypt",
    description: "Encrypt multiple PDFs at once",
    category: "encryption",
    outputExt: "zip",
    status: "ready",
    icon: FileLock2,
    settings: [
      { ...USER_PASS, hint: "Same password for all files in batch." },
      USER_PASS_CONFIRM,
      OWNER_PASS,
      PRINT_RADIO,
      { kind: "toggle", key: "preserveNames", label: "Keep original filenames", default: true, group: "Output" },
    ],
    convert: C.batchEncrypt,
  },
  {
    id: "security-batch-unlock",
    name: "Batch Unlock",
    description: "Unlock multiple PDFs at once",
    category: "encryption",
    outputExt: "zip",
    status: "ready",
    icon: Unlock,
    settings: [
      {
        kind: "password", key: "password", label: "Shared password",
        default: "", placeholder: "Password for all files",
        showStrength: false, generateButton: false,
        group: "Password",
      },
      NOTICE_PASSWORD("All files must use the same password. If passwords differ, unlock them individually."),
    ],
    convert: C.batchUnlock,
  },
  {
    id: "security-check-encryption",
    name: "Check Encryption",
    description: "Inspect encryption and permissions",
    category: "encryption",
    outputExt: "txt",
    status: "ready",
    icon: FileSearch,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "info", text: "This tool only inspects your PDF — no modifications are made.", label: "" },
    ],
    convert: C.checkEncryption,
  },
  {
    id: "security-lock-form-fields",
    name: "Lock Form Fields",
    description: "Flatten form fields (read-only)",
    category: "encryption",
    outputExt: "pdf",
    status: "ready",
    icon: Lock,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Flattening is permanent — the original form fields can't be edited or cleared afterwards. Keep a backup.", label: "" },
    ],
    convert: C.lockFormFields,
  },

  /* ─── REDACTION (9) ─── */
  {
    id: "security-redact-pdf",
    name: "Redact Text",
    description: "Manually black out areas",
    category: "redaction",
    outputExt: "pdf",
    status: "ready",
    icon: PaintBucket,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "danger", text: "True redaction — content is permanently removed from the PDF. Original text cannot be recovered.", label: "" },
      AREAS,
      STYLE,
      CUSTOM_COLOR,
      BLUR,
      LABEL,
      BORDER,
      PAGES,
    ],
    convert: C.redactPdf,
  },
  {
    id: "security-auto-redact-ssn",
    name: "Auto-Redact SSN",
    description: "Detect and redact SSNs",
    category: "redaction",
    outputExt: "pdf",
    status: "beta",
    icon: UserX,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Beta — regex-based detection. Always review the output before sharing. Unusual SSN formats may be missed.", label: "" },
      STYLE,
      CUSTOM_COLOR,
      BLUR,
      LABEL,
      PAGES,
    ],
    convert: C.autoRedactSsn,
  },
  {
    id: "security-auto-redact-creditcard",
    name: "Auto-Redact Cards",
    description: "Detect and redact credit cards",
    category: "redaction",
    outputExt: "pdf",
    status: "beta",
    icon: Fingerprint,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Beta — Luhn-validated detection. Masked cards (like ****1234) are not detected.", label: "" },
      STYLE,
      CUSTOM_COLOR,
      BLUR,
      LABEL,
      PAGES,
    ],
    convert: C.autoRedactCreditCard,
  },
  {
    id: "security-auto-redact-contact",
    name: "Auto-Redact Contact",
    description: "Detect emails and phones",
    category: "redaction",
    outputExt: "pdf",
    status: "beta",
    icon: EyeOff,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Beta — obfuscated emails (like 'user [at] example') are not detected.", label: "" },
      { kind: "toggle", key: "redactEmails", label: "Redact emails", default: true, group: "Filters" },
      { kind: "toggle", key: "redactPhones", label: "Redact phone numbers", default: true, group: "Filters" },
      STYLE, CUSTOM_COLOR, BLUR, LABEL, PAGES,
    ],
    convert: C.autoRedactContact,
  },
  {
    id: "security-redact-images",
    name: "Redact Images",
    description: "Manually cover image areas",
    category: "redaction",
    outputExt: "pdf",
    status: "ready",
    icon: ScanFace,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "info", text: "Manual selection only — no automatic face detection. Draw rectangles over any area to permanently remove it.", label: "" },
      AREAS, STYLE, CUSTOM_COLOR, BLUR, LABEL, BORDER, PAGES,
    ],
    convert: C.redactImages,
  },
  {
    id: "security-search-redact",
    name: "Search & Redact",
    description: "Find and redact keywords",
    category: "redaction",
    outputExt: "pdf",
    status: "ready",
    icon: Search,
    settings: [
      {
        kind: "text", key: "keywords", label: "Keywords (comma-separated)",
        default: "", placeholder: "John Smith, Acme Corp, 555-1234",
        group: "Search",
        hint: "Every occurrence of these words will be redacted.",
      },
      { kind: "toggle", key: "caseSensitive", label: "Case sensitive", default: false, group: "Search" },
      { kind: "toggle", key: "wholeWord", label: "Whole word only", default: true, group: "Search", hint: "Prevents partial matches like 'Smithson' for 'Smith'" },
      STYLE, CUSTOM_COLOR, BLUR, LABEL, PAGES,
    ],
    convert: C.searchRedact,
  },
  {
    id: "security-pii-scanner",
    name: "PII Scanner",
    description: "Audit PDF for personal data",
    category: "redaction",
    outputExt: "txt",
    status: "ready",
    icon: FileWarning,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "info", text: "Read-only audit — reports findings without modifying the PDF. Use a Redact tool to actually remove data.", label: "" },
      { kind: "toggle", key: "scanSSN", label: "Scan for SSNs", default: true, group: "Scan types" },
      { kind: "toggle", key: "scanCards", label: "Scan for credit cards", default: true, group: "Scan types" },
      { kind: "toggle", key: "scanEmails", label: "Scan for emails", default: true, group: "Scan types" },
      { kind: "toggle", key: "scanPhones", label: "Scan for phone numbers", default: true, group: "Scan types" },
    ],
    convert: C.piiScanner,
  },
  {
    id: "security-blur-area",
    name: "Blur Area",
    description: "Blur selected regions",
    category: "redaction",
    outputExt: "pdf",
    status: "ready",
    icon: Brush,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Blur is reversible for very small areas. For SSNs, cards, or passwords, use black redaction instead.", label: "" },
      AREAS,
      {
        kind: "slider", key: "blurStrength", label: "Blur strength",
        min: 5, max: 50, step: 1, unit: "px", default: 20,
        group: "Style",
      },
      BORDER,
      PAGES,
    ],
    convert: C.blurArea,
  },
  {
    id: "security-whiteout",
    name: "Whiteout",
    description: "White-box selected areas",
    category: "redaction",
    outputExt: "pdf",
    status: "ready",
    icon: TextSearch,
    settings: [
      // 🔥 FIXED: label added
      { kind: "notice", key: "notice-1", tone: "warning", text: "Whiteout removes content permanently. Best for cosmetic fixes — for legal/security, use black redaction.", label: "" },
      AREAS,
      { kind: "color", key: "customColor", label: "Box color", default: "#FFFFFF", group: "Style" },
      BORDER,
      PAGES,
    ],
    convert: C.whiteout,
  },
];

export function securityToolById(id: string): ToolDef | undefined {
  return SECURITY_TOOLS.find((t) => t.id === id);
}