import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #2563EB 0%, #6D28D9 100%)",
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
          <path
            d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"
            fill="#ffffff"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
