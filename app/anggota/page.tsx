"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { shortAddr, formatRupiah, hitungPorsi } from "@/lib/utils";
import { useTransaksi } from "@/hooks/useTransaksi";
import { useKoperasi } from "@/hooks/useKoperasi";
import { PublicKey } from "@solana/web3.js";

// ── DATA DEMO ──
const DEMO = {
  anggota: {
    nama: "Bu Sari Dewi",
    wallet: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    simpanan: 6_000_000,
    totalSimpananKoperasi: 45_000_000,
    totalSHU: 480_000,
    sisaPinjaman: 1_200_000,
    bisaDipinjam: 3_600_000,
    bergabung: "Maret 2021",
    koperasi: "Koperasi Maju Bersama",
  },
  riwayat: [
    { tanggal: "01 Apr 2026", keterangan: "SHU Maret 2026",    jumlah: 59_185,    tipe: "shu",      tx: "3f7k...9m" },
    { tanggal: "15 Mar 2026", keterangan: "Simpanan Rutin",    jumlah: 500_000,   tipe: "simpanan", tx: "8a2p...4x" },
    { tanggal: "01 Mar 2026", keterangan: "SHU Februari 2026", jumlah: 55_000,    tipe: "shu",      tx: "1q9r...7n" },
    { tanggal: "10 Feb 2026", keterangan: "Cicilan ke-3",      jumlah: -224_000,  tipe: "cicilan",  tx: "5b3d...2k" },
    { tanggal: "15 Jan 2026", keterangan: "Simpanan Rutin",    jumlah: 500_000,   tipe: "simpanan", tx: "9pLM...fR" },
    { tanggal: "01 Jan 2026", keterangan: "SHU Januari 2026",  jumlah: 52_000,    tipe: "shu",      tx: "2yNK...vB" },
    { tanggal: "10 Dec 2025", keterangan: "Cicilan ke-2",      jumlah: -224_000,  tipe: "cicilan",  tx: "4hDF...mP" },
  ],
  pinjaman: {
    aktif: true,
    jumlahAwal: 2_000_000,
    sisaHutang: 1_200_000,
    cicilanPerBulan: 200_000,
    bunga: 24_000,
    jatuhTempo: "15 Mei 2026",
    hariLagi: 23,
    tenor: 12,
    cicikanKe: 4,
  },
};

type Page       = "saldo" | "riwayat" | "pinjaman";
type RiwayatTab = "semua" | "shu" | "simpanan" | "cicilan";

