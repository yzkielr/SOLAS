export type Lang = "id" | "en";

export const t = {
  // ── LANDING ──
  landing: {
    eyebrow:   { id: "Koperasi On-Chain · Solana",   en: "On-Chain Cooperative · Solana" },
    title1:    { id: "Koperasi yang",                 en: "Cooperative" },
    titleEm:   { id: "jujur,",                        en: "finance," },
    title2:    { id: "by design.",                    en: "reimagined." },
    subtitle:  {
      id: "Simpanan transparan, SHU otomatis, dan tidak bisa dimanipulasi siapapun — termasuk pengurusnya sendiri.",
      en: "Transparent savings, automatic profit-sharing, and tamper-proof by design — even from the admins themselves.",
    },
    network:   { id: "Solana Devnet",                 en: "Solana Devnet" },
    connect:   { id: "Hubungkan Wallet",              en: "Connect Wallet" },
    lockNotice:{ id: "Hubungkan wallet terlebih dahulu untuk melanjutkan", en: "Connect your wallet to continue" },
    rolePengurus: {
      name: { id: "Pengurus",  en: "Admin" },
      desc: { id: "Kelola koperasi, approve pinjaman, dan distribusikan SHU ke semua anggota.", en: "Manage the cooperative, approve loans, and distribute profit-sharing to all members." },
    },
    roleAnggota: {
      name: { id: "Anggota",   en: "Member" },
      desc: { id: "Pantau simpanan, ajukan pinjaman, dan terima SHU langsung ke wallet kamu.", en: "Track your savings, apply for loans, and receive profit-sharing directly to your wallet." },
    },
  },

  // ── SIDEBAR ──
  sidebar: {
    connected:   { id: "Terhubung",      en: "Connected" },
    koperasi:    { id: "Koperasi",       en: "Cooperative" },
    disconnect:  { id: "Putus Koneksi",  en: "Disconnect" },
    pengurus:    { id: "Pengurus",       en: "Admin" },
    anggota_nav: { id: "Anggota",        en: "Members" },
    penyimpan:   { id: "Penyimpan Dana", en: "Savers" },
    peminjam:    { id: "Peminjam Dana",  en: "Borrowers" },
    distribusi:  { id: "Distribusi SHU", en: "Profit Share" },
    anggota_member: { id: "Anggota",     en: "Member" },
    saldo:       { id: "Saldo Saya",     en: "My Balance" },
    riwayat:     { id: "Riwayat",        en: "History" },
    pinjaman:    { id: "Pinjaman",       en: "Loans" },
  },

  // ── DASHBOARD PENGURUS ──
  pengurus: {
    beranda:         { id: "Beranda",              en: "Dashboard" },
    totalSimpanan:   { id: "Total Simpanan",        en: "Total Savings" },
    anggotaAktif:    { id: "Anggota Aktif",         en: "Active Members" },
    totalDipinjam:   { id: "Total Dipinjam",        en: "Total Borrowed" },
    danaCadangan:    { id: "Dana Cadangan",         en: "Reserve Fund" },
    cicilanMasalah:  { id: "Cicilan Bermasalah",    en: "Overdue Loans" },
    distributeBtn:   { id: "Distribute SHU Bulan Ini", en: "Distribute Monthly Profit" },
    aktivitas:       { id: "Aktivitas Terbaru",     en: "Recent Activity" },
    onChain:         { id: "ON-CHAIN",              en: "ON-CHAIN" },
    liveData:        { id: "Data live dari Solana devnet", en: "Live data from Solana devnet" },
    refresh:         { id: "↻ Refresh",             en: "↻ Refresh" },
    buatKoperasi:    { id: "Buat Koperasi",         en: "Create Cooperative" },
    buatBtn:         { id: "◈ Buat Koperasi On-Chain", en: "◈ Create On-Chain Cooperative" },
    namaKoperasi:    { id: "Nama Koperasi",         en: "Cooperative Name" },
    // Anggota
    penyimpanTitle:  { id: "Penyimpan Dana Koperasi", en: "Cooperative Savers" },
    exportPdf:       { id: "⬇ Export PDF",          en: "⬇ Export PDF" },
    linkUndangan:    { id: "🔗 Link Undangan",       en: "🔗 Invite Link" },
    // Pinjaman
    peminjamTitle:   { id: "Peminjam Dana Koperasi", en: "Cooperative Borrowers" },
    menunggu:        { id: "Menunggu Approval",     en: "Pending Approval" },
    aktif:           { id: "Pinjaman Aktif",         en: "Active Loans" },
    telatBayar:      { id: "Telat Bayar",            en: "Overdue" },
    approve:         { id: "✓ Approve",              en: "✓ Approve" },
    tolak:           { id: "✗ Tolak",                en: "✗ Reject" },
    melBatas:        { id: "Melebihi batas",         en: "Exceeds limit" },
    // Distribusi
    distribusiTitle: { id: "Distribusi SHU",        en: "Profit Distribution" },
    yieldLabel:      { id: "Total yield koperasi bulan ini (IDR)", en: "Total cooperative yield this month (IDR)" },
    previewTitle:    { id: "Preview Distribusi Otomatis", en: "Automatic Distribution Preview" },
    protocolFee:     { id: "Protocol Fee Solas",    en: "Solas Protocol Fee" },
    danaCadanganFee: { id: "Dana Cadangan",         en: "Reserve Fund" },
    anggotaLainnya:  { id: "anggota lainnya",       en: "other members" },
    distribusiBtn:   { id: "⟁ Distribute SHU Sekarang", en: "⟁ Distribute Now" },
    ringkasan:       { id: "Ringkasan",             en: "Summary" },
    totalYield:      { id: "Total Yield",           en: "Total Yield" },
    feeCadangan:     { id: "Fee + Cadangan",        en: "Fee + Reserve" },
    dibagiAnggota:   { id: "Dibagi ke Anggota",     en: "Distributed to Members" },
    jumlahPenerima:  { id: "Jumlah Penerima",       en: "Recipients" },
    riwayatDistribusi: { id: "Riwayat Distribusi",  en: "Distribution History" },
  },

  // ── DASHBOARD ANGGOTA ──
  anggota: {
    saldoTitle:      { id: "Total Simpanan Saya",   en: "My Total Savings" },
    porsi:           { id: "Porsi koperasi",         en: "Cooperative share" },
    bergabung:       { id: "Bergabung sejak",        en: "Member since" },
    totalSHU:        { id: "Total SHU Diterima",     en: "Total Profit Received" },
    sisaPinjaman:    { id: "Sisa Pinjaman",          en: "Remaining Loan" },
    bisaDipinjam:    { id: "Bisa Dipinjam",          en: "Eligible to Borrow" },
    tambahSimpanan:  { id: "⊕ Tambah Simpanan",     en: "⊕ Add Savings" },
    ajukanPinjaman:  { id: "↗ Ajukan Pinjaman",     en: "↗ Apply for Loan" },
    notifSHU:        { id: "SHU Baru Masuk!",        en: "New Profit Received!" },
    infoKoperasi:    { id: "Info Koperasi",          en: "Cooperative Info" },
    totalAnggota:    { id: "Total Anggota",          en: "Total Members" },
    danaCadangan:    { id: "Dana Cadangan",          en: "Reserve Fund" },
    distribusiTerakhir: { id: "Distribusi Terakhir", en: "Last Distribution" },
    // Riwayat
    riwayatTitle:    { id: "Riwayat Transaksi",     en: "Transaction History" },
    semua:           { id: "Semua",                 en: "All" },
    shu:             { id: "SHU",                   en: "Profit" },
    simpanan:        { id: "Simpanan",              en: "Savings" },
    cicilan:         { id: "Cicilan",               en: "Repayment" },
    onChainNote:     { id: "Semua transaksi tercatat permanen di Solana blockchain", en: "All transactions permanently recorded on Solana blockchain" },
    // Pinjaman
    pinjamanTitle:   { id: "Pinjaman Saya",         en: "My Loans" },
    pinjamanAktif:   { id: "Pinjaman Aktif",        en: "Active Loan" },
    sudahDibayar:    { id: "Sudah dibayar",         en: "Paid" },
    jumlahAwal:      { id: "Jumlah Awal",           en: "Original Amount" },
    sisaHutang:      { id: "Sisa Hutang",           en: "Remaining Debt" },
    cicilanBulan:    { id: "Cicilan per Bulan",     en: "Monthly Payment" },
    jatuhTempo:      { id: "Jatuh Tempo Berikutnya", en: "Next Due Date" },
    bayarCicilan:    { id: "⊕ Bayar Cicilan Sekarang", en: "⊕ Pay Installment Now" },
    eligible:        { id: "Kamu eligible meminjam maksimal", en: "You are eligible to borrow up to" },
  },

  // ── COMMON ──
  common: {
    nama:      { id: "Nama",          en: "Name" },
    wallet:    { id: "Wallet",        en: "Wallet" },
    simpanan:  { id: "Simpanan",      en: "Savings" },
    porsi:     { id: "Porsi",         en: "Share" },
    shuTotal:  { id: "SHU Total",     en: "Total Profit" },
    bergabung: { id: "Bergabung",     en: "Joined" },
    status:    { id: "Status",        en: "Status" },
    jumlah:    { id: "Jumlah",        en: "Amount" },
    sisa:      { id: "Sisa",          en: "Remaining" },
    jatuhTempo:{ id: "Jatuh Tempo",   en: "Due Date" },
    telatHari: { id: "Telat (hari)",  en: "Overdue (days)" },
    aksi:      { id: "Aksi",          en: "Action" },
    tujuan:    { id: "Tujuan",        en: "Purpose" },
    tanggal:   { id: "Tanggal",       en: "Date" },
    keterangan:{ id: "Keterangan",    en: "Description" },
    bukti:     { id: "Bukti On-chain", en: "On-chain Proof" },
    tutup:     { id: "Tutup",         en: "Close" },
    batal:     { id: "Batal",         en: "Cancel" },
    selesai:   { id: "Selesai",       en: "Done" },
    konfirmasi:{ id: "Konfirmasi",    en: "Confirm" },
    berhasil:  { id: "Berhasil!",     en: "Success!" },
    aktif:     { id: "Aktif",         en: "Active" },
    baru:      { id: "Baru",          en: "New" },
    tidakAktif:{ id: "Tidak Aktif",   en: "Inactive" },
    lancar:    { id: "Lancar",        en: "Current" },
    terlambat: { id: "Terlambat",     en: "Late" },
    macet:     { id: "Macet",         en: "Default" },
  },
} as const;

// Helper function
export function tx(key: { id: string; en: string }, lang: Lang): string {
  return key[lang];
}