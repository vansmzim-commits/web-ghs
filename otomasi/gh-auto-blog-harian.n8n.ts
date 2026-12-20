import { workflow, node, trigger, sticky, languageModel, newCredential, expr } from '@n8n/workflow-sdk';

const jadwal = trigger({
  type: 'n8n-nodes-base.scheduleTrigger',
  version: 1.3,
  config: { name: 'Tiap Hari 06.15', parameters: { rule: { interval: [{ field: 'cronExpression', expression: '15 6 * * *' }] } } }
});

const ambilTopik = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Ambil Topik Berikutnya',
    parameters: {
      resource: 'row', operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'bCmp9fQYBaZA0ku7', cachedResultName: 'ghs_blog_topik' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'status', condition: 'eq', keyValue: 'antre' }] },
      returnAll: false, limit: 1, orderBy: true, orderByColumn: 'urutan', orderByDirection: 'ASC'
    }
  },
  output: [{ id: 1, urutan: 1, kata_kunci: 'housekeeping hotel', ide_judul: 'Housekeeping Hotel', sudut: 'tugas harian', kategori: '5', status: 'antre' }]
});

const ambilArtikel = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.3,
  config: {
    name: 'Ambil Artikel Terbaru',
    executeOnce: true,
    parameters: {
      method: 'GET',
      url: 'https://kerjakeluarnegeri.com/wp-json/wp/v2/posts',
      sendQuery: true,
      queryParameters: { parameters: [{ name: 'per_page', value: '40' }, { name: '_fields', value: 'id,link,title,featured_media' }] },
      options: { timeout: 60000 }
    }
  },
  output: [{ id: 1001, link: 'https://kerjakeluarnegeri.com/contoh/', title: { rendered: 'Contoh' }, featured_media: 999 }]
});

const siapkanBrief = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: { name: 'Siapkan Brief Artikel', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: "const topik = $('Ambil Topik Berikutnya').first().json;\nconst list = $('Ambil Artikel Terbaru').all().map(i => i.json).filter(p => p && p.id);\nconst fakta = [\n  'Global Hospitality Sukabumi (GHS) adalah lembaga pelatihan dan pendidikan nonformal perhotelan dan kapal pesiar di Sukabumi, berdiri 2022, terdaftar SK Kemenkumham No. AHU-0019237.AH.01.04 Tahun 2022 dan mendapat rekomendasi Disnaker No. TK.03.02/246/Disnaker/2022.',\n  'Program sekitar 1 tahun: 6 bulan pelatihan + 6 bulan magang (internship minimal 6 bulan, wajib, di dalam atau luar negeri). Kurikulum berbasis SKKNI dan kebutuhan industri, 60% praktik 40% teori.',\n  'Jurusan: Food Production/Culinary, Food and Beverage Service, Housekeeping, Barista (front office juga dilatih).',\n  'Semua peserta mendapat kelas bahasa Inggris intensif (General English, English Hotel Conversation, English for Interview), pengantar sanitasi, K3L, serta budaya dan regulasi internasional kapal pesiar.',\n  'Peserta usia 18-30 tahun, lulusan SMA/SMK/MA sederajat (D3/S1 juga bisa), tidak perlu pengalaman kerja atau sudah bisa bahasa Inggris. Kelas Senin-Jumat mulai 08.30, tanpa asrama.',\n  'Kampus eduwisata di Jl. Baros Jembatan Merah, Baros, Kota Sukabumi, lingkungan berbahasa Inggris, dengan ruang kelas, lab kitchen, lab housekeeping, hotel, restoran, cafe, GOR, kolam renang, masjid, dan parkir luas.',\n  'Biaya: booking kuota lalu SPP bulanan (bisa dicicil); rincian biaya ditanyakan ke admin lewat WhatsApp. JANGAN menyebut angka biaya.',\n  'Pendampingan dokumen, CV, interview, dan seleksi ke mitra manning agency berizin SIUPPAK. Keberangkatan bergantung hasil seleksi dan lowongan, umumnya 2-6 bulan setelah lulus. Magang umumnya 6-12 bulan, kontrak kerja umumnya 1-2 tahun.',\n  'Negara mitra penempatan antara lain Malaysia, Thailand, Turki, Kuwait, Qatar, Bahrain, Uni Emirat Arab, Kanada, Siprus, Irlandia, Rumania, Kroasia, Bulgaria, China, USA, dan Australia.',\n  'Kontak: WhatsApp 0811-911-2025, Instagram @globalhospitality.smi.'\n].join('\\n- ');\nconst tautan = list.slice(0, 12).map(p => '- ' + String((p.title && p.title.rendered) || '').replace(/&#8211;/g, '-').replace(/&amp;/g, '&') + ' | ' + p.link).join('\\n');\nconst judulLama = list.map(p => String((p.title && p.title.rendered) || '')).join(' || ');\nconst media = list.map(p => p.featured_media).filter(m => m && m > 0);\nconst baru = new Set(media.slice(0, 7));\nconst pilihan = [...new Set(media)].filter(m => !baru.has(m));\nconst pool = pilihan.length ? pilihan : [...new Set(media)];\nconst featured = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 0;\nconst tanggal = $now.setZone('Asia/Jakarta').toFormat('yyyy-MM-dd') + 'T07:00:00';\nconst kategori = String(topik.kategori || '5').split(',').map(s => parseInt(s.trim(), 10)).filter(n => n > 0);\nreturn [{ json: { topik_id: topik.id, kata_kunci: topik.kata_kunci, ide_judul: topik.ide_judul, sudut: topik.sudut || '', kategori, fakta, tautan, judul_lama: judulLama, featured_media: featured, tanggal } }];\n" } },
  output: [{ topik_id: 1, kata_kunci: 'housekeeping hotel', ide_judul: 'Housekeeping Hotel', sudut: 'x', kategori: [5], fakta: 'x', tautan: 'x', judul_lama: 'x', featured_media: 999, tanggal: '2026-12-21T07:00:00' }]
});

