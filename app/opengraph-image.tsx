import { ImageResponse } from "next/og";

export const alt =
  "Kalptaru Design Studio — Interior Design & Space Planning";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share image (Open Graph / Twitter), generated at the edge. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#f7f2e9",
          padding: "64px 72px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Arch motif */}
        <div
          style={{
            display: "flex",
            width: 300,
            height: 430,
            border: "2px solid #1b1814",
            borderBottom: "none",
            borderTopLeftRadius: 150,
            borderTopRightRadius: 150,
            alignItems: "flex-end",
            justifyContent: "center",
            paddingBottom: 36,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: "#a9824f",
              display: "flex",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            marginLeft: 64,
            flex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 6,
              color: "#a9824f",
              textTransform: "uppercase",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Kalptaru Design Studio
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 24,
              fontSize: 72,
              lineHeight: 1.08,
              color: "#1b1814",
            }}
          >
            <span>Interior Design</span>
            <span style={{ fontStyle: "italic", color: "#a9824f" }}>
              &amp; Space Planning
            </span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 32,
              width: 96,
              height: 4,
              backgroundColor: "#a9824f",
            }}
          />
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 26,
              color: "#5a5347",
              fontFamily: "Arial, sans-serif",
            }}
          >
            Homes &amp; workplaces — from first conversation to handover.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
