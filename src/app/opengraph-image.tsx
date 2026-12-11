import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Docuory - Fast, Private PDF Tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(to bottom right, #F8FAFC, #E2E8F0)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "20px" }}>
          <div style={{ width: "80px", height: "80px", background: "#1D4ED8", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "40px", fontWeight: "bold" }}>
            D
          </div>
          <h1 style={{ fontSize: "64px", fontWeight: "bold", color: "#0B1220", margin: 0 }}>Docuory</h1>
        </div>
        <p style={{ fontSize: "32px", color: "#334155", marginTop: "20px" }}>Fast, Private PDF Tools & Document Workspace</p>
        <div style={{ display: "flex", gap: "20px", marginTop: "40px" }}>
          <span style={{ background: "#10B981", color: "white", padding: "10px 20px", borderRadius: "99px", fontSize: "24px" }}>100% Secure</span>
          <span style={{ background: "#3B82F6", color: "white", padding: "10px 20px", borderRadius: "99px", fontSize: "24px" }}>66+ Tools</span>
        </div>
      </div>
    ),
    { ...size }
  );
}