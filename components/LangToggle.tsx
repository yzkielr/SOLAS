"use client";

import { useLang } from "@/lib/langContext";

export function LangToggle() {
  const { lang, toggle } = useLang();

  return (
    <button
      onClick={toggle}
      style={{
        display: "flex", alignItems: "center", gap: 0,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 99, overflow: "hidden",
        cursor: "pointer", padding: 0,
        fontSize: 11, fontFamily: "'DM Mono', monospace",
      }}
    >
      <span style={{
        padding: "5px 12px",
        background: lang === "id" ? "var(--emerald)" : "transparent",
        color: lang === "id" ? "var(--bg)" : "var(--text3)",
        fontWeight: lang === "id" ? 600 : 400,
        transition: "all 0.2s",
      }}>
        ID
      </span>
      <span style={{
        padding: "5px 12px",
        background: lang === "en" ? "var(--emerald)" : "transparent",
        color: lang === "en" ? "var(--bg)" : "var(--text3)",
        fontWeight: lang === "en" ? 600 : 400,
        transition: "all 0.2s",
      }}>
        EN
      </span>
    </button>
  );
}