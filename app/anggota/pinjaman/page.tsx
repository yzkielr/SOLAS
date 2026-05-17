"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { shortAddr, formatRupiah } from "@/lib/utils";

// ── HELPER FUNCTIONS ──
function hitungCreditScore(penghasilan: number, sisaPinjaman: number): number {
  const skorPenghasilan  = Math.min(Math.round((penghasilan / 10_000_000) * 40), 40);
  const skorRiwayat      = sisaPinjaman === 0 ? 35 : 20;
  const skorKeanggotaan  = 25;
  return Math.min(skorPenghasilan + skorRiwayat + skorKeanggotaan, 100);
}

function hitungBatasPinjaman(penghasilan: number, sisaPinjaman: number): number {
  const score = hitungCreditScore(penghasilan, sisaPinjaman);
  if (score >= 80) return penghasilan * 6;
  if (score >= 60) return penghasilan * 3;
  if (score >= 40) return penghasilan * 1.5;
  return penghasilan * 0.5;
}

function scoreColor(score: number) {
  if (score >= 70) return "var(--emerald)";
  if (score >= 40) return "var(--amber)";
  return "var(--red)";
}

function scoreLabel(score: number) {
  if (score >= 80) return "Sangat Baik";
  if (score >= 60) return "Baik";
  if (score >= 40) return "Cukup";
  return "Kurang";
}

const PENJAMIN_OPTIONS = [
  { nama: "Bu Tini W.",   simpanan: "Rp3.000.000", wallet: "8mZP...cA" },
  { nama: "Pak Budi S.",  simpanan: "Rp4.000.000", wallet: "9mAB...kL" },
  { nama: "Bu Ani R.",    simpanan: "Rp2.000.000", wallet: "3pQR...nM" },
];

const SIS_PINJAMAN_AKTIF = 1_200_000;

type Step = 1 | 2 | 3 | 4;

