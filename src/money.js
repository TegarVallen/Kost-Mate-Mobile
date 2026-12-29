export const rupiah = (n) => (n < 0 ? '-' : '') + 'Rp' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const parseAmount = (s) => Number(String(s).replace(/\D/g, ''));
export const CATEGORIES = { keluar: ['Makan', 'Kos', 'Transport', 'Kuliah', 'Jajan', 'Lainnya'], masuk: ['Kiriman', 'Gaji', 'Lainnya'] };
export function summarize(items) {
  let masuk = 0, keluar = 0; const perKategori = {};
  for (const t of items) {
    if (t.type === 'masuk') masuk += t.amount;
    else { keluar += t.amount; perKategori[t.category] = (perKategori[t.category] || 0) + t.amount; }
  }
  return { masuk, keluar, saldo: masuk - keluar, top: Object.entries(perKategori).sort((a, b) => b[1] - a[1]) };
}
