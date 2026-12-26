// Menyalin semua artikel dari situs WordPress lama. WAJIB dijalankan SEBELUM domain dipindah.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
const ASAL = (process.env.ASAL || 'https://kerjakeluarnegeri.com').replace(/\/$/, '');
const ambil = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url); return r; };

const semua = [];
for (let hal = 1, total = 1; hal <= total; hal++) {
  const r = await ambil(`${ASAL}/wp-json/wp/v2/posts?per_page=100&page=${hal}&_embed=wp:featuredmedia`);
  total = Number(r.headers.get('x-wp-totalpages') || 1);
  semua.push(...await r.json());
}
if (!semua.length) throw new Error('Tidak ada artikel terbaca. Data lama tidak diubah.');

await mkdir('public/wp', { recursive: true });
const gagal = [];
const simpan = async (url) => {
  const u = new URL(url, ASAL);
  if (!u.pathname.startsWith('/wp-content/uploads/')) return url;
  const nama = u.pathname.replace('/wp-content/uploads/', '').replace(/[^\w.-]+/g, '-');
  try { await writeFile('public/wp/' + nama, Buffer.from(await (await ambil(ASAL + u.pathname)).arrayBuffer())); return 'wp/' + nama; }
  catch (e) { gagal.push(e.message); return url; }
};

const hasil = [];
for (const p of semua) {
  let isi = p.content.rendered.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\s(srcset|sizes)="[^"]*"/g, '');
  for (const [, url] of [...isi.matchAll(/<img[^>]+src="([^"]+)"/g)]) isi = isi.replaceAll(url, await simpan(url));
  const media = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
  hasil.push({ slug: p.slug, tanggal: p.date.slice(0, 10), judul: p.title.rendered,
    ringkas: p.excerpt.rendered.replace(/<[^>]+>/g, '').trim().slice(0, 160), gambar: media ? await simpan(media) : '', isi });
}
await mkdir('src/data', { recursive: true });
await writeFile('src/data/artikel.json', JSON.stringify(hasil));

// Kode pelacakan iklan (Konektor / Meta) dari beranda lama ikut dibawa.
const beranda = await (await ambil(ASAL + '/')).text();
const lacak = (beranda.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) || []).filter(s => /konektor|fbq\(|fbevents|googletagmanager|gtag\(/i.test(s));
if (lacak.length) await writeFile('src/data/pelacakan.html', lacak.join('\n'));
console.log(`Artikel: ${hasil.length}. Kode pelacakan: ${lacak.length}. Gambar gagal: ${gagal.length}`);
gagal.forEach(g => console.log('  ' + g));
