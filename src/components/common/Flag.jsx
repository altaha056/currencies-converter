import React from "react";

const KIND_FALLBACK = {
  crypto: "🪙",
  metal: "🥇",
  special: "🌐",
};

export default function Flag({ url, code, kind = "fiat", size = 32 }) {
  const fallback = KIND_FALLBACK[kind] || "💱";
  const dim = `${size}px`;
  if (!url) {
    return (
      <span
        className="inline-flex items-center justify-center rounded-full bg-slate-100 text-base dark:bg-slate-800"
        style={{ width: dim, height: dim }}
        aria-label={`${code} icon`}
      >
        {fallback}
      </span>
    );
  }
  return (
    <img
      src={url}
      alt={`${code} flag`}
      width={size}
      height={size}
      loading="lazy"
      className="rounded-full object-cover shadow-sm"
      style={{ width: dim, height: dim }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  );
}
