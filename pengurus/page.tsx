"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useRouter } from "next/navigation";
import { shortAddr, formatRupiah, hitungPorsi } from "@/lib/utils";
import { useKoperasi } from "@/hooks/useKoperasi";
import { useTransaksi } from "@/hooks/useTransaksi";

// ── DEMO DATA (fallback jika belum ada data on-chain) ──
const DEMO = {
  koperasi: {
    nama: "Koperasi Maju Bersama",
    totalSimpanan: 45_000_000,
    jumlahAnggota: 80,
    totalDipinjam: 28_000_000,
    danaCadangan: 4_500_000,
  },
  penyimpan: [
    { nama: "Bu Sari Dewi",     wallet: "7xKX...sU", simpanan: 6_000_000, shu: 480_000, bergabung: "Mar 2021", status: "Aktif" },
    { nama: "Pak Budi Santoso", wallet: "9mAB...kL", simpanan: 4_000_000, shu: 320_000, bergabung: "Jun 2021", status: "Aktif" },
    { nama: "Budianto Kusuma",  wallet: "4hDF...mP", simpanan: 3_900_000, shu: 312_000, bergabung: "Aug 2021", status: "Aktif" },
    { nama: "Bu Ani Rahayu",    wallet: "3pQR...nM", simpanan: 2_000_000, shu: 0,       bergabung: "Jan 2026", status: "Baru"  },
    { nama: "Pak Hendra W.",    wallet: "6cXZ...qT", simpanan: 1_500_000, shu: 120_000, bergabung: "Sep 2022", status: "Tidak Aktif" },
  ],
  peminjam: [
    { nama: "Pak Joko S.",  wallet: "2yNK...vB", jumlah: 8_000_000, sisa: 5_200_000, jatuhTempo: "15 Apr 2026", telatHari: 0,  status: "Lancar"    },
    { nama: "Bu Tini W.",   wallet: "8mZP...cA", jumlah: 3_000_000, sisa: 1_800_000, jatuhTempo: "22 Apr 2026", telatHari: 0,  status: "Lancar"    },
    { nama: "Pak Rudi H.",  wallet: "5kQW...xJ", jumlah: 5_000_000, sisa: 5_000_000, jatuhTempo: "01 Mar 2026", telatHari: 14, status: "Macet"     },
    { nama: "Bu Wati S.",   wallet: "9pLM...fR", jumlah: 2_500_000, sisa: 1_500_000, jatuhTempo: "15 Mar 2026", telatHari: 7,  status: "Terlambat" },
    { nama: "Pak Denny K.", wallet: "1rFG...hW", jumlah: 4_000_000, sisa: 2_800_000, jatuhTempo: "19 Mar 2026", telatHari: 3,  status: "Terlambat" },
  ],
  approval: [
    { nama: "Bu Sari Dewi",  wallet: "7xKX...sU", diminta: 2_000_000, maxEligible: 3_600_000, tujuan: "Modal usaha",       tanggal: "20 Apr 2026" },
    { nama: "Pak Hendra W.", wallet: "6cXZ...qT", diminta: 1_000_000, maxEligible: 900_000,   tujuan: "Kebutuhan sekolah", tanggal: "21 Apr 2026" },
  ],
};

type Page        = "beranda" | "penyimpan" | "peminjam" | "distribusi";
type PinjamanTab = "aktif" | "approval" | "bermasalah";

