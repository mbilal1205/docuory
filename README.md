This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

<div align="center">
  <img src="public/logo.webp" alt="Docuory Logo" width="80" height="80" />
  <h1>Docuory</h1>
  <p><strong>The Ultimate 100% Browser-Based Document Workspace.</strong></p>
  <p>A flagship product by <a href="https://codearntech.com" target="_blank">CodEarn Tech</a>.</p>

  [![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)
</div>

---

## 📖 About Docuory

Docuory is not just another PDF website. It is a testament to our engineering philosophy at **CodEarn Tech**: Enterprise-grade performance with absolute, uncompromising privacy.

Unlike traditional platforms that force you to upload sensitive documents to remote servers, Docuory processes **100% of your files locally in your browser** using WebAssembly and modern Web APIs. Your files never leave your device.

### ⚡ Key Highlights
- **Zero Server Uploads:** Physically impossible for us to see or store your data.
- **The 2-Second Rule:** No upload/download wait times. Process instantly.
- **66+ Professional Tools:** Convert, Organize, Optimize, Secure, and Edit.
- **Enterprise Security:** AES-256 encryption using native browser cryptography.

---

## 🛠️ The Studios

Docuory is divided into three powerful, fully-featured studios:

### 1. Docuory Editor (Canva-like)
An advanced, interactive PDF studio. Users can add text, insert images, draw shapes, apply watermarks, and reorder pages with a drag-and-drop interface.

### 2. Convert Studio
A universal conversion hub. Simply drop a file and the smart engine detects the format and provides the exact conversion options needed (e.g., PDF to Image, Image to PDF, PDF to Text, Word to PDF).

### 3. Security Studio
A comprehensive suite of 19+ security tools including:
- Password Protection (AES-256)
- Redaction (Auto-redact SSN, Credit Cards, PII)
- Digital Signatures
- Metadata Sanitization
- True Redaction (Permanent blackout)

---

## 🚀 Tech Stack

We use the most modern, scalable, and secure technologies available:

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **PDF Engine:** [pdf-lib](https://pdf-lib.js.org/), [PDF.js](https://mozilla.github.io/pdf.js/)
- **Client-Side Processing:** WebAssembly (WASM), Web Crypto API
- **AI Integration:** Groq (LLaMA 3) & OpenAI API *(Optional)*

---

## 💻 Getting Started (Local Development)

To run Docuory locally on your machine, follow these simple steps:

### 1. Clone the repository
```bash
git clone https://github.com/mbilal1205/docuory.git
cd docuory

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