export default function AnggotaPage() {
  const { connected, publicKey, disconnect } = useWallet();
  const { deposit, loading: loadingTx } = useTransaksi();
  const { koperasi } = useKoperasi();
  const router = useRouter();
  const [page, setPage]             = useState<Page>("saldo");
  const [riwayatTab, setRiwayatTab] = useState<RiwayatTab>("semua");
  const [showAjukan, setShowAjukan] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showBayarCicilan, setShowBayarCicilan] = useState(false);
  const [loadingBayar, setLoadingBayar]         = useState(false);
  const [txBayar, setTxBayar]                   = useState<string | null>(null);
  const [errorBayar, setErrorBayar]             = useState<string | null>(null);
  const [ajukanJumlah, setAjukanJumlah] = useState(1_000_000);
  const [showNotif, setShowNotif]   = useState(true);
  const [penghasilan, setPenghasilan]       = useState(0);
  const [penjamin, setPenjamin]             = useState("");
  const [tujuanPinjaman, setTujuanPinjaman] = useState("");
  

  useEffect(() => {
    if (!connected) router.push("/");
  }, [connected, router]);

  const handleBayarCicilan = async () => {
  if (!publicKey) return;
  setLoadingBayar(true);
  setErrorBayar(null);

  try {
    // Pengurus koperasi Phantom
    const PENGURUS = new PublicKey("8TkcL29VAkXpuDappJprrv1wdB3t4ZigmyvwCUi2D5yA");

    const { getKoperasiPDA } = await import("@/lib/program");
    const [koperasiPDA] = getKoperasiPDA(PENGURUS);

    // Cicilan = 224.000 token (dalam unit terkecil 9 decimals)
    // Untuk demo kita pakai 1 token dulu supaya tidak error saldo
    const jumlahCicilan = 1 * 1e9;

    const tx = await deposit(koperasiPDA, PENGURUS, jumlahCicilan);
    if (tx) {
      setTxBayar(tx);
    } else {
      setErrorBayar("Transaksi gagal. Pastikan wallet punya cukup token.");
    }
  } catch (e: any) {
    setErrorBayar(e.message ?? "Transaksi gagal");
  } finally {
    setLoadingBayar(false);
  }
};

  const porsi = hitungPorsi(DEMO.anggota.simpanan, DEMO.anggota.totalSimpananKoperasi);

  const riwayatFiltered = DEMO.riwayat.filter(r =>
    riwayatTab === "semua" ? true : r.tipe === riwayatTab
  );

  const cicilanTotal = DEMO.pinjaman.cicilanPerBulan + DEMO.pinjaman.bunga;
  const eligiblePinjam = ajukanJumlah <= DEMO.anggota.bisaDipinjam;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 224, flexShrink: 0,
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 20,
      }}>
        {/* Brand */}
        <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
          <span className="font-serif" style={{ fontSize: 18, color: "var(--text)" }}>Solas</span>
          <span className="font-mono" style={{ fontSize: 9, color: "var(--emerald)", background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.2)", padding: "2px 7px", borderRadius: 99 }}>DEVNET</span>
        </div>

        {/* Wallet */}
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
          <div className="font-mono" style={{ fontSize: 9, color: "var(--text3)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 5 }}>Connected</div>
          <div className="font-mono" style={{ fontSize: 11, color: "var(--emerald)", display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--emerald)", boxShadow: "0 0 6px var(--emerald)", flexShrink: 0 }} />
            {shortAddr(publicKey?.toBase58() ?? "")}
          </div>
        </div>

        {/* Koperasi info */}
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
          <div className="font-mono" style={{ fontSize: 9, color: "var(--text3)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 5 }}>Koperasi</div>
          <div style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>{DEMO.anggota.koperasi}</div>
          <div className="font-mono" style={{ fontSize: 10, color: "var(--emerald)", marginTop: 4 }}>{porsi} kepemilikan</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
          <div className="font-mono" style={{ fontSize: 9, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", padding: "8px 10px 4px" }}>Anggota</div>
          <NavItem icon="◈" label="Saldo Saya"   active={page === "saldo"}    onClick={() => setPage("saldo")}    />
          <NavItem icon="↻" label="Riwayat"       active={page === "riwayat"} onClick={() => setPage("riwayat")} />
          <NavItem icon="⊕" label="Pinjaman"      active={page === "pinjaman"} onClick={() => setPage("pinjaman")} />
        </nav>

        {/* Disconnect */}
        <div style={{ padding: "14px 10px", borderTop: "1px solid var(--border)" }}>
          <button
            onClick={() => { disconnect(); router.push("/"); }}
            style={{
              width: "100%", fontFamily: "'Figtree', sans-serif",
              fontSize: 12, color: "var(--text3)",
              background: "transparent", border: "1px solid var(--border)",
              borderRadius: 8, padding: "8px 12px", cursor: "pointer",
              textAlign: "left", display: "flex", alignItems: "center", gap: 8,
            }}
          >
            ⎋ Disconnect Wallet
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ marginLeft: 224, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* Topbar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          background: "rgba(10,13,15,0.9)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)",
          padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div className="font-serif" style={{ fontSize: 16, color: "var(--text)" }}>
              {page === "saldo"    && "Saldo Saya"}
              {page === "riwayat" && "Riwayat Transaksi"}
              {page === "pinjaman"&& "Pinjaman Saya"}
            </div>
            <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>{DEMO.anggota.koperasi}</div>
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

        {/* ── SALDO ── */}
        {page === "saldo" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Notif SHU masuk */}
            {showNotif && (
              <div style={{
                background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.2)",
                borderRadius: 12, padding: "14px 18px",
                display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
              }}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ fontSize: 16, flexShrink: 0 }}>🎉</div>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--emerald)", marginBottom: 2, fontSize: 13 }}>
                      SHU April 2026 Baru Masuk!
                    </div>
                    <div style={{ fontSize: 12, color: "var(--emerald)", opacity: 0.85, lineHeight: 1.5 }}>
                      {formatRupiah(59_185)} telah masuk ke wallet kamu — hasil dari simpanan {formatRupiah(DEMO.anggota.simpanan)} ({porsi} dari total koperasi).
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowNotif(false)} style={{ background: "none", border: "none", color: "var(--emerald)", cursor: "pointer", fontSize: 16, flexShrink: 0 }}>✕</button>
              </div>
            )}

            {/* Hero card simpanan */}
            <div style={{
              background: "linear-gradient(135deg, #0d6b49, #1a9e6e)",
              borderRadius: 16, padding: "28px 24px",
              textAlign: "center", position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
              <div style={{ position: "absolute", bottom: -20, left: -20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 8, letterSpacing: 0.5 }}>Total Simpanan Saya</div>
                <div className="font-serif" style={{ fontSize: 40, fontWeight: 300, color: "#fff", letterSpacing: -1, marginBottom: 8 }}>
                  {formatRupiah(DEMO.anggota.simpanan)}
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                  Porsi koperasi: <strong style={{ color: "#fff" }}>{porsi}</strong>
                  &nbsp;·&nbsp;
                  Bergabung sejak <strong style={{ color: "#fff" }}>{DEMO.anggota.bergabung}</strong>
                </div>
              </div>
            </div>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
              <MiniStat label="Total SHU Diterima" value={formatRupiah(DEMO.anggota.totalSHU)} color="emerald" />
              <MiniStat label="Sisa Pinjaman"      value={formatRupiah(DEMO.anggota.sisaPinjaman)} color="amber" />
              <MiniStat label="Bisa Dipinjam"      value={formatRupiah(DEMO.anggota.bisaDipinjam)} />
            </div>

            {/* Tombol aksi */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Btn full onClick={() => setPage("pinjaman")}>⊕ Tambah Simpanan</Btn>
              <BtnGhost full onClick={() => router.push("/anggota/pinjaman")}>↗ Ajukan Pinjaman</BtnGhost>
            </div>

            {/* Koperasi info */}
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
              <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Info Koperasi</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { label: "Total Anggota",     value: "80 anggota" },
                  { label: "Total Simpanan",    value: formatRupiah(DEMO.anggota.totalSimpananKoperasi) },
                  { label: "Dana Cadangan",     value: formatRupiah(4_500_000) },
                  { label: "Distribusi Terakhir", value: "1 April 2026" },
                ].map(r => (
                  <div key={r.label} style={{ padding: "10px 12px", background: "var(--bg)", borderRadius: 8 }}>
                    <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", marginBottom: 4 }}>{r.label}</div>
                    <div style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>{r.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── RIWAYAT ── */}
        {page === "riwayat" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="font-serif" style={{ fontSize: 20, color: "var(--text)" }}>Riwayat Transaksi</div>

            {/* Filter tabs */}
            <div style={{ display: "flex", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 4, width: "fit-content", gap: 0, flexWrap: "wrap" }}>
              {(["semua","shu","simpanan","cicilan"] as RiwayatTab[]).map(tab => (
                <div key={tab} onClick={() => setRiwayatTab(tab)} style={{
                  padding: "7px 16px", borderRadius: 7, cursor: "pointer",
                  fontSize: 12, fontWeight: 500, transition: "all 0.15s",
                  color: riwayatTab === tab ? "var(--text)" : "var(--text3)",
                  background: riwayatTab === tab ? "var(--surface2)" : "transparent",
                  border: riwayatTab === tab ? "1px solid var(--border2)" : "1px solid transparent",
                }}>
                  {tab === "semua" ? "Semua" : tab === "shu" ? "SHU" : tab === "simpanan" ? "Simpanan" : "Cicilan"}
                </div>
              ))}
            </div>

            {/* Tabel riwayat */}
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border)" }}>
                      {["Tanggal","Keterangan","Jumlah","Bukti On-chain"].map(h => (
                        <th key={h} className="font-mono" style={{ padding: "10px 14px", textAlign: "left", fontSize: 10, color: "var(--text3)", fontWeight: 400, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {riwayatFiltered.map((r, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <td className="font-mono" style={{ padding: "12px 14px", color: "var(--text3)", fontSize: 12, whiteSpace: "nowrap" }}>{r.tanggal}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <TipePill tipe={r.tipe as any} />
                            <span style={{ fontSize: 13, color: "var(--text2)" }}>{r.keterangan}</span>
                          </div>
                        </td>
                        <td className="font-mono" style={{ padding: "12px 14px", fontSize: 12, fontWeight: 500, whiteSpace: "nowrap",
                          color: r.jumlah > 0 ? "var(--emerald)" : "var(--red)" }}>
                          {r.jumlah > 0 ? "+" : ""}{formatRupiah(Math.abs(r.jumlah))}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span className="font-mono" style={{ fontSize: 11, color: "var(--blue)", cursor: "pointer" }}>
                            {r.tx} ↗
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "var(--text3)", fontFamily: "var(--font-dm-mono)" }}>
                  ✦ Semua transaksi tercatat permanen di Solana blockchain — tidak bisa diubah atau dihapus siapapun
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PINJAMAN ── */}
        {page === "pinjaman" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="font-serif" style={{ fontSize: 20, color: "var(--text)" }}>Pinjaman Saya</div>

            {/* Eligible notice */}
            <div style={{ background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 16 }}>✓</div>
              <div style={{ fontSize: 13, color: "var(--emerald)" }}>
                Kamu eligible meminjam maksimal{" "}
                <strong>{formatRupiah(DEMO.anggota.bisaDipinjam)}</strong>
                {" "}(60% dari simpanan {formatRupiah(DEMO.anggota.simpanan)})
              </div>
            </div>

            {/* Pinjaman aktif */}
            {DEMO.pinjaman.aktif && (
              <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div className="font-serif" style={{ fontSize: 17, color: "var(--text)" }}>Pinjaman Aktif</div>
                  <span style={{ fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 99, background: "var(--amber-dim)", color: "var(--amber)", display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--amber)", display: "inline-block" }} />
                    Cicilan ke-{DEMO.pinjaman.cicikanKe} dari {DEMO.pinjaman.tenor}
                  </span>
                </div>

                {/* Progress bar */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>
                    <span>Sudah dibayar</span>
                    <span>{formatRupiah(DEMO.pinjaman.jumlahAwal - DEMO.pinjaman.sisaHutang)} dari {formatRupiah(DEMO.pinjaman.jumlahAwal)}</span>
                  </div>
                  <div style={{ height: 6, background: "var(--bg)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: 99,
                      background: "linear-gradient(90deg, var(--emerald), var(--emerald2))",
                      width: `${((DEMO.pinjaman.jumlahAwal - DEMO.pinjaman.sisaHutang) / DEMO.pinjaman.jumlahAwal) * 100}%`,
                      transition: "width 0.5s ease",
                    }} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                  {[
                    { label: "Jumlah Awal",         value: formatRupiah(DEMO.pinjaman.jumlahAwal),     color: "var(--text)"    },
                    { label: "Sisa Hutang",          value: formatRupiah(DEMO.pinjaman.sisaHutang),    color: "var(--red)"     },
                    { label: "Cicilan per Bulan",    value: formatRupiah(cicilanTotal),                 color: "var(--text)"    },
                    { label: "Jatuh Tempo Berikutnya", value: `${DEMO.pinjaman.jatuhTempo} (${DEMO.pinjaman.hariLagi} hari lagi)`, color: "var(--amber)" },
                  ].map(r => (
                    <div key={r.label} style={{ padding: "12px 14px", background: "var(--bg)", borderRadius: 8 }}>
                      <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", marginBottom: 4 }}>{r.label}</div>
                      <div style={{ fontSize: 13, color: r.color, fontWeight: 500 }}>{r.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ background: "var(--amber-dim)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--amber)", marginBottom: 16, lineHeight: 1.5 }}>
                  ⚠ Jatuh tempo dalam <strong>{DEMO.pinjaman.hariLagi} hari</strong>. Pastikan saldo wallet kamu cukup untuk cicilan {formatRupiah(cicilanTotal)}.
                </div>

                <Btn full onClick={() => { setShowBayarCicilan(true); setTxBayar(null); setErrorBayar(null); }}>
                  ⊕ Bayar Cicilan Sekarang
                </Btn>
              </div>
            )}
            {/* ── MODAL: BAYAR CICILAN ── */}
{showBayarCicilan && (
  <Modal onClose={() => !loadingBayar && setShowBayarCicilan(false)}>
    {!txBayar ? (
      <>
        <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>
          Bayar Cicilan
        </div>
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
          Kamu akan membayar cicilan ke-{DEMO.pinjaman.cicikanKe + 1} dari {DEMO.pinjaman.tenor}.
        </p>

        {/* Detail cicilan */}
        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 16 }}>
          {[
            { label: "Pokok",         value: formatRupiah(DEMO.pinjaman.cicilanPerBulan) },
            { label: "Bunga (2%)",    value: formatRupiah(DEMO.pinjaman.bunga) },
            { label: "Total cicilan", value: formatRupiah(cicilanTotal), bold: true },
            { label: "Sisa setelah", value: formatRupiah(DEMO.pinjaman.sisaHutang - DEMO.pinjaman.cicilanPerBulan) },
          ].map(r => (
            <div key={r.label} style={{
              display: "flex", justifyContent: "space-between",
              padding: "8px 0", borderBottom: "1px solid var(--border)",
              fontSize: 13,
            }}>
              <span style={{ color: "var(--text2)" }}>{r.label}</span>
              <span className="font-mono" style={{ color: "var(--text)", fontWeight: r.bold ? 600 : 400, fontSize: 12 }}>
                {r.value}
              </span>
            </div>
          ))}
        </div>

        <div style={{
          background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.15)",
          borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--emerald)",
          lineHeight: 1.6, marginBottom: 16,
        }}>
          ✦ Phantom wallet akan meminta konfirmasi transaksi. Token akan langsung masuk ke vault koperasi.
        </div>

        {errorBayar && (
          <div style={{
            background: "var(--red-dim)", border: "1px solid rgba(248,113,113,0.2)",
            borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--red)",
            marginBottom: 16,
          }}>
            ✕ {errorBayar}
          </div>
        )}

        <Btn full onClick={handleBayarCicilan} disabled={loadingBayar}>
          {loadingBayar ? "⏳ Memproses transaksi..." : `⊕ Bayar ${formatRupiah(cicilanTotal)} Sekarang`}
        </Btn>
        <button
          onClick={() => setShowBayarCicilan(false)}
          disabled={loadingBayar}
          style={{
            width: "100%", marginTop: 8,
            fontFamily: "'Figtree',sans-serif", fontSize: 13,
            color: "var(--text2)", background: "transparent",
            border: "1px solid var(--border)", borderRadius: 8,
            padding: "9px 16px", cursor: loadingBayar ? "not-allowed" : "pointer",
          }}
        >
          Batal
        </button>
      </>
    ) : (
      /* Success state */
      <div style={{ textAlign: "center" }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%",
          background: "var(--emerald-dim)", border: "2px solid var(--emerald)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 16px", fontSize: 28,
        }}>✦</div>
        <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>
          Cicilan Berhasil Dibayar!
        </div>
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
          Cicilan ke-{DEMO.pinjaman.cicikanKe + 1} sebesar{" "}
          <strong style={{ color: "var(--emerald)" }}>{formatRupiah(cicilanTotal)}</strong>{" "}
          telah berhasil dibayarkan ke koperasi.
        </p>
        <div
          className="font-mono"
          onClick={() => window.open(`https://explorer.solana.com/tx/${txBayar}?cluster=devnet`)}
          style={{
            background: "var(--bg)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "10px 14px", fontSize: 11,
            color: "var(--blue)", marginBottom: 20, cursor: "pointer",
          }}
        >
          Tx: {txBayar.slice(0,8)}...{txBayar.slice(-6)} ↗ (Lihat di Explorer)
        </div>
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border)",
          borderRadius: 10, padding: 14, marginBottom: 20, textAlign: "left",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
            <span style={{ color: "var(--text2)" }}>Sisa hutang setelah bayar</span>
            <span className="font-mono" style={{ color: "var(--red)", fontSize: 12 }}>
              {formatRupiah(DEMO.pinjaman.sisaHutang - DEMO.pinjaman.cicilanPerBulan)}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--text2)" }}>Cicilan berikutnya</span>
            <span className="font-mono" style={{ color: "var(--text)", fontSize: 12 }}>
              15 Juni 2026
            </span>
          </div>
        </div>
        <Btn full onClick={() => { setShowBayarCicilan(false); setTxBayar(null); }}>
          Selesai
        </Btn>
      </div>
    )}
  </Modal>
)}
      </div>
        )}
      </main>

      {/* ── MODAL: KONFIRMASI AJUKAN ── */}
      {showAjukan && (
      <Modal onClose={() => setShowAjukan(false)}>
        <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>Konfirmasi Pengajuan</div>
        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
          Kamu akan mengajukan pinjaman sebesar{" "}
          <strong style={{ color: "var(--emerald)" }}>{formatRupiah(ajukanJumlah)}</strong>{" "}
          untuk <strong>{tujuanPinjaman}</strong>. Pengurus akan review dan menghubungi kamu.
        </p>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, marginBottom: 16 }}>
          {[
            { label: "Jumlah",          value: formatRupiah(ajukanJumlah) },
            { label: "Tujuan",          value: tujuanPinjaman },
            { label: "Credit score",    value: `${hitungCreditScore(penghasilan, DEMO.anggota.sisaPinjaman)}/100` },
            { label: "Penjamin",        value: penjamin || "Tidak ada" },
            { label: "Cicilan/bulan",   value: formatRupiah(Math.round(ajukanJumlah/12) + Math.round(ajukanJumlah*0.02)) },
            { label: "Total kembali",   value: formatRupiah(ajukanJumlah + Math.round(ajukanJumlah*0.02*12)) },
          ].map(r => (
            <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text2)" }}>{r.label}</span>
              <span className="font-mono" style={{ color: "var(--text)", fontSize: 12 }}>{r.value}</span>
            </div>
          ))}
        </div>

        <div style={{ background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--emerald)", marginBottom: 16, lineHeight: 1.6 }}>
          ✦ Data pengajuan akan tercatat on-chain. Pengurus akan melihat credit score dan detail penjamin sebelum memutuskan.
        </div>

        <Btn full onClick={() => { setShowAjukan(false); setTimeout(() => setShowSuccess(true), 400); }}>
          ✓ Konfirmasi Pengajuan
        </Btn>
        <button onClick={() => setShowAjukan(false)} style={{ width: "100%", marginTop: 8, fontFamily: "'Figtree',sans-serif", fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 16px", cursor: "pointer" }}>
          Batal
        </button>
      </Modal>
    )}

      {/* ── MODAL: SUCCESS ── */}
      {showSuccess && (
        <Modal onClose={() => setShowSuccess(false)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✦</div>
            <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>Pengajuan Terkirim!</div>
            <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
              Pengajuan pinjaman {formatRupiah(ajukanJumlah)} telah dikirim ke pengurus. Kamu akan menerima notifikasi setelah disetujui.
            </p>
            <div className="font-mono" style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 11, color: "var(--blue)", marginBottom: 20, cursor: "pointer" }}>
              Tx: 7mK9p...3nQ ↗ (Lihat di Explorer)
            </div>
            <Btn full onClick={() => setShowSuccess(false)}>Selesai</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

  // Hitung credit score berdasarkan penghasilan dan riwayat
  function hitungCreditScore(penghasilan: number, sisaPinjaman: number): number {
    // Faktor 1: Penghasilan (maks 40 poin)
    const skorPenghasilan = Math.min(Math.round((penghasilan / 10_000_000) * 40), 40);

    // Faktor 2: Riwayat pembayaran (maks 35 poin)
    // Tidak ada pinjaman aktif = riwayat bersih
    const skorRiwayat = sisaPinjaman === 0 ? 35 : 20;

    // Faktor 3: Lama keanggotaan (25 poin — fixed untuk demo)
    const skorKeanggotaan = 25;

    return Math.min(skorPenghasilan + skorRiwayat + skorKeanggotaan, 100);
  }

  // Hitung batas pinjaman berdasarkan score dan penghasilan
  function hitungBatasPinjaman(penghasilan: number, sisaPinjaman: number): number {
    const score = hitungCreditScore(penghasilan, sisaPinjaman);

    if (score >= 80) return penghasilan * 6;      // Bisa pinjam 6x gaji
    if (score >= 60) return penghasilan * 3;      // Bisa pinjam 3x gaji
    if (score >= 40) return penghasilan * 1.5;    // Bisa pinjam 1.5x gaji
    return penghasilan * 0.5;                     // Hanya 0.5x gaji
  }
// ── COMPONENTS ──

function NavItem({ icon, label, active, onClick }: { icon: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "9px 12px", borderRadius: 8, cursor: "pointer",
      color: active ? "var(--emerald)" : "var(--text2)",
      background: active ? "var(--emerald-dim)" : "transparent",
      border: active ? "1px solid rgba(16,185,129,0.15)" : "1px solid transparent",
      fontSize: 13, transition: "all 0.15s",
    }}>
      <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>{icon}</span>
      {label}
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 18px" }}>
      <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>{label}</div>
      <div className="font-serif" style={{ fontSize: 22, fontWeight: 400, letterSpacing: -0.5,
        color: color === "emerald" ? "var(--emerald)" : color === "amber" ? "var(--amber)" : "var(--text)" }}>
        {value}
      </div>
    </div>
  );
}

function TipePill({ tipe }: { tipe: "shu" | "simpanan" | "cicilan" }) {
  const map = {
    shu:      { bg: "var(--emerald-dim)", color: "var(--emerald)", label: "SHU"      },
    simpanan: { bg: "var(--blue-dim)",    color: "var(--blue)",    label: "Simpanan" },
    cicilan:  { bg: "var(--amber-dim)",   color: "var(--amber)",   label: "Cicilan"  },
  };
  const s = map[tipe];
  return (
    <span style={{ fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 99, background: s.bg, color: s.color, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
}

function Btn({ children, onClick, full, disabled }: { children: React.ReactNode; onClick: () => void; full?: boolean; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      fontFamily: "'Figtree', sans-serif", fontWeight: 500,
      fontSize: 13, color: disabled ? "var(--text3)" : "var(--bg)",
      background: disabled ? "var(--surface2)" : "var(--emerald)",
      border: "none", borderRadius: 8, padding: "9px 16px",
      cursor: disabled ? "not-allowed" : "pointer",
      width: full ? "100%" : "auto",
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
      transition: "all 0.15s",
    }}>
      {children}
    </button>
  );
}

function BtnGhost({ children, onClick, full }: { children: React.ReactNode; onClick: () => void; full?: boolean }) {
  return (
    <button onClick={onClick} style={{
      fontFamily: "'Figtree', sans-serif", fontWeight: 500,
      fontSize: 13, color: "var(--text2)",
      background: "transparent", border: "1px solid var(--border)",
      borderRadius: 8, padding: "9px 16px", cursor: "pointer",
      width: full ? "100%" : "auto",
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
    }}>
      {children}
    </button>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }} style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity:0; } to { transform: translateY(0); opacity:1; } }`}</style>
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border2)",
        borderRadius: 16, padding: 28, maxWidth: 420, width: "90%",
        animation: "slideUp 0.2s ease",
      }}>
        {children}
      </div>
    </div>
  );
}