export default function PengurusPage() {
  const { connected, publicKey, disconnect } = useWallet();
  const router = useRouter();

  // Mounted guard — hindari hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // UI state
  const [page, setPage]               = useState<Page>("beranda");
  const [anggotaOpen, setAnggotaOpen] = useState(false);
  const [pinjamanTab, setPinjamanTab] = useState<PinjamanTab>("aktif");
  const [yieldInput, setYieldInput]   = useState(500_000);
  const [showUndangan, setShowUndangan]     = useState(false);
  const [showDistribute, setShowDistribute] = useState(false);
  const [showSuccess, setShowSuccess]       = useState(false);
  const [copied, setCopied]                 = useState(false);
  const [namaKoperasi, setNamaKoperasi]     = useState("Koperasi Maju Bersama");
  const [localTxHash, setLocalTxHash]       = useState<string | null>(null);

  // On-chain hooks
  const {
    koperasi,
    koperasiExists,
    loading: loadingData,
    checked,
    fetchKoperasi,
  } = useKoperasi();

  const {
    initKoperasi,
    distributeYield,
    loading: loadingTx,
    txHash,
    error,
    setError,
  } = useTransaksi();

  // Redirect jika belum connect
  useEffect(() => {
    if (mounted && !connected) router.push("/");
  }, [mounted, connected, router]);

  // Hitung preview distribusi
  const totalSimpanan = koperasi?.totalSimpanan ?? DEMO.koperasi.totalSimpanan;
  const fee           = Math.round(yieldInput * 0.01);
  const cadangan      = Math.round(yieldInput * 0.10);
  const bersih        = yieldInput - fee - cadangan;
  const sariPorsi     = Math.round(bersih * (6_000_000 / totalSimpanan));
  const budiantoPorsi = Math.round(bersih * (3_900_000 / totalSimpanan));
  const budiPorsi     = Math.round(bersih * (4_000_000 / totalSimpanan));
  const others        = bersih - sariPorsi - budiantoPorsi - budiPorsi;

  // Data display — real atau demo
  const display = {
    nama:          koperasi?.nama          ?? DEMO.koperasi.nama,
    totalSimpanan: koperasi?.totalSimpanan ?? DEMO.koperasi.totalSimpanan,
    jumlahAnggota: koperasi?.jumlahAnggota ?? DEMO.koperasi.jumlahAnggota,
    danaCadangan:  koperasi?.danaCadangan  ?? DEMO.koperasi.danaCadangan,
    totalDipinjam: DEMO.koperasi.totalDipinjam,
  };

  const handleBuatKoperasi = async () => {
    const tx = await initKoperasi(namaKoperasi.trim());
    if (tx) {
      setLocalTxHash(tx);
      await fetchKoperasi();
    }
  };

  const handleDistribute = async () => {
    if (!publicKey) return;
    setShowDistribute(false);
    const tx = await distributeYield(publicKey, [publicKey], yieldInput);
    if (tx) {
      setLocalTxHash(tx);
      setShowSuccess(true);
      await fetchKoperasi();
    }
  };

  const navigate = (p: Page) => {
    setPage(p);
    if (p !== "penyimpan" && p !== "peminjam") setAnggotaOpen(false);
  };

  // Jangan render apapun sebelum mount (hindari SSR mismatch)
  if (!mounted) return null;

  // ── LOADING — menunggu cek on-chain selesai ──
  if (!checked || loadingData) {
    return (
      <div style={{
        minHeight: "100vh", background: "var(--bg)",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", gap: 16,
      }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          border: "2px solid var(--border)",
          borderTop: "2px solid var(--emerald)",
          animation: "spin 0.8s linear infinite",
        }} />
        <div className="font-mono" style={{ fontSize: 12, color: "var(--text3)" }}>
          Memeriksa data on-chain...
        </div>
      </div>
    );
  }

  // ── BELUM PUNYA KOPERASI ──
  if (!koperasiExists) {
    return (
      <div style={{
        minHeight: "100vh", background: "var(--bg)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
        <div style={{
          background: "var(--surface)", border: "1px solid var(--border2)",
          borderRadius: 20, padding: "40px 36px",
          maxWidth: 460, width: "90%", textAlign: "center",
          animation: "fadeIn 0.3s ease",
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "var(--emerald-dim)",
            border: "1px solid rgba(16,185,129,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px", fontSize: 26,
          }}>◈</div>

          <div className="font-serif" style={{ fontSize: 26, color: "var(--text)", marginBottom: 8, letterSpacing: -0.5 }}>
            Buat Koperasi
          </div>
          <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, marginBottom: 28 }}>
            Wallet kamu belum memiliki koperasi. Buat koperasi baru untuk mulai mengelola simpanan anggota secara on-chain dan transparan.
          </p>

          <div style={{ textAlign: "left", marginBottom: 16 }}>
            <label className="font-mono" style={{
              fontSize: 10, color: "var(--text3)", textTransform: "uppercase",
              letterSpacing: 0.5, display: "block", marginBottom: 8,
            }}>
              Nama Koperasi
            </label>
            <input
              value={namaKoperasi}
              onChange={e => { setNamaKoperasi(e.target.value); setError(null); }}
              placeholder="cth: Koperasi Maju Bersama"
              maxLength={50}
              style={{
                width: "100%", background: "var(--bg)",
                border: "1px solid var(--border)", borderRadius: 8,
                padding: "12px 14px", fontFamily: "'Figtree', sans-serif",
                fontSize: 14, color: "var(--text)", outline: "none",
              }}
            />
            <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 5 }}>
              {namaKoperasi.length}/50 karakter
            </div>
          </div>

          {error && (
            <div style={{
              fontSize: 12, color: "var(--red)",
              background: "var(--red-dim)", border: "1px solid rgba(248,113,113,0.2)",
              padding: "10px 14px", borderRadius: 8, marginBottom: 16, textAlign: "left",
            }}>
              ✕ {error}
            </div>
          )}

          <button
            onClick={handleBuatKoperasi}
            disabled={loadingTx || namaKoperasi.trim().length === 0}
            style={{
              width: "100%", fontFamily: "'Figtree', sans-serif",
              fontSize: 14, fontWeight: 500,
              color: (loadingTx || !namaKoperasi.trim()) ? "var(--text3)" : "var(--bg)",
              background: (loadingTx || !namaKoperasi.trim()) ? "var(--surface2)" : "var(--emerald)",
              border: "none", borderRadius: 10, padding: "13px 20px",
              cursor: (loadingTx || !namaKoperasi.trim()) ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
          >
            {loadingTx ? "⏳ Menunggu konfirmasi Phantom..." : "◈ Buat Koperasi On-Chain"}
          </button>

          {(txHash || localTxHash) && (
            <div
              className="font-mono"
              onClick={() => window.open(`https://explorer.solana.com/tx/${txHash ?? localTxHash}?cluster=devnet`)}
              style={{ fontSize: 11, color: "var(--blue)", marginTop: 14, cursor: "pointer" }}
            >
              ✓ Berhasil! Tx: {(txHash ?? localTxHash)?.slice(0,8)}...{(txHash ?? localTxHash)?.slice(-6)} ↗
            </div>
          )}

          <div style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
            <button
              onClick={() => { disconnect(); router.push("/"); }}
              style={{ background: "none", border: "none", fontSize: 12, color: "var(--text3)", cursor: "pointer" }}
            >
              ← Kembali ke landing page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── DASHBOARD UTAMA ──
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>

      {/* SIDEBAR */}
      <aside style={{
        width: 224, flexShrink: 0,
        background: "var(--surface)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 20,
      }}>
        <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
          <span className="font-serif" style={{ fontSize: 18, color: "var(--text)" }}>Solas</span>
          <span className="font-mono" style={{ fontSize: 9, color: "var(--emerald)", background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.2)", padding: "2px 7px", borderRadius: 99 }}>DEVNET</span>
        </div>

        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
          <div className="font-mono" style={{ fontSize: 9, color: "var(--text3)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 5 }}>Connected</div>
          <div className="font-mono" style={{ fontSize: 11, color: "var(--emerald)", display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--emerald)", boxShadow: "0 0 6px var(--emerald)", flexShrink: 0 }} />
            {shortAddr(publicKey?.toBase58() ?? "")}
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          <div className="font-mono" style={{ fontSize: 9, color: "var(--text3)", letterSpacing: 1.5, textTransform: "uppercase", padding: "8px 10px 4px" }}>Pengurus</div>

          <NavItem icon="⊞" label="Beranda"        active={page === "beranda"}    onClick={() => navigate("beranda")}    />

          <div
            onClick={() => setAnggotaOpen(o => !o)}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 8, cursor: "pointer",
              color: (page === "penyimpan" || page === "peminjam") ? "var(--emerald)" : "var(--text2)",
              background: (page === "penyimpan" || page === "peminjam") ? "var(--emerald-dim)" : "transparent",
              border: "1px solid transparent", fontSize: 13, transition: "all 0.15s",
            }}
          >
            <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>◎</span>
            Anggota
            <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text3)" }}>{anggotaOpen ? "⌄" : "›"}</span>
          </div>
          {anggotaOpen && <>
            <SubNavItem label="Penyimpan Dana" active={page === "penyimpan"} onClick={() => navigate("penyimpan")} />
            <SubNavItem label="Peminjam Dana"  active={page === "peminjam"}  onClick={() => navigate("peminjam")}  />
          </>}

          <NavItem icon="⟁" label="Distribusi SHU" active={page === "distribusi"} onClick={() => navigate("distribusi")} />
        </nav>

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

      {/* MAIN */}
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
              {page === "beranda"    && "Beranda"}
              {page === "penyimpan" && "Anggota — Penyimpan Dana"}
              {page === "peminjam"  && "Anggota — Peminjam Dana"}
              {page === "distribusi"&& "Distribusi SHU"}
            </div>
            <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", marginTop: 1, display: "flex", alignItems: "center", gap: 8 }}>
              {display.nama}
              {koperasiExists && <span style={{ color: "var(--emerald)" }}>● on-chain</span>}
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

        {/* ── BERANDA ── */}
        {page === "beranda" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>

            {koperasiExists && (
              <div style={{
                background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.2)",
                borderRadius: 10, padding: "10px 16px",
                display: "flex", alignItems: "center", gap: 10, fontSize: 12,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--emerald)", boxShadow: "0 0 8px var(--emerald)" }} />
                <span style={{ color: "var(--emerald)" }}>Data live dari Solana devnet</span>
                <button
                  onClick={fetchKoperasi}
                  style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--emerald)", cursor: "pointer", fontSize: 12 }}
                >
                  ↻ Refresh
                </button>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
              <StatCard label="Total Simpanan"     value={formatRupiah(display.totalSimpanan)} sub="Total dana anggota"        color="emerald" />
              <StatCard label="Anggota Aktif"      value={String(display.jumlahAnggota)}       sub="Terdaftar on-chain"                        />
              <StatCard label="Total Dipinjam"     value={formatRupiah(display.totalDipinjam)} sub="62% dari total simpanan"  color="amber"   />
              <StatCard label="Dana Cadangan"      value={formatRupiah(display.danaCadangan)}  sub="Akumulasi 10% yield"                       />
              <StatCard label="Cicilan Bermasalah" value="3"                                    sub="Perlu tindak lanjut"      color="red" danger />
            </div>

            <Alert type="warning" title="3 Anggota Terlambat Cicilan"
              desc="Pak Rudi (14 hari), Bu Wati (7 hari), Pak Denny (3 hari) belum melakukan pembayaran. Segera follow-up." />

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div className="font-serif" style={{ fontSize: 18, color: "var(--text)" }}>Distribusi SHU</div>
                <div className="font-mono" style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>Terakhir: 1 April 2026</div>
              </div>
              <Btn onClick={() => navigate("distribusi")}>⟁ Distribute SHU Bulan Ini</Btn>
            </div>

            <TableWrap>
              <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>Aktivitas Terbaru</span>
                <span className="font-mono" style={{ fontSize: 10, color: "var(--text3)" }}>ON-CHAIN</span>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Tanggal","Keterangan","Jumlah","Tx Hash"].map(h => <Th key={h}>{h}</Th>)}
                </tr></thead>
                <tbody>
                  {[
                    { tgl: "01 Apr 2026", ket: "Distribusi SHU", jumlah: "+Rp500.000",   tx: "3f7k...9m", pos: true  },
                    { tgl: "15 Mar 2026", ket: "Deposit Baru",   jumlah: "+Rp2.000.000", tx: "8a2p...4x", pos: true  },
                    { tgl: "10 Mar 2026", ket: "Pinjaman Baru",  jumlah: "-Rp5.000.000", tx: "1q9r...7n", pos: false },
                    { tgl: "01 Mar 2026", ket: "Distribusi SHU", jumlah: "+Rp480.000",   tx: "5b3d...2k", pos: true  },
                  ].map((r, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <Td mono>{r.tgl}</Td>
                      <Td><Pill color={r.pos ? "green" : "amber"}>{r.ket}</Pill></Td>
                      <Td mono style={{ color: r.pos ? "var(--emerald)" : "var(--red)", fontWeight: 500 }}>{r.jumlah}</Td>
                      <Td mono style={{ color: "var(--blue)", cursor: "pointer" }}>{r.tx} ↗</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
        )}

        {/* ── PENYIMPAN ── */}
        {page === "penyimpan" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="font-serif" style={{ fontSize: 20, color: "var(--text)" }}>Penyimpan Dana Koperasi</div>
              <div className="font-mono" style={{ fontSize: 11, color: "var(--text3)" }}>{display.jumlahAnggota} anggota</div>
            </div>
            <TableWrap>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead><tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["Nama","Wallet","Simpanan","Porsi","SHU Total","Bergabung","Status"].map(h => <Th key={h}>{h}</Th>)}
                  </tr></thead>
                  <tbody>
                    {DEMO.penyimpan.map((r, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <Td bold>{r.nama}</Td>
                        <Td mono>{r.wallet}</Td>
                        <Td mono>{formatRupiah(r.simpanan)}</Td>
                        <Td mono style={{ color: "var(--emerald)" }}>{hitungPorsi(r.simpanan, display.totalSimpanan)}</Td>
                        <Td mono style={{ color: "var(--emerald)", fontWeight: 500 }}>{formatRupiah(r.shu)}</Td>
                        <Td mono>{r.bergabung}</Td>
                        <Td><StatusPill status={r.status} /></Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <BtnGhost onClick={() => {}}>⬇ Export PDF</BtnGhost>
                  <Btn onClick={() => setShowUndangan(true)}>🔗 Link Undangan</Btn>
                </div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>Menampilkan 5 dari {display.jumlahAnggota} anggota</div>
              </div>
            </TableWrap>
          </div>
        )}

        {/* ── PEMINJAM ── */}
        {page === "peminjam" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="font-serif" style={{ fontSize: 20, color: "var(--text)" }}>Peminjam Dana Koperasi</div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
              {[
                { num: "2",  label: "Menunggu Approval", color: "var(--amber)",   bg: "var(--amber-dim)", border: "rgba(251,191,36,0.2)"   },
                { num: "12", label: "Pinjaman Aktif",    color: "var(--emerald)", bg: "var(--surface)",   border: "var(--border)"           },
                { num: "3",  label: "Telat Bayar",       color: "var(--red)",     bg: "var(--red-dim)",   border: "rgba(248,113,113,0.2)"   },
              ].map(c => (
                <div key={c.label} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10, padding: "14px 16px" }}>
                  <div className="font-serif" style={{ fontSize: 24, color: c.color, marginBottom: 4 }}>{c.num}</div>
                  <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 0.5 }}>{c.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: 4, width: "fit-content" }}>
              {(["aktif","approval","bermasalah"] as PinjamanTab[]).map(tab => (
                <div key={tab} onClick={() => setPinjamanTab(tab)} style={{
                  padding: "7px 16px", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 500,
                  color: pinjamanTab === tab ? "var(--text)" : "var(--text3)",
                  background: pinjamanTab === tab ? "var(--surface2)" : "transparent",
                  border: pinjamanTab === tab ? "1px solid var(--border2)" : "1px solid transparent",
                  transition: "all 0.15s", display: "flex", alignItems: "center", gap: 6,
                }}>
                  {tab === "aktif" ? "Pinjaman Aktif" : tab === "approval" ? "Menunggu Approval" : "Bermasalah"}
                  {tab === "approval"    && <span style={{ background: "var(--amber-dim)", color: "var(--amber)", fontSize: 10, padding: "1px 6px", borderRadius: 4 }}>2</span>}
                  {tab === "bermasalah" && <span style={{ background: "var(--red-dim)",   color: "var(--red)",   fontSize: 10, padding: "1px 6px", borderRadius: 4 }}>3</span>}
                </div>
              ))}
            </div>

            {(pinjamanTab === "aktif" || pinjamanTab === "bermasalah") && (
              <TableWrap>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead><tr style={{ borderBottom: "1px solid var(--border)" }}>
                      {["Nama","Wallet","Jumlah","Sisa","Jatuh Tempo","Telat (hari)","Status"].map(h => <Th key={h}>{h}</Th>)}
                    </tr></thead>
                    <tbody>
                      {DEMO.peminjam
                        .filter(r => pinjamanTab === "aktif" || r.telatHari > 0)
                        .map((r, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                            <Td bold>{r.nama}</Td>
                            <Td mono>{r.wallet}</Td>
                            <Td mono>{formatRupiah(r.jumlah)}</Td>
                            <Td mono>{formatRupiah(r.sisa)}</Td>
                            <Td mono>{r.jatuhTempo}</Td>
                            <Td mono style={{ color: r.telatHari === 0 ? "var(--text3)" : r.telatHari >= 14 ? "var(--red)" : "var(--amber)", fontWeight: 600 }}>
                              {r.telatHari === 0 ? "—" : r.telatHari}
                            </Td>
                            <Td><StatusPill status={r.status} /></Td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </TableWrap>
            )}

            {pinjamanTab === "approval" && (
              <TableWrap>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead><tr style={{ borderBottom: "1px solid var(--border)" }}>
                      {["Nama","Wallet","Diminta","Maks. Eligible","Tujuan","Tanggal","Aksi"].map(h => <Th key={h}>{h}</Th>)}
                    </tr></thead>
                    <tbody>
                      {DEMO.approval.map((r, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <Td bold>{r.nama}</Td>
                          <Td mono>{r.wallet}</Td>
                          <Td mono>{formatRupiah(r.diminta)}</Td>
                          <Td mono style={{ color: r.diminta > r.maxEligible ? "var(--red)" : "var(--emerald)" }}>{formatRupiah(r.maxEligible)}</Td>
                          <Td>{r.tujuan}</Td>
                          <Td mono>{r.tanggal}</Td>
                          <Td>
                            <div style={{ display: "flex", gap: 6 }}>
                              {r.diminta <= r.maxEligible
                                ? <Btn small onClick={() => {}}>✓ Approve</Btn>
                                : <span style={{ fontSize: 11, color: "var(--red)" }}>Melebihi batas</span>}
                              <BtnDanger small onClick={() => {}}>✗ Tolak</BtnDanger>
                            </div>
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TableWrap>
            )}
          </div>
        )}

        {/* ── DISTRIBUSI ── */}
        {page === "distribusi" && (
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="font-serif" style={{ fontSize: 20, color: "var(--text)" }}>Distribusi SHU</div>
              <div className="font-mono" style={{ fontSize: 11, color: "var(--text3)" }}>April 2026</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20, alignItems: "start" }}>

              {/* Form kiri */}
              <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
                <div style={{ marginBottom: 18 }}>
                  <label className="font-mono" style={{ fontSize: 10, color: "var(--text3)", letterSpacing: 0.5, textTransform: "uppercase", display: "block", marginBottom: 8 }}>
                    Total yield koperasi bulan ini (IDR)
                  </label>
                  <input
                    type="number"
                    value={yieldInput}
                    onChange={e => setYieldInput(Number(e.target.value))}
                    style={{
                      width: "100%", background: "var(--bg)",
                      border: "1px solid var(--border)", borderRadius: 8,
                      padding: "11px 14px", fontFamily: "'DM Mono', monospace",
                      fontSize: 18, fontWeight: 500, color: "var(--text)", outline: "none",
                    }}
                  />
                  <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 6 }}>
                    Total keuntungan dari bunga pinjaman bulan ini
                  </div>
                </div>

                {/* Preview */}
                <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 18, marginBottom: 16 }}>
                  <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>
                    Preview Distribusi Otomatis
                  </div>
                  {[
                    { label: "Protocol Fee Solas", pct: "1%",  amount: formatRupiah(fee)      },
                    { label: "Dana Cadangan",      pct: "10%", amount: formatRupiah(cadangan) },
                  ].map(r => (
                    <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                      <div style={{ color: "var(--text2)", display: "flex", alignItems: "center", gap: 8 }}>
                        {r.label}
                        <span className="font-mono" style={{ fontSize: 10, color: "var(--text3)", background: "var(--surface)", padding: "2px 7px", borderRadius: 4 }}>{r.pct}</span>
                      </div>
                      <div className="font-mono" style={{ fontSize: 13, color: "var(--text3)" }}>− {r.amount}</div>
                    </div>
                  ))}
                  <div style={{ height: 1, background: "var(--border)", margin: "10px 0" }} />
                  {[
                    { nama: "Bu Sari Dewi",     pct: "13.3%", porsi: sariPorsi     },
                    { nama: "Budianto Kusuma",  pct: "8.7%",  porsi: budiantoPorsi },
                    { nama: "Pak Budi Santoso", pct: "8.9%",  porsi: budiPorsi     },
                  ].map(r => (
                    <div key={r.nama} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                      <div style={{ color: "var(--text2)", display: "flex", alignItems: "center", gap: 8 }}>
                        {r.nama}
                        <span className="font-mono" style={{ fontSize: 10, color: "var(--text3)", background: "var(--surface)", padding: "2px 7px", borderRadius: 4 }}>{r.pct}</span>
                      </div>
                      <div className="font-mono" style={{ fontSize: 13, color: "var(--emerald)", fontWeight: 500 }}>+ {formatRupiah(r.porsi)}</div>
                    </div>
                  ))}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0", fontSize: 12, color: "var(--text3)" }}>
                    <span className="font-mono" style={{ fontSize: 10, background: "var(--surface2)", padding: "2px 8px", borderRadius: 4 }}>
                      +{display.jumlahAnggota - 3} anggota lainnya
                    </span>
                    <span>menerima total {formatRupiah(others)}</span>
                  </div>
                </div>

                <div style={{ background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "var(--emerald)", lineHeight: 1.6, marginBottom: 16, display: "flex", gap: 10 }}>
                  <span>✦</span>
                  <span>Semua anggota akan menerima SHU langsung ke wallet. Transaksi tercatat permanen di Solana blockchain.</span>
                </div>

                {error && (
                  <div style={{ background: "var(--red-dim)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--red)", marginBottom: 16 }}>
                    ✕ {error}
                  </div>
                )}

                <Btn full onClick={() => { setError(null); setShowDistribute(true); }} disabled={loadingTx}>
                  {loadingTx ? "⏳ Memproses transaksi..." : "⟁ Distribute SHU Sekarang"}
                </Btn>
              </div>

              {/* Sidebar kanan */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
                  <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Ringkasan</div>
                  {[
                    { label: "Total Yield",       val: formatRupiah(yieldInput),   color: "var(--text)"    },
                    { label: "Fee + Cadangan",    val: formatRupiah(fee+cadangan), color: "var(--text3)"   },
                    { label: "Dibagi ke Anggota", val: formatRupiah(bersih),       color: "var(--emerald)" },
                    { label: "Jumlah Penerima",   val: `${display.jumlahAnggota} anggota`, color: "var(--text)" },
                  ].map((r, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: i < 3 ? "1px solid var(--border)" : "none", fontSize: i===2?14:13 }}>
                      <span style={{ color: "var(--text2)" }}>{r.label}</span>
                      <span className="font-mono" style={{ color: r.color, fontWeight: i===2?500:400 }}>{r.val}</span>
                    </div>
                  ))}
                </div>

                <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 20 }}>
                  <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Riwayat Distribusi</div>
                  {[
                    { bulan: "Maret 2026",    tx: "3f7k...9m", amount: "Rp500rb" },
                    { bulan: "Februari 2026", tx: "8a2p...4x", amount: "Rp480rb" },
                    { bulan: "Januari 2026",  tx: "1q9r...7n", amount: "Rp460rb" },
                  ].map((r, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i<2?"1px solid var(--border)":"none" }}>
                      <div>
                        <div style={{ fontSize: 12, color: "var(--text)", marginBottom: 2 }}>{r.bulan}</div>
                        <div className="font-mono" style={{ fontSize: 10, color: "var(--blue)", cursor: "pointer" }}>{r.tx} ↗</div>
                      </div>
                      <div className="font-mono" style={{ fontSize: 12, color: "var(--emerald)" }}>{r.amount}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── MODALS ── */}
      {showUndangan && (
        <Modal onClose={() => setShowUndangan(false)}>
          <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>Link Undangan Anggota</div>
          <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
            Bagikan link ini ke calon anggota. Mereka cukup connect wallet dan otomatis terdaftar.
          </p>
          <div className="font-mono" style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "var(--emerald)", marginBottom: 16, wordBreak: "break-all" }}>
            solas.app/join/{display.nama.toLowerCase().replace(/\s+/g,"-")}-x7k2
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={() => { navigator.clipboard?.writeText(`solas.app/join/${display.nama.toLowerCase().replace(/\s+/g,"-")}-x7k2`); setCopied(true); setTimeout(()=>setCopied(false),2000); }}>
              {copied ? "✓ Tersalin!" : "⎘ Salin Link"}
            </Btn>
            <BtnGhost onClick={() => setShowUndangan(false)}>Tutup</BtnGhost>
          </div>
        </Modal>
      )}

      {showDistribute && (
        <Modal onClose={() => setShowDistribute(false)}>
          <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>Konfirmasi Distribusi SHU</div>
          <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
            Kamu akan mendistribusikan <strong style={{ color: "var(--emerald)" }}>{formatRupiah(bersih)}</strong> ke{" "}
            <strong>{display.jumlahAnggota} anggota</strong>. Transaksi tidak dapat dibatalkan.
          </p>
          <div style={{ background: "var(--emerald-dim)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "var(--emerald)", marginBottom: 20 }}>
            ✦ Phantom wallet akan meminta konfirmasi transaksi on-chain
          </div>
          <Btn full onClick={handleDistribute}>✓ Ya, Distribute Sekarang</Btn>
          <button onClick={() => setShowDistribute(false)} style={{ width: "100%", marginTop: 8, fontFamily: "'Figtree',sans-serif", fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 16px", cursor: "pointer" }}>
            Batal
          </button>
        </Modal>
      )}

      {showSuccess && (
        <Modal onClose={() => setShowSuccess(false)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✦</div>
            <div className="font-serif" style={{ fontSize: 20, color: "var(--text)", marginBottom: 8 }}>Distribusi Berhasil!</div>
            <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, marginBottom: 16 }}>
              SHU April 2026 telah berhasil didistribusikan. Tercatat permanen di Solana blockchain.
            </p>
            {(txHash || localTxHash) && (
              <div
                className="font-mono"
                onClick={() => window.open(`https://explorer.solana.com/tx/${txHash ?? localTxHash}?cluster=devnet`)}
                style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 11, color: "var(--blue)", marginBottom: 20, cursor: "pointer" }}
              >
                Tx: {(txHash ?? localTxHash)?.slice(0,8)}...{(txHash ?? localTxHash)?.slice(-6)} ↗ (Lihat di Explorer)
              </div>
            )}
            <Btn full onClick={() => setShowSuccess(false)}>Selesai</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── REUSABLE COMPONENTS ──

function NavItem({ icon, label, active, onClick }: { icon: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, cursor: "pointer", color: active ? "var(--emerald)" : "var(--text2)", background: active ? "var(--emerald-dim)" : "transparent", border: active ? "1px solid rgba(16,185,129,0.15)" : "1px solid transparent", fontSize: 13, transition: "all 0.15s" }}>
      <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>{icon}</span>
      {label}
    </div>
  );
}

function SubNavItem({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ padding: "7px 12px 7px 40px", borderRadius: 8, cursor: "pointer", color: active ? "var(--emerald)" : "var(--text3)", background: active ? "var(--emerald-dim)" : "transparent", border: active ? "1px solid rgba(16,185,129,0.1)" : "1px solid transparent", fontSize: 12, transition: "all 0.15s" }}>
      {label}
    </div>
  );
}

