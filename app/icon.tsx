import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#09090b",
          borderRadius: "100px",
          border: "18px solid #10b981",
          color: "#10b981",
          fontWeight: 900,
          fontSize: 185,
          fontFamily: "sans-serif",
        }}
      >
        FG
      </div>
    ),
    { ...size }
  );
}