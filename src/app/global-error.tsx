"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
          background: "#f8fafc",
          color: "#0f172a",
        }}
      >
        <div
          style={{
            display: "flex",
            minHeight: "100vh",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div style={{ maxWidth: "480px", textAlign: "center" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                background: "#fef2f2",
                color: "#dc2626",
                fontSize: "32px",
                marginBottom: "1.5rem",
              }}
            >
              !
            </div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                margin: 0,
              }}
            >
              Application error
            </h1>
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: "0.875rem",
                color: "#475569",
              }}
            >
              Docuory hit a critical error. Your files were never uploaded —
              processing happens entirely in your browser.
            </p>
            <button
              onClick={reset}
              style={{
                marginTop: "2rem",
                padding: "0.75rem 1.5rem",
                borderRadius: "0.5rem",
                background: "#0f172a",
                color: "#ffffff",
                fontSize: "0.875rem",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
              }}
            >
              Reload application
            </button>
            <p
              style={{
                marginTop: "1.5rem",
                fontSize: "0.75rem",
                color: "#64748b",
              }}
            >
              If this persists, email{" "}
              <a
                href="mailto:support@codearntech.com"
                style={{ color: "#0f172a", textDecoration: "underline" }}
              >
                support@codearntech.com
              </a>
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}