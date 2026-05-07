// Format angka ke Rupiah
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// Format wallet address jadi pendek
export function shortAddr(addr: string): string {
  if (!addr) return "";
  return addr.slice(0, 4) + "..." + addr.slice(-2);
}

// Format timestamp ke tanggal
export function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Hitung porsi persen
export function hitungPorsi(simpanan: number, total: number): string {
  if (total === 0) return "0%";
  return ((simpanan / total) * 100).toFixed(1) + "%";
}

// Hitung SHU per anggota
export function hitungSHU(
  simpananAnggota: number,
  totalSimpanan: number,
  totalYield: number
): number {
  const fee      = Math.round(totalYield * 0.01);
  const cadangan = Math.round(totalYield * 0.10);
  const bersih   = totalYield - fee - cadangan;
  return Math.round((simpananAnggota / totalSimpanan) * bersih);
}