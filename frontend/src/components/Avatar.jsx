"use client";

import Image from "next/image";

const PASTEL_PALETTES = [
  { bg: "#EAC4B2", text: "#5B3C34" },
  { bg: "#B9CBE8", text: "#324766" },
  { bg: "#E6C98B", text: "#5B441E" },
  { bg: "#B8D5C0", text: "#2A4D35" },
  { bg: "#D5B9E5", text: "#4D2D61" },
  { bg: "#E8B8B8", text: "#633030" }
];

const SIZE_MAP = {
  xs: { px: 28, text: "text-xs" },
  sm: { px: 36, text: "text-sm" },
  md: { px: 40, text: "text-sm" },
  lg: { px: 50, text: "text-base" },
  xl: { px: 84, text: "text-2xl" },
  "2xl": { px: 140, text: "text-4xl" }
};

function getPalette(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PASTEL_PALETTES[Math.abs(hash) % PASTEL_PALETTES.length];
}

export default function Avatar({
  src = "",
  name = "",
  username = "",
  size = "md",
  className = "",
  ring = false
}) {
  const { px, text } = SIZE_MAP[size] || SIZE_MAP.md;
  const label = (name || username || "U").trim();
  const initial = label.charAt(0).toUpperCase() || "U";
  const palette = getPalette(username || name || "snapspace");

  const avatarInner = src ? (
    <div
      className="relative overflow-hidden rounded-full border-2 border-white bg-[#F1F2F4]"
      style={{ width: px, height: px }}
    >
      <Image
        src={src}
        alt={label}
        width={px}
        height={px}
        className="h-full w-full object-cover"
        unoptimized={src.startsWith("blob:") || src.startsWith("data:")}
      />
    </div>
  ) : (
    <div
      aria-label={label}
      className={`flex shrink-0 select-none items-center justify-center rounded-full border-2 border-white font-bold ${text}`}
      style={{
        width: px,
        height: px,
        backgroundColor: palette.bg,
        color: palette.text
      }}
    >
      {initial}
    </div>
  );

  if (ring) {
    return (
      <div className={`story-ring inline-flex shrink-0 rounded-full p-[2.5px] ${className}`}>
        {avatarInner}
      </div>
    );
  }

  return <div className={`inline-flex shrink-0 ${className}`}>{avatarInner}</div>;
}

