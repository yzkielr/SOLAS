"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { shortAddr } from "@/lib/utils";
import { LangToggle } from "@/components/LangToggle";
import { useLang } from "@/lib/langContext";
import { t, tx } from "@/lib/i18n";

export default function Home() {
  const { connected, publicKey, disconnect } = useWallet();
  const { setVisible } = useWalletModal();
  const router = useRouter();
  const { lang } = useLang();

  // Kalau wallet sudah connect, role card bisa diklik
  const handleRole = (role: string) => {
    if (!connected) {
      setVisible(true);
      return;
    }
    if (role === "pengurus") router.push("/pengurus");
    else router.push("/anggota");
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg)" }}>

      {/* Glow effect */}
      <div style={{
        position: "fixed", top: -100, left: "50%",
        transform: "translateX(-50%)",
        width: 600, height: 600, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
        animation: "breathe 6s ease-in-out infinite",
      }} />

      <style>{`
        @keyframes breathe {
          0%,100% { transform: translateX(-50%) scale(1); opacity: 0.6; }
          50%      { transform: translateX(-50%) scale(1.15); opacity: 1; }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%      { transform: translateX(-8px); }
          40%      { transform: translateX(8px); }
          60%      { transform: translateX(-5px); }
          80%      { transform: translateX(5px); }
        }
      `}</style>

      {/* NAVBAR */}
      <nav style={{
        position: "relative", zIndex: 10,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "18px 40px",
        borderBottom: "1px solid var(--border)",
        background: "rgba(10,13,15,0.85)",
        backdropFilter: "blur(16px)",
        
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "var(--emerald)",
            boxShadow: "0 0 12px var(--emerald)",
            animation: "breathe 2s ease-in-out infinite",
          }} />
          <span className="font-serif" style={{ fontSize: 22, color: "var(--text)", letterSpacing: -0.5 }}>
            Solas
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Chain badge */}
          <div className="font-mono" style={{
            fontSize: 11, color: "var(--text2)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            padding: "5px 12px", borderRadius: 99,
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#9945ff" }} />
            Solana Devnet
          </div>

          {/* Wallet button */}
          {connected ? (
            <button
              onClick={() => disconnect()}
              style={{
                fontFamily: "'Figtree', sans-serif",
                fontSize: 13, fontWeight: 500,
                color: "var(--emerald)",
                background: "var(--surface2)",
                border: "1px solid var(--emerald-dim)",
                borderRadius: 99, padding: "9px 20px",
                cursor: "pointer",
                display: "flex", alignItems: "center", gap: 8,
              }}
            >
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--emerald)", boxShadow: "0 0 8px var(--emerald)" }} />
              {shortAddr(publicKey?.toBase58() || "")}
            </button>
          ) : (
            <button
              onClick={() => setVisible(true)}
              style={{
                fontFamily: "'Figtree', sans-serif",
                fontSize: 13, fontWeight: 500,
                color: "var(--bg)",
                background: "var(--emerald)",
                border: "none", borderRadius: 99,
                padding: "9px 20px", cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              ⬡ Connect Wallet
            </button>
          )}
        </div>
      </nav>

      {/* HERO */}
      <main style={{
        position: "relative", zIndex: 2,
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        textAlign: "center", padding: "80px 24px 60px",
        gap: 40,
      }}>
        {/* Eyebrow */}
        <div className="font-mono" style={{
          fontSize: 11, color: "var(--emerald)",
          letterSpacing: 2, textTransform: "uppercase",
          border: "1px solid var(--emerald-dim)",
          padding: "5px 14px", borderRadius: 99,
          background: "var(--emerald-dim)",
        }}>
          On-Chain Credit Union · Solana
        </div>

        {/* Title */}
        <h1 className="font-serif" style={{
          fontSize: "clamp(42px, 7vw, 76px)",
          fontWeight: 300, lineHeight: 1.1,
          letterSpacing: -2, color: "var(--text)",
          maxWidth: 680,
        }}>
          Cooperation without{" "}
          <em style={{ fontStyle: "italic", color: "var(--emerald)" }}>Corruption</em>
          <br />
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: 16, color: "var(--text2)",
          maxWidth: 440, lineHeight: 1.7,
          fontWeight: 300,
        }}>
          Transparent savings, automated yields, and immutable governance—protected by code, not promises.
        </p>

        {/* ROLE CARDS */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", width: "100%", maxWidth: 560 }}>
          {/* Pengurus */}
          <RoleCard
            icon="◈"
            title="Administrator"
            desc="Manage the treasury, approve loan requests, and distribute dividends to all members with one click."
            locked={!connected}
            onClick={() => handleRole("pengurus")}
          />
          {/* Anggota */}
          <RoleCard
            icon="◇"
            title="Member"
            desc="Track your balance, apply for loans, and receive automated earnings directly to your wallet."
            locked={!connected}
            onClick={() => handleRole("anggota")}
          />
        </div>

        {/* Lock notice */}
        {!connected && (
          <p className="font-mono" style={{ fontSize: 11, color: "var(--text3)" }}>
            ⎋ Hubungkan wallet terlebih dahulu untuk melanjutkan
          </p>
        )}
      </main>
    </div>
  );
}

// ─── ROLE CARD COMPONENT ───
function RoleCard({
  icon, title, desc, locked, onClick,
}: {
  icon: string;
  title: string;
  desc: string;
  locked: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        flex: 1, minWidth: 220,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 16, padding: "28px 24px",
        cursor: locked ? "not-allowed" : "pointer",
        opacity: locked ? 0.4 : 1,
        transition: "all 0.25s",
        textAlign: "left", position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={e => {
        if (locked) return;
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.15)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 40px rgba(0,0,0,0.3)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
    >
      <div style={{ fontSize: 28, marginBottom: 14 }}>{icon}</div>
      <div className="font-serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 6, letterSpacing: -0.5 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.6 }}>
        {desc}
      </div>
      <div style={{
        position: "absolute", right: 20, top: "50%",
        transform: "translateY(-50%)",
        color: "var(--text3)", fontSize: 18,
      }}>→</div>
    </div>
  );
}