function StatCard({ label, value, sub, color, danger }: { label: string; value: string; sub: string; color?: string; danger?: boolean }) {
  return (
    <div style={{ background: danger ? "rgba(248,113,113,0.04)" : "var(--surface)", border: `1px solid ${danger ? "rgba(248,113,113,0.25)" : "var(--border)"}`, borderRadius: 12, padding: "18px 20px" }}>
      <div className="font-mono" style={{ fontSize: 10, color: "var(--text3)", letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
      <div className="font-serif" style={{ fontSize: 26, fontWeight: 400, letterSpacing: -0.5, lineHeight: 1, color: color === "emerald" ? "var(--emerald)" : color === "amber" ? "var(--amber)" : color === "red" ? "var(--red)" : "var(--text)" }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 6 }}>{sub}</div>
    </div>
  );
}

function Alert({ type, title, desc }: { type: "warning" | "danger"; title: string; desc: string }) {
  const c = type === "warning" ? "var(--amber)" : "var(--red)";
  const b = type === "warning" ? "var(--amber-dim)" : "var(--red-dim)";
  return (
    <div style={{ borderRadius: 12, padding: "14px 18px", background: b, border: `1px solid ${type === "warning" ? "rgba(251,191,36,0.2)" : "rgba(248,113,113,0.2)"}`, display: "flex", gap: 12 }}>
      <div style={{ fontSize: 16, flexShrink: 0 }}>⚠</div>
      <div>
        <div style={{ fontWeight: 600, color: c, marginBottom: 2, fontSize: 13 }}>{title}</div>
        <div style={{ fontSize: 12, color: c, opacity: 0.85, lineHeight: 1.5 }}>{desc}</div>
      </div>
    </div>
  );
}

function TableWrap({ children }: { children: React.ReactNode }) {
  return <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>{children}</div>;
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="font-mono" style={{ padding: "10px 14px", textAlign: "left", fontSize: 10, color: "var(--text3)", fontWeight: 400, textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</th>;
}

function Td({ children, mono, bold, style: s }: { children: React.ReactNode; mono?: boolean; bold?: boolean; style?: React.CSSProperties }) {
  return <td className={mono ? "font-mono" : ""} style={{ padding: "12px 14px", color: bold ? "var(--text)" : "var(--text2)", fontWeight: bold ? 500 : 400, fontSize: mono ? 12 : 13, whiteSpace: "nowrap", ...s }}>{children}</td>;
}

function Pill({ children, color }: { children: React.ReactNode; color: "green" | "amber" | "red" | "blue" }) {
  const m = { green: { bg: "var(--emerald-dim)", color: "var(--emerald)" }, amber: { bg: "var(--amber-dim)", color: "var(--amber)" }, red: { bg: "var(--red-dim)", color: "var(--red)" }, blue: { bg: "var(--blue-dim)", color: "var(--blue)" } };
  return <span style={{ fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 99, background: m[color].bg, color: m[color].color }}>{children}</span>;
}

function StatusPill({ status }: { status: string }) {
  const m: Record<string, { bg: string; color: string }> = { "Aktif": { bg: "var(--emerald-dim)", color: "var(--emerald)" }, "Baru": { bg: "var(--blue-dim)", color: "var(--blue)" }, "Tidak Aktif": { bg: "var(--surface2)", color: "var(--text3)" }, "Lancar": { bg: "var(--emerald-dim)", color: "var(--emerald)" }, "Terlambat": { bg: "var(--amber-dim)", color: "var(--amber)" }, "Macet": { bg: "var(--red-dim)", color: "var(--red)" } };
  const s = m[status] ?? { bg: "var(--surface2)", color: "var(--text3)" };
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 99, background: s.bg, color: s.color }}><span style={{ width: 5, height: 5, borderRadius: "50%", background: s.color, display: "inline-block" }} />{status}</span>;
}

function Btn({ children, onClick, small, full, disabled }: { children: React.ReactNode; onClick: () => void; small?: boolean; full?: boolean; disabled?: boolean }) {
  return <button onClick={onClick} disabled={disabled} style={{ fontFamily: "'Figtree', sans-serif", fontWeight: 500, fontSize: small ? 12 : 13, color: disabled ? "var(--text3)" : "var(--bg)", background: disabled ? "var(--surface2)" : "var(--emerald)", border: "none", borderRadius: 8, padding: small ? "6px 12px" : "9px 16px", cursor: disabled ? "not-allowed" : "pointer", width: full ? "100%" : "auto", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, transition: "all 0.15s" }}>{children}</button>;
}

function BtnGhost({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} style={{ fontFamily: "'Figtree', sans-serif", fontWeight: 500, fontSize: 13, color: "var(--text2)", background: "transparent", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 16px", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 7 }}>{children}</button>;
}

function BtnDanger({ children, onClick, small }: { children: React.ReactNode; onClick: () => void; small?: boolean }) {
  return <button onClick={onClick} style={{ fontFamily: "'Figtree', sans-serif", fontWeight: 500, fontSize: small ? 12 : 13, color: "var(--red)", background: "var(--red-dim)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 8, padding: small ? "6px 12px" : "9px 16px", cursor: "pointer" }}>{children}</button>;
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity:0; } to { transform: translateY(0); opacity:1; } }`}</style>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 16, padding: 28, maxWidth: 420, width: "90%", animation: "slideUp 0.2s ease" }}>
        {children}
      </div>
    </div>
  );
}