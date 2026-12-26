// Desain asli diambil langsung dari situs/beranda.html, hanya tautan yang disesuaikan.
import mentah from '../../../situs/beranda.html?raw';
const halaman = ['tentang','program','fasilitas','karir','pendaftaran','blog','kontak'];
let s = mentah.replaceAll('{{FOTO}}', 'foto/').replace(/<!--WP_(HEAD|BODY_OPEN|FOOTER)-->/g, '');
for (const h of halaman) s = s.replaceAll(`https://kerjakeluarnegeri.com/${h}/`, `${h}.html`);
s = s.replaceAll('href="https://kerjakeluarnegeri.com/"', 'href="index.html"')
  .replace(/<a href="https:\/\/kerjakeluarnegeri\.com\/testimoni\/"[^>]*>Testimoni<\/a>/g, '');
const ambil = (re) => (s.match(re) || [''])[0];
export const gayaAsli = [...s.matchAll(/<style[\s\S]*?<\/style>/g)].map(m => m[0]).join('\n');
export const kepala = ambil(/<header[\s\S]*?<\/header>/);
export const kaki = ambil(/<footer[\s\S]*?<\/footer>/);
export const skrip = [...s.matchAll(/<script(?![^>]*src=)[\s\S]*?<\/script>/g)].map(m => m[0]).join('\n');
export const beranda = s;