const modelAi = languageModel({
  type: '@n8n/n8n-nodes-langchain.lmChatOpenRouter',
  version: 1,
  config: {
    name: 'AI OpenRouter',
    parameters: { model: 'anthropic/claude-sonnet-4.5', options: { maxTokens: 7000, temperature: 0.7 } },
    credentials: { openRouterApi: { id: 'WSVi1mVnUwXataW2', name: 'OpenRouter account' } }
  }
});

const tulisArtikel = node({
  type: '@n8n/n8n-nodes-langchain.chainLlm',
  version: 1.9,
  config: {
    name: 'Tulis Artikel',
    parameters: {
      promptType: 'define',
      hasOutputParser: false,
      text: "=Tulis 1 artikel blog untuk website kerjakeluarnegeri.com.\nKata kunci utama: {{ $json.kata_kunci }}\nIde judul: {{ $json.ide_judul }}\nSudut pembahasan: {{ $json.sudut }}\n\nFAKTA RESMI GHS (hanya ini yang boleh dipakai tentang GHS):\n- {{ $json.fakta }}\n\nArtikel lain di blog (pilih 1-2 yang relevan untuk ditautkan di dalam isi, pakai link persis):\n{{ $json.tautan }}\n\nJudul yang SUDAH ADA (jangan buat judul atau isi yang sama): {{ $json.judul_lama }}\n\nAturan format, sama seperti artikel yang sudah berjalan:\n1. title: pola 'Kata Kunci: kalimat pemancing', maksimal 65 karakter, kata kunci di awal judul, huruf kapital tiap kata utama.\n2. excerpt: maksimal 155 karakter, memuat kata kunci dan menyebut GHS Sukabumi, gaya ajakan.\n3. content_html: 900-1300 kata dalam HTML sederhana (<p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <a>). Tanpa <h1>. Kata kunci muncul di kalimat pertama dan di satu <h2>. Gunakan 4-6 <h2>. Sertakan satu bagian <h2>Pertanyaan yang sering ditanyakan</h2> berisi 3 tanya-jawab singkat (<h3> untuk pertanyaan). Tutup dengan paragraf ajakan konsultasi gratis lewat WhatsApp GHS (kotak tombol WA akan ditambahkan otomatis, jangan tulis nomor lain).\n4. slug: huruf kecil dengan tanda hubung, dari judul.\n\nJawab HANYA dengan satu objek JSON valid tanpa teks lain, dengan kunci: title, excerpt, slug, content_html.",
      messages: { messageValues: [{ type: 'SystemMessagePromptTemplate', message: "Kamu penulis blog Global Hospitality Sukabumi (GHS), lembaga pelatihan perhotelan dan kapal pesiar di Sukabumi. Pembaca utama: lulusan SMA/SMK usia 18-30 yang bingung mau ke mana setelah lulus, dan orang tuanya. Gaya: bahasa Indonesia santai tapi sopan, menyapa pembaca dengan 'kamu', kalimat pendek, jujur, tidak lebay, tanpa emoji. Jangan mengarang data: jumlah alumni, angka gaji, biaya, persentase kelulusan, nama hotel mitra, testimoni, atau janji pasti berangkat. Untuk biaya cukup sebut bisa dicicil dan tanya admin lewat WhatsApp. Tidak boleh menulis 'bebas pajak'. Hanya pakai fakta GHS yang diberikan." }] }
    },
    subnodes: { model: modelAi }
  },
  output: [{ text: '{"title":"Contoh","excerpt":"x","slug":"contoh","content_html":"<p>x</p>"}' }]
});