export default function AjukanPinjamanPage() {
  const { connected, publicKey, disconnect } = useWallet();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Form state
  const [step, setStep]                     = useState<Step>(1);
  const [penghasilan, setPenghasilan]       = useState(0);
  const [penjamin, setPenjamin]             = useState<string[]>([]);
  const [ajukanJumlah, setAjukanJumlah]     = useState(0);
  const [tujuan, setTujuan]                 = useState("");
  const [keterangan, setKeterangan]         = useState("");
  const [showSuccess, setShowSuccess]       = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (mounted && !connected) router.push("/"); }, [mounted, connected, router]);

  if (!mounted) return null;

  const score    = hitungCreditScore(penghasilan, SIS_PINJAMAN_AKTIF);
  const batas    = hitungBatasPinjaman(penghasilan, SIS_PINJAMAN_AKTIF);
  const cicilan  = Math.round(ajukanJumlah / 12) + Math.round(ajukanJumlah * 0.02);
  const total    = ajukanJumlah + Math.round(ajukanJumlah * 0.02 * 12);
  const rasio    = penghasilan > 0 ? Math.round((cicilan / penghasilan) * 100) : 0;
  const eligible = ajukanJumlah > 0 && ajukanJumlah <= batas && penghasilan > 0;

  const handleTogglePenjamin = (nama: string) => {
    setPenjamin(prev =>
      prev.includes(nama) ? prev.filter(p => p !== nama) : [...prev, nama]
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      {/* TOPBAR */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: "rgba(10,13,15,0.95)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
        padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button
            onClick={() => step > 1 ? setStep(s => (s - 1) as Step) : router.push("/anggota")}
            style={{ background: "none", border: "none", color: "var(--text2)", cursor: "pointer", fontSize: 20, display: "flex", alignItems: "center" }}
          >
            ←
          </button>
          <div>
            <div className="font-serif" style={{ fontSize: 16, color: "var(--text)" }}>Ajukan Pinjaman</div>
            <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)" }}>Koperasi Maju Bersama</div>
          </div>
        </div>
        <div className="font-mono" style={{
          fontSize: 11, color: "var(--text2)",
          background: "var(--surface)", border: "1px solid var(--border)",
          padding: "5px 12px", borderRadius: 99,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--emerald)" }} />
          {shortAddr(publicKey?.toBase58() ?? "")}
        </div>
      </div>

      {/* STEP INDICATOR */}
      <div style={{ padding: "20px 24px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 0, maxWidth: 560, margin: "0 auto" }}>
          {[
            { num: 1, label: "Penghasilan" },
            { num: 2, label: "Penjamin" },
            { num: 3, label: "Detail Pinjaman" },
            { num: 4, label: "Review" },
          ].map((s, i) => (
            <div key={s.num} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: step > s.num ? "var(--emerald)" : step === s.num ? "var(--emerald-dim)" : "var(--surface)",
                  border: `2px solid ${step >= s.num ? "var(--emerald)" : "var(--border)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 600,
                  color: step > s.num ? "var(--bg)" : step === s.num ? "var(--emerald)" : "var(--text3)",
                  transition: "all 0.3s",
                }}>
                  {step > s.num ? "✓" : s.num}
                </div>
                <div style={{ fontSize: 10, color: step >= s.num ? "var(--emerald)" : "var(--text3)", whiteSpace: "nowrap" }}>
                  {s.label}
                </div>
              </div>
              {i < 3 && (
                <div style={{
                  flex: 1, height: 2, margin: "0 4px", marginBottom: 18,
                  background: step > s.num ? "var(--emerald)" : "var(--border)",
                  transition: "background 0.3s",
                }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 24px 40px", animation: "fadeIn 0.3s ease" }}>

        {/* ── STEP 1: PENGHASILAN & CREDIT SCORE ── */}
        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div className="font-serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 6, letterSpacing: -0.5 }}>
                Berapa penghasilan bulananmu?
              </div>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
                Kami gunakan ini untuk menghitung credit score dan batas pinjaman yang sesuai kemampuanmu.
              </div>
            </div>

            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
              <label className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 10 }}>
                Penghasilan Bulanan (IDR)
              </label>
              <input
                type="number"
                value={penghasilan || ""}
                onChange={e => setPenghasilan(Number(e.target.value))}
                placeholder="cth: 4000000"
                autoFocus
                style={{
                  width: "100%", background: "var(--bg)",
                  border: "1px solid var(--border)", borderRadius: 8,
                  padding: "14px 16px", fontFamily: "'DM Mono', monospace",
                  fontSize: 20, fontWeight: 500, color: "var(--text)", outline: "none",
                  marginBottom: 8,
                }}
              />
              <div style={{ fontSize: 11, color: "var(--text3)" }}>
                Termasuk gaji, pendapatan usaha, atau penghasilan rutin lainnya
              </div>
            </div>

            {/* Credit score card */}
            {penghasilan > 0 && (
              <div style={{ background: "var(--surface)", border: `1px solid ${scoreColor(score)}30`, borderRadius: 12, padding: 20, animation: "fadeIn 0.3s ease" }}>
                <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
                  Credit Score Kamu
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                  {/* Score circle */}
                  <div style={{
                    width: 80, height: 80, borderRadius: "50%",
                    border: `3px solid ${scoreColor(score)}`,
                    background: `${scoreColor(score)}15`,
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <div className="font-serif" style={{ fontSize: 26, fontWeight: 400, color: scoreColor(score), lineHeight: 1 }}>{score}</div>
                    <div style={{ fontSize: 9, color: scoreColor(score), opacity: 0.8 }}>/ 100</div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 500, color: scoreColor(score), marginBottom: 4 }}>
                      {scoreLabel(score)}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 8 }}>
                      Eligible meminjam hingga
                    </div>
                    <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", letterSpacing: -0.5 }}>
                      {formatRupiah(batas)}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ height: 6, background: "var(--bg)", borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
                  <div style={{
                    height: "100%", borderRadius: 99,
                    width: `${score}%`,
                    background: `linear-gradient(90deg, ${scoreColor(score)}, ${scoreColor(score)}99)`,
                    transition: "width 0.6s ease",
                  }} />
                </div>

                {/* Faktor penilaian */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "Penghasilan bulanan", nilai: Math.min(Math.round((penghasilan / 10_000_000) * 40), 40), maks: 40, icon: "💰" },
                    { label: "Riwayat pembayaran", nilai: (SIS_PINJAMAN_AKTIF as unknown as number) === 0 ? 35 : 20, maks: .3 },
                    { label: "Lama keanggotaan",    nilai: 25, maks: 25, icon: "🕐" },
                  ].map(f => (
                    <div key={f.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 14, width: 20 }}>{f.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                          <span style={{ fontSize: 11, color: "var(--text2)" }}>{f.label}</span>
                          <span className="font-mono" style={{ fontSize: 11, color: "var(--text3)" }}>{f.nilai}/{f.maks}</span>
                        </div>
                        <div style={{ height: 4, background: "var(--bg)", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ height: "100%", borderRadius: 99, width: `${(f.nilai / f.maks) * 100}%`, background: "var(--emerald)", transition: "width 0.5s ease" }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {score < 40 && (
                  <div style={{ marginTop: 12, padding: "10px 12px", background: "var(--amber-dim)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 8, fontSize: 12, color: "var(--amber)", lineHeight: 1.5 }}>
                    ⚠ Score kamu masih rendah. Tambahkan penjamin di langkah berikutnya untuk meningkatkan batas pinjaman.
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => { if (penghasilan > 0) setStep(2); }}
              disabled={penghasilan <= 0}
              style={{
                width: "100%", fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 500,
                color: penghasilan <= 0 ? "var(--text3)" : "var(--bg)",
                background: penghasilan <= 0 ? "var(--surface2)" : "var(--emerald)",
                border: "none", borderRadius: 10, padding: "14px 20px",
                cursor: penghasilan <= 0 ? "not-allowed" : "pointer", transition: "all 0.2s",
              }}
            >
              Lanjut — Pilih Penjamin →
            </button>
          </div>
        )}

        {/* ── STEP 2: PENJAMIN ── */}
        {step === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div className="font-serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 6, letterSpacing: -0.5 }}>
                Pilih Penjamin
              </div>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
                Penjamin opsional tapi meningkatkan credit score dan batas pinjaman. Penjamin bertanggung jawab jika kamu gagal bayar.
              </div>
            </div>

            {/* Bonus score indicator */}
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 24 }}>⚡</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: "var(--text)", marginBottom: 2 }}>
                  Score dengan penjamin: <strong style={{ color: "var(--emerald)" }}>{Math.min(score + penjamin.length * 10, 100)}/100</strong>
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)" }}>
                  Batas pinjaman: <strong>{formatRupiah(hitungBatasPinjaman(penghasilan + penjamin.length * 1_000_000, SIS_PINJAMAN_AKTIF))}</strong>
                </div>
              </div>
            </div>

            {/* Daftar penjamin */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {PENJAMIN_OPTIONS.map(p => (
                <div
                  key={p.nama}
                  onClick={() => handleTogglePenjamin(p.nama)}
                  style={{
                    padding: "16px 18px", borderRadius: 12, cursor: "pointer",
                    border: `1px solid ${penjamin.includes(p.nama) ? "var(--emerald)" : "var(--border)"}`,
                    background: penjamin.includes(p.nama) ? "var(--emerald-dim)" : "var(--surface)",
                    transition: "all 0.2s",
                    display: "flex", alignItems: "center", gap: 14,
                  }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                    border: `2px solid ${penjamin.includes(p.nama) ? "var(--emerald)" : "var(--text3)"}`,
                    background: penjamin.includes(p.nama) ? "var(--emerald)" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, color: "var(--bg)",
                  }}>
                    {penjamin.includes(p.nama) && "✓"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 2 }}>{p.nama}</div>
                    <div className="font-mono" style={{ fontSize: 11, color: "var(--text3)" }}>{p.wallet}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 2 }}>Simpanan</div>
                    <div className="font-mono" style={{ fontSize: 12, color: "var(--text)" }}>{p.simpanan}</div>
                  </div>
                  {penjamin.includes(p.nama) && (
                    <div style={{ fontSize: 11, fontWeight: 500, padding: "3px 8px", borderRadius: 99, background: "var(--emerald)", color: "var(--bg)" }}>
                      +10 score
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ fontSize: 12, color: "var(--text3)", textAlign: "center", lineHeight: 1.6 }}>
              Penjamin akan mendapat notifikasi dan harus menyetujui sebelum pinjaman dicairkan
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, fontFamily: "'Figtree', sans-serif", fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 16px", cursor: "pointer" }}>
                ← Kembali
              </button>
              <button onClick={() => setStep(3)} style={{ flex: 2, fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 500, color: "var(--bg)", background: "var(--emerald)", border: "none", borderRadius: 10, padding: "12px 16px", cursor: "pointer" }}>
                {penjamin.length > 0 ? `Lanjut dengan ${penjamin.length} penjamin →` : "Lanjut tanpa penjamin →"}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: DETAIL PINJAMAN ── */}
        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div className="font-serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 6, letterSpacing: -0.5 }}>
                Detail Pinjaman
              </div>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
                Batas pinjaman kamu: <strong style={{ color: "var(--emerald)" }}>{formatRupiah(batas)}</strong>
              </div>
            </div>

            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Jumlah */}
              <div>
                <label className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 8 }}>
                  Jumlah Pinjaman (IDR)
                </label>
                <input
                  type="number"
                  value={ajukanJumlah || ""}
                  onChange={e => setAjukanJumlah(Number(e.target.value))}
                  placeholder="cth: 2000000"
                  style={{
                    width: "100%", background: "var(--bg)",
                    border: `1px solid ${ajukanJumlah > batas && ajukanJumlah > 0 ? "rgba(248,113,113,0.5)" : "var(--border)"}`,
                    borderRadius: 8, padding: "12px 14px",
                    fontFamily: "'DM Mono', monospace", fontSize: 18, fontWeight: 500,
                    color: "var(--text)", outline: "none",
                  }}
                />
                {ajukanJumlah > batas && ajukanJumlah > 0 && (
                  <div style={{ fontSize: 11, color: "var(--red)", marginTop: 5 }}>✕ Melebihi batas {formatRupiah(batas)}</div>
                )}
                {ajukanJumlah > 0 && ajukanJumlah <= batas && (
                  <div style={{ fontSize: 11, color: "var(--emerald)", marginTop: 5 }}>✓ Dalam batas eligible</div>
                )}
              </div>

              {/* Slider quick select */}
              {batas > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {[0.25, 0.5, 0.75, 1].map(p => (
                    <button
                      key={p}
                      onClick={() => setAjukanJumlah(Math.round(batas * p))}
                      style={{
                        flex: 1, minWidth: 60,
                        fontFamily: "'DM Mono', sans-serif", fontSize: 11,
                        color: ajukanJumlah === Math.round(batas * p) ? "var(--bg)" : "var(--text2)",
                        background: ajukanJumlah === Math.round(batas * p) ? "var(--emerald)" : "var(--bg)",
                        border: "1px solid var(--border)", borderRadius: 6,
                        padding: "6px 4px", cursor: "pointer", transition: "all 0.15s",
                      }}
                    >
                      {Math.round(p * 100)}%
                    </button>
                  ))}
                </div>
              )}

              {/* Tujuan */}
              <div>
                <label className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 8 }}>
                  Tujuan Pinjaman
                </label>
                <select
                  value={tujuan}
                  onChange={e => setTujuan(e.target.value)}
                  style={{
                    width: "100%", background: "var(--bg)",
                    border: "1px solid var(--border)", borderRadius: 8,
                    padding: "10px 14px", fontFamily: "'Figtree', sans-serif",
                    fontSize: 13, color: tujuan ? "var(--text)" : "var(--text3)", outline: "none",
                  }}
                >
                  <option value="">Pilih tujuan...</option>
                  <option>Modal usaha</option>
                  <option>Kebutuhan pendidikan</option>
                  <option>Kebutuhan kesehatan</option>
                  <option>Renovasi rumah</option>
                  <option>Kebutuhan lainnya</option>
                </select>
              </div>

              {/* Keterangan */}
              <div>
                <label className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 8 }}>
                  Keterangan Tambahan (opsional)
                </label>
                <textarea
                  value={keterangan}
                  onChange={e => setKeterangan(e.target.value)}
                  placeholder="Ceritakan sedikit tentang kebutuhan pinjamanmu..."
                  rows={3}
                  style={{
                    width: "100%", background: "var(--bg)",
                    border: "1px solid var(--border)", borderRadius: 8,
                    padding: "10px 14px", fontFamily: "'Figtree', sans-serif",
                    fontSize: 13, color: "var(--text)", outline: "none",
                    resize: "none", lineHeight: 1.6,
                  }}
                />
              </div>
            </div>

            {/* Simulasi cicilan */}
            {ajukanJumlah > 0 && ajukanJumlah <= batas && (
              <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 18, animation: "fadeIn 0.3s ease" }}>
                <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
                  Simulasi Cicilan
                </div>
                {[
                  { label: "Jumlah pinjaman",   value: formatRupiah(ajukanJumlah),    color: "var(--text)" },
                  { label: "Bunga/bulan",        value: "2%",                          color: "var(--text)" },
                  { label: "Tenor",              value: "12 bulan",                    color: "var(--text)" },
                  { label: "Cicilan/bulan",      value: formatRupiah(cicilan),         color: "var(--text)" },
                  { label: "Rasio cicilan/gaji", value: `${rasio}%`,                   color: rasio > 30 ? "var(--red)" : "var(--emerald)" },
                  { label: "Total dikembalikan", value: formatRupiah(total),           color: "var(--text)" },
                ].map(r => (
                  <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                    <span style={{ color: "var(--text2)" }}>{r.label}</span>
                    <span className="font-mono" style={{ color: r.color, fontSize: 12, fontWeight: 500 }}>{r.value}</span>
                  </div>
                ))}
                {rasio > 30 && (
                  <div style={{ marginTop: 10, fontSize: 11, color: "var(--amber)", background: "var(--amber-dim)", padding: "8px 12px", borderRadius: 6 }}>
                    ⚠ Cicilan melebihi 30% penghasilan — pertimbangkan kurangi jumlah pinjaman
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(2)} style={{ flex: 1, fontFamily: "'Figtree', sans-serif", fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 16px", cursor: "pointer" }}>
                ← Kembali
              </button>
              <button
                onClick={() => { if (eligible && tujuan) setStep(4); }}
                disabled={!eligible || !tujuan}
                style={{
                  flex: 2, fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 500,
                  color: (!eligible || !tujuan) ? "var(--text3)" : "var(--bg)",
                  background: (!eligible || !tujuan) ? "var(--surface2)" : "var(--emerald)",
                  border: "none", borderRadius: 10, padding: "12px 16px",
                  cursor: (!eligible || !tujuan) ? "not-allowed" : "pointer", transition: "all 0.2s",
                }}
              >
                Review Pengajuan →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 4: REVIEW & KONFIRMASI ── */}
        {step === 4 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div className="font-serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 6, letterSpacing: -0.5 }}>
                Review Pengajuan
              </div>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
                Periksa kembali detail pinjaman sebelum mengirim ke pengurus.
              </div>
            </div>

            {/* Summary card */}
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: "14px 18px", background: "var(--emerald-dim)", borderBottom: "1px solid rgba(16,185,129,0.15)" }}>
                <div style={{ fontSize: 12, color: "var(--emerald)", marginBottom: 2 }}>Jumlah Pinjaman</div>
                <div className="font-serif" style={{ fontSize: 28, color: "var(--emerald)", letterSpacing: -1 }}>{formatRupiah(ajukanJumlah)}</div>
              </div>

              <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 0 }}>
                {[
                  { label: "Tujuan",           value: tujuan },
                  { label: "Penghasilan",      value: formatRupiah(penghasilan) },
                  { label: "Credit Score",     value: `${Math.min(score + penjamin.length * 10, 100)}/100 — ${scoreLabel(Math.min(score + penjamin.length * 10, 100))}` },
                  { label: "Penjamin",         value: penjamin.length > 0 ? penjamin.join(", ") : "Tidak ada" },
                  { label: "Cicilan/bulan",    value: formatRupiah(cicilan) },
                  { label: "Total kembali",    value: formatRupiah(total) },
                  { label: "Keterangan",       value: keterangan || "—" },
                ].map((r, i) => (
                  <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: i < 6 ? "1px solid var(--border)" : "none", gap: 12 }}>
                    <span style={{ fontSize: 12, color: "var(--text2)", flexShrink: 0 }}>{r.label}</span>
                    <span style={{ fontSize: 13, color: "var(--text)", textAlign: "right", fontFamily: r.label === "Credit Score" ? "'DM Mono', monospace" : "inherit", fontSize: 12 }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 10, padding: "12px 16px", fontSize: 12, color: "var(--emerald)", lineHeight: 1.6 }}>
              ✦ Pengajuan ini akan dikirim ke pengurus koperasi. Pengurus akan mereview dalam 1-2 hari kerja dan menghubungi kamu via dashboard.
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(3)} style={{ flex: 1, fontFamily: "'Figtree', sans-serif", fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 16px", cursor: "pointer" }}>
                ← Ubah
              </button>
              <button
                onClick={() => setShowSuccess(true)}
                style={{ flex: 2, fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 500, color: "var(--bg)", background: "var(--emerald)", border: "none", borderRadius: 10, padding: "12px 16px", cursor: "pointer" }}
              >
                ✓ Kirim Pengajuan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── MODAL SUCCESS ── */}
      {showSuccess && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 20, padding: 32, maxWidth: 420, width: "100%", textAlign: "center", animation: "slideUp 0.3s ease" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--emerald-dim)", border: "2px solid var(--emerald)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>
              ✦
            </div>
            <div className="font-serif" style={{ fontSize: 24, color: "var(--text)", marginBottom: 8, letterSpacing: -0.5 }}>
              Pengajuan Terkirim!
            </div>
            <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, marginBottom: 20 }}>
              Pengajuan pinjaman sebesar <strong style={{ color: "var(--emerald)" }}>{formatRupiah(ajukanJumlah)}</strong> untuk <strong>{tujuan}</strong> telah dikirim ke pengurus koperasi.
            </p>

            <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 20, textAlign: "left" }}>
              <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Langkah Selanjutnya</div>
              {[
                "Pengurus akan mereview credit score dan dokumen kamu",
                penjamin.length > 0 ? `${penjamin.join(", ")} akan diminta konfirmasi sebagai penjamin` : "Tidak ada penjamin — pengurus akan review lebih ketat",
                "Keputusan dalam 1-2 hari kerja",
                "Dana cair langsung ke wallet kamu jika disetujui",
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, padding: "6px 0", borderBottom: i < 3 ? "1px solid var(--border)" : "none", fontSize: 12, color: "var(--text2)" }}>
                  <span style={{ color: "var(--emerald)", flexShrink: 0 }}>{i + 1}.</span>
                  <span>{s}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => router.push("/anggota")}
              style={{ width: "100%", fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 500, color: "var(--bg)", background: "var(--emerald)", border: "none", borderRadius: 10, padding: "13px 20px", cursor: "pointer" }}
            >
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}