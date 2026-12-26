// Isi berkas data dibuat oleh ambil-artikel.mjs; sebelum dijalankan, keduanya kosong.
const j = import.meta.glob('../data/artikel.json', { eager: true, import: 'default' });
const h = import.meta.glob('../data/pelacakan.html', { eager: true, query: '?raw', import: 'default' });
export const artikel = Object.values(j)[0] || [];
export const pelacakan = Object.values(h)[0] || '';
export const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
