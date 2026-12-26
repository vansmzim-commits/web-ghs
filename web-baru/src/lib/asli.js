import { pelacakan } from './data.js';
// Desain asli diambil langsung dari situs/beranda.html, hanya tautan yang disesuaikan.
import mentah from '../../../situs/beranda.html?raw';
const halaman = ['tentang','program','fasilitas','karir','pendaftaran','blog','kontak'];
let s = mentah.replaceAll('{{FOTO}}', 'foto/').replace(/<!--WP_(HEAD|BODY_OPEN|FOOTER)-->/g, '');
for (const h of halaman) s = s.replaceAll(`https://kerjakeluarnegeri.com/${h}/`, `${h}.html`);
s = s.replaceAll('href="https://kerjakeluarnegeri.com/"', 'href="index.html"')
  .replace(/<a href="https:\/\/kerjakeluarnegeri\.com\/testimoni\/"[^>]*>Testimoni<\/a>/g, '');
const ambil = (re) => (s.match(re) || [''])[0];
s = s.replaceAll('Siswa berseragam di lobby kampus', 'Foto angkatan siswa GHS');
export const kapal = `<section id="kapal" style="background:#FFFFFF"><div style="max-width:1100px;margin:0 auto;padding:52px 24px;text-align:center"><p style="margin:0;font-size:13px;font-weight:600;color:#E8503A">Kunjungan kapal pesiar</p><h2 style="margin:8px 0 16px;color:#0F2B4C">Siswa GHS naik ke kapal pesiar</h2><img class="kapal" src="foto/asli-olah/kapal.jpg" alt="Siswa dan tim GHS di dek kapal pesiar Westerdam"><p style="margin:12px 0 0;color:#5A6B82">Tur kapal pesiar Westerdam (Holland America Line) bersama Global Hospitality Sukabumi, 2023.</p></div></section>`;
s = s.replace('<section id="jurusan"', kapal + '<section id="jurusan"');
s = s.replace(/foto\/lama\/ic-(mockup|english|penyaluran|dokumen)\.png/g, 'foto/ikon/$1.svg');
const batas = s.indexOf('<section id="kapal"');
s = s.slice(0, batas) + s.slice(batas).replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" decoding="async" ');
// Keterangan untuk Google, pratinjau tautan di WhatsApp, dan ikon tab.
export const meta = (judul, ket) => `<meta name="description" content="${ket}"><meta property="og:type" content="website"><meta property="og:title" content="${judul}"><meta property="og:description" content="${ket}"><meta property="og:image" content="https://kerjakeluarnegeri.com/foto/asli-olah/angkatan.jpg"><meta name="theme-color" content="#0F2B4C"><link rel="icon" href="ikon-tab.png"><link rel="apple-touch-icon" href="ikon-tab.png">` + pelacakan;
export const gayaAsli = [...s.matchAll(/<style[\s\S]*?<\/style>/g)].map(m => m[0]).join('\n')
  // Halaman selain beranda tidak punya galeri foto: lewati bagian itu supaya skrip lain tetap jalan.
  .replace("document.getElementById('lbp').onclick", "if(lb){document.getElementById('lbp').onclick")
  .replace("show(cur+1);});", "show(cur+1);});}");
export const kepala = ambil(/<header[\s\S]*?<\/header>/);
export const kaki = ambil(/<footer[\s\S]*?<\/footer>/);
export const skrip = [...s.matchAll(/<script(?![^>]*src=)[\s\S]*?<\/script>/g)].map(m => m[0]).join('\n')
  // Halaman selain beranda tidak punya galeri foto: lewati bagian itu supaya skrip lain tetap jalan.
  .replace("document.getElementById('lbp').onclick", "if(lb){document.getElementById('lbp').onclick")
  .replace("show(cur+1);});", "show(cur+1);});}");
export const beranda = s;