const rapikan = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: { name: 'Rapikan Artikel', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: "const b = $('Siapkan Brief Artikel').first().json;\nconst raw = $input.first().json.text ?? $input.first().json.output ?? '';\nconst s = String(raw).replace(/```(json)?/g, '').trim();\nconst m = s.match(/\\{[\\s\\S]*\\}/);\nif (!m) throw new Error('AI tidak mengembalikan JSON artikel');\nconst o = JSON.parse(m[0]);\nconst title = String(o.title || '').trim();\nlet html = String(o.content_html || '').trim();\nlet excerpt = String(o.excerpt || '').replace(/\\s+/g, ' ').trim();\nconst slug = String(o.slug || title).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);\nif (!title || html.length < 2500) throw new Error('Artikel terlalu pendek atau judul kosong');\nhtml = html.replace(/<h1[^>]*>[\\s\\S]*?<\\/h1>/gi, '');\nif (/\\b(0\\d{2,3}[-\\s]?\\d{3,4}[-\\s]?\\d{3,4})\\b/.test(html.replace(/0811-911-2025|08119112025/g, ''))) throw new Error('Artikel memuat nomor telepon lain selain 0811-911-2025');\nif (excerpt.length > 160) excerpt = excerpt.slice(0, 157).replace(/\\s+\\S*$/, '') + '...';\nconst wa = 'https://wa.me/628119112025?text=' + encodeURIComponent('Halo GHS, saya mau info program perhotelan (dari artikel blog)');\nhtml += '\\n<div class=\"ghs-cta\" style=\"margin-top:28px;padding:20px 22px;border-radius:16px;background:#0F2B4C;color:#FFFFFF\"><p style=\"margin:0 0 10px;font-weight:700;font-size:18px\">Masih bingung mulai dari mana?</p><p style=\"margin:0 0 14px\">Ngobrol santai dulu dengan admin Global Hospitality Sukabumi. Tanya program, jadwal, dan cicilan biaya lewat WhatsApp.</p><a href=\"' + wa + '\" style=\"display:inline-block;background:#25D366;color:#FFFFFF;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none\">Chat WhatsApp 0811-911-2025</a></div>';\nconst body = { title, content: html, excerpt, slug, status: 'future', date: b.tanggal, categories: b.kategori };\nif (b.featured_media) body.featured_media = b.featured_media;\nreturn [{ json: { topik_id: b.topik_id, kata_kunci: b.kata_kunci, title, excerpt, slug, tanggal: b.tanggal, body } }];\n" } },
  output: [{ topik_id: 1, kata_kunci: 'x', title: 'Contoh', excerpt: 'x', slug: 'contoh', tanggal: '2026-12-21T07:00:00', body: { title: 'Contoh' } }]
});

const kirimWp = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.3,
  config: {
    name: 'Jadwalkan di WordPress',
    parameters: {
      method: 'POST',
      url: 'https://kerjakeluarnegeri.com/wp-json/wp/v2/posts',
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'wordpressApi',
      sendBody: true,
      contentType: 'json',
      specifyBody: 'json',
      jsonBody: expr('{{ JSON.stringify($json.body) }}'),
      options: { timeout: 120000 }
    },
    credentials: { wordpressApi: newCredential('WordPress GHS') }
  },
  output: [{ id: 1100, link: 'https://kerjakeluarnegeri.com/contoh/', status: 'future' }]
});

