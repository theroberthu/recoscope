import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SOCIAL_CARD_SAFE_WIDTH, SOCIAL_IMAGE_SIZE, type SocialCard } from "./social-image.mjs";

// Metadata modules are also imported by ordinary page functions, whose bundles
// do not include the image fonts. Read them only when actually rendering a PNG.
// Memoize the immutable local files across image requests; no font CDN is used.
let fontFiles: Promise<Buffer[]> | undefined;
function loadFonts() {
  return fontFiles ??= Promise.all([
    readFile(join(process.cwd(), "public/fonts/newsreader-og-regular.ttf")),
    readFile(join(process.cwd(), "public/fonts/recoscope-og-sans-regular.ttf")),
    readFile(join(process.cwd(), "public/fonts/recoscope-og-sans-semibold.ttf")),
  ]);
}
const palette = { paper: "#f2eee6", ink: "#2c2a27", secondary: "#696057", accent: "#914b37", line: "#cdc4b8" };

export async function renderSocialCard(card: SocialCard) {
  const [serif, sans, semibold] = await loadFonts();
  const titleSize = card.title.includes("\n") ? 59 : card.title.length > 70 ? 47 : card.title.length > 48 ? 55 : 67;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", background: palette.paper, color: palette.ink, fontFamily: "RecoScope Sans", borderBottom: `7px solid ${palette.accent}` }}>
      <div style={{ display: "flex", width: SOCIAL_CARD_SAFE_WIDTH, flexDirection: "column", alignItems: "center", paddingTop: 59, paddingBottom: 48, textAlign: "center" }}>
        <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "center", gap: 13, paddingBottom: 22, borderBottom: `1px solid ${palette.line}` }}>
          <svg width="42" height="42" viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="44" stroke={palette.accent} strokeWidth="6" /><circle cx="60" cy="60" r="28" stroke={palette.accent} strokeWidth="4" opacity="0.55" /><circle cx="60" cy="60" r="7" fill={palette.accent} /></svg>
          <span style={{ fontSize: 34, fontWeight: 600 }}>RecoScope</span>
        </div>
        <div style={{ display: "flex", width: "100%", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "18px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, justifyContent: "center", fontSize: 24, fontWeight: 600, color: palette.accent, marginBottom: 19 }}>
            {card.video && <svg width="16" height="17" viewBox="0 0 16 17"><path d="M2 1L15 8.5L2 16Z" fill={palette.accent} /></svg>}
            <span>{card.kicker}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", width: "100%", fontFamily: "Newsreader", fontSize: titleSize, lineHeight: 1.04, letterSpacing: "-0.02em" }}>
            {card.title.split("\n").map((line) => <div key={line} style={{ display: "flex", justifyContent: "center" }}>{line}</div>)}
          </div>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 28, lineHeight: 1.2, color: palette.secondary, marginTop: 19, width: 565 }}>{card.subtitle}</div>
        </div>
        <div style={{ display: "flex", width: "100%", flexDirection: "column", alignItems: "center", gap: 6, paddingTop: 17, borderTop: `1px solid ${palette.line}`, fontSize: 22 }}>
          <span style={{ color: palette.secondary }}>{card.context}</span>
          <span style={{ fontWeight: 600 }}>getrecoscope.com</span>
        </div>
      </div>
    </div>,
    { ...SOCIAL_IMAGE_SIZE, fonts: [
      { name: "Newsreader", data: serif, weight: 400, style: "normal" },
      { name: "RecoScope Sans", data: sans, weight: 400, style: "normal" },
      { name: "RecoScope Sans", data: semibold, weight: 600, style: "normal" },
    ], headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400" } },
  );
}