const tandaiTopik = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Tandai Topik Terbit',
    parameters: {
      resource: 'row', operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'bCmp9fQYBaZA0ku7', cachedResultName: 'ghs_blog_topik' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr("{{ $('Rapikan Artikel').first().json.topik_id }}") }] },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          status: 'terjadwal',
          post_id: expr('{{ $json.id }}'),
          link: expr('{{ $json.link }}'),
          judul_terbit: expr("{{ $('Rapikan Artikel').first().json.title }}"),
          terbit_pada: expr("{{ $('Rapikan Artikel').first().json.tanggal }}")
        },
        schema: [
          { id: 'status', displayName: 'status', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'post_id', displayName: 'post_id', required: false, defaultMatch: false, display: true, type: 'number', canBeUsedToMatch: true },
          { id: 'link', displayName: 'link', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'judul_terbit', displayName: 'judul_terbit', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'terbit_pada', displayName: 'terbit_pada', required: false, defaultMatch: false, display: true, type: 'dateTime', canBeUsedToMatch: true }
        ]
      }
    }
  },
  output: [{ id: 1 }]
});

const susunKabar = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: { name: 'Susun Kabar Telegram', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: "const a = $('Rapikan Artikel').first().json;\nconst r = $input.first().json;\nconst link = r.link || ('https://kerjakeluarnegeri.com/' + a.slug + '/');\nconst jam = String(a.tanggal).slice(0, 10) + ' 07.00 WIB';\nconst pesan = '*Blog GHS terjadwal terbit*\\n' + a.title + '\\n\\nTerbit: ' + jam + '\\nKata kunci: ' + a.kata_kunci + '\\n' + link;\nreturn ['owner', 'admin_ghs'].map(t => ({ json: { tujuan: t, pesan, divisi: 'global_hospitality', ref: String(r.id || '') } }));\n" } },
  output: [{ tujuan: 'owner', pesan: 'x', divisi: 'global_hospitality', ref: '1100' }]
});

const kirimTelegram = node({
  type: 'n8n-nodes-base.executeWorkflow',
  version: 1.2,
  config: {
    name: 'Kabari Owner & Grup GHS',
    onError: 'continueRegularOutput',
    parameters: {
      source: 'database',
      workflowId: { __rl: true, mode: 'id', value: 'I7sCaCIZ3nvjzbCP', cachedResultName: 'CORE · Kirim Telegram' },
      mode: 'each',
      options: { waitForSubWorkflow: true },
      workflowInputs: {
        mappingMode: 'defineBelow',
        value: { tujuan: expr('{{ $json.tujuan }}'), pesan: expr('{{ $json.pesan }}'), divisi: expr('{{ $json.divisi }}'), ref: expr('{{ $json.ref }}') },
        schema: [
          { id: 'tujuan', displayName: 'tujuan', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'pesan', displayName: 'pesan', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'divisi', displayName: 'divisi', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'ref', displayName: 'ref', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }
        ]
      }
    }
  },
  output: [{ status: 'terkirim' }]
});

const catatan = sticky('## GH · Auto Blog Harian\nTiap hari 06.15 WIB: ambil topik dari tabel **ghs_blog_topik** (status antre, urutan terkecil), AI menulis artikel dengan gaya blog GHS, lalu dijadwalkan terbit **07.00 WIB** di kerjakeluarnegeri.com. Foto utama memakai foto GHS yang sudah ada di Media WordPress (bergiliran).\n\nPerlu credential **WordPress GHS** (username + Application Password dari WP Admin > Users > Profile).\nTambah topik baru: isi baris di tabel ghs_blog_topik dengan status antre.', [], { color: 4, width: 420, height: 260 });

export default workflow('gh-auto-blog', 'GH · Auto Blog Harian', { settings: { timezone: 'Asia/Jakarta', executionOrder: 'v1', errorWorkflow: '4jyVnJ6iuciMI7ho' } })
  .add(jadwal)
  .to(ambilTopik)
  .to(ambilArtikel)
  .to(siapkanBrief)
  .to(tulisArtikel)
  .to(rapikan)
  .to(kirimWp)
  .to(tandaiTopik)
  .to(susunKabar)
  .to(kirimTelegram)
  .add(catatan)
  .group('Siapkan bahan', [ambilTopik, ambilArtikel, siapkanBrief], { description: 'Ambil topik antre berikutnya, daftar artikel terbaru untuk tautan internal, dan pilih foto utama' })
  .group('Tulis artikel AI', [tulisArtikel, modelAi, rapikan], { description: 'AI menulis artikel gaya blog GHS, lalu dicek dan diberi kotak ajakan WhatsApp 0811-911-2025' })
  .group('Terbitkan & kabari', [kirimWp, tandaiTopik, susunKabar, kirimTelegram], { description: 'Jadwalkan terbit 07.00 di WordPress, tandai topik, kabari owner dan grup Telegram GHS' });
