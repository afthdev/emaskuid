<div align="center">

# EmasKu

**Aplikasi tabungan emas & pembanding harga toko (Indonesia) — Progressive Web App (PWA)**

Catat transaksi beli/jual emas, pantau nilai & untung/rugi dari harga **buyback** toko,
dan bandingkan harga antar toko — dalam satu Progressive Web App yang bisa diinstal dan dipakai offline.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite PWA](https://img.shields.io/badge/PWA-Vite%20%2B%20Workbox-5A0FC8?logo=pwa&logoColor=white)](https://vite-pwa-org.netlify.app)
[![Zustand](https://img.shields.io/badge/state-Zustand-443E38)](https://zustand-demo.pmnd.rs)
[![Tests](https://img.shields.io/badge/tests-33%20passing-success)](tests)

</div>

---

## Ringkasan

**EmasKu** adalah Progressive Web App (PWA) untuk **menabung emas** dan **membandingkan harga antar toko** (refaktor 1:1 dari aplikasi Flutter original).

- **Harga & berita**: diambil langsung dari API publik
  **[logam-mulia-api](https://github.com/iamutaki/logam-mulia-api)** (18 toko/vendor + berita Investor.id) dan di-cache otomatis oleh Workbox Service Worker.
- **Data tabungan** (transaksi beli/jual): disimpan **lokal di perangkat** memakai **IndexedDB** (`emasku.db`) — **tanpa login, tanpa server**, tetap dapat diakses saat offline.
- **Installable PWA**: mendukung instalasi ke home screen (iOS, Android, Desktop) dengan manifest, ikon maskable, mode standalone, dan tema terang/gelap otomatis.

---

## Tangkapan layar referensi

<p align="center">
  <img src="docs/screenshots/01-beranda.png" width="200" alt="Beranda" />
  <img src="docs/screenshots/02-pasar.png" width="200" alt="Pasar" />
  <img src="docs/screenshots/03-banding.png" width="200" alt="Banding" />
</p>
<p align="center">
  <img src="docs/screenshots/04-tabungan.png" width="200" alt="Tabungan" />
  <img src="docs/screenshots/05-berita.png" width="200" alt="Berita" />
  <img src="docs/screenshots/06-detail-toko.png" width="200" alt="Detail Toko" />
  <img src="docs/screenshots/07-tambah-transaksi.png" width="200" alt="Tambah Transaksi" />
</p>

<p align="center"><sub>Beranda · Pasar · Banding · Tabungan · Berita · Detail Toko · Tambah Transaksi</sub></p>

---

## Fitur

### Beranda
Kartu hero emas berisi **nilai tabungan**, **simpanan (gram)**, **harga buyback/gram** toko utama,
dan **untung/rugi**. Di bawahnya ada pantauan toko (watchlist) dan transaksi terakhir.
- **Tombol mata (privasi)**: menyembunyikan nominal tabungan (Nilai, Simpanan, P/L, dan angka di tab Tabungan). Harga publik tetap tampil.
- **Pull-to-refresh** untuk memuat harga terbaru.
- **Dialog Tentang & status API**: memeriksa `GET /health` secara langsung.

### Pasar
Daftar toko dari API dengan pencarian. Tandai toko dengan ikon **bookmark** untuk memantau;
toko utama ditandai **"Utama"**.

### Banding
Pilih berat (mis. 1 gr) → lihat **harga beli**, **buyback**, dan **selisih** semua toko berdampingan,
dengan penanda **"Termurah"** (beli termurah) dan **"Jual terbaik"** (buyback tertinggi).
Toko dengan kutipan tidak wajar (buyback > harga beli) tidak diikutkan sebagai pemenang.

### Tabungan
Catat transaksi **Beli/Jual** emas. Ringkasan menampilkan total gram, harga rata-rata,
modal tersimpan, nilai saat ini, dan untung/rugi.

### Berita
Berita emas dari Investor.id. Tap kartu → buka **tab browser baru** (dengan validasi URL aman);
tombol **"Ringkasan"** → baca di dalam aplikasi.

### Detail Toko
Harga terbaru per berat, **toggle Emas/Perak** (bila tersedia), **filter "Jenis emas"** (Semua / ANTAM / UBS / …), dan **grafik riwayat harga interaktif**.

---

## Cara kerja

### Sumber data
```
PWA  ──HTTPS──▶  logam-mulia-api.iamutaki.workers.dev
                    ├─ GET /health                       → status API
                    ├─ GET /api/prices                   → daftar toko
                    ├─ GET /api/prices/:toko             → harga terbaru
                    ├─ GET /api/prices/:toko/history     → riwayat harga
                    └─ GET /api/news/investor-id[/detail]→ berita
```
`usePriceStore` memuat daftar toko lalu harga terbaru **semua toko sekaligus**.
Riwayat harga di-cache di memori per `(toko, berat, material)` dan di-cache offline oleh Workbox (`NetworkFirst`).

### Perhitungan portofolio & P/L
Valuasi memakai **harga buyback** toko utama (harga kamu **jual** balik), bukan harga beli:

```
gramDimiliki  = Σ berat beli − Σ berat jual
modalBersih   = Σ total beli − Σ total jual            (total = berat × harga/gram)
hargaRata2    = Σ total beli ÷ Σ berat beli
nilaiSaatIni  = gramDimiliki × harga buyback/gram toko utama (hari ini)
untungRugi    = nilaiSaatIni − modalBersih
perubahan %   = untungRugi ÷ modalBersih × 100
```

> Catatan: rata-rata sederhana (bukan FIFO). Jika toko tidak punya harga buyback, nilai jatuh ke harga jual.

### Harga transaksi mengikuti tanggal
Saat menambah transaksi, harga **diisi otomatis** dari `.../history` — harga toko
**pada atau sebelum** tanggal transaksi — sehingga transaksi lama memakai harga saat itu,
bukan harga hari ini. Tetap bisa diubah manual (harga custom/negosiasi).

### Penyimpanan lokal & PWA Offline
- Object store `transactions` di **IndexedDB** (`emasku.db`) menyimpan transaksi secara lokal.
- Preferensi (`primary_vendor`, `watchlist_sources`, `theme_mode`, `hide_nominal`) disimpan di `localStorage`.
- Service Worker (`vite-plugin-pwa` + Workbox) melakukan precache seluruh app shell & runtime cache API agar tetap dapat dibuka offline.

---

## Arsitektur

```
src/
├── main.tsx                     # bootstrap: init DB/prefs/stores, register SW, mount React
├── App.tsx                      # routing (React Router) & shell frame
├── pwaRegister.ts               # registrasi Service Worker & notifikasi siap offline
├── styles/
│   └── theme.css                # Material 3 warm-gold theme (light + dark)
├── core/
│   ├── config/appConfig.ts      # base URL & konstanta
│   ├── testing/testIds.ts       # kontrak data-testid 1:1
│   └── utils/
│       ├── formatters.ts        # Fmt: format Rp, tanggal id-ID, angka input
│       ├── portfolio.ts         # Portfolio: logika portofolio murni
│       └── safeUrl.ts           # validasi skema URL eksternal (http/https)
├── stores/                      # state Zustand (1:1 dengan controller)
│   ├── bootstrap.ts
│   ├── priceStore.ts
│   ├── watchlistStore.ts
│   ├── transactionStore.ts
│   ├── newsStore.ts
│   ├── privacyStore.ts
│   └── snackbarStore.ts
├── data/
│   ├── api/                     # apiClient.ts, apiException.ts
│   ├── local/                   # localDatabase.ts (IndexedDB), prefsStore.ts
│   ├── models/                  # satu model per file + index.ts
│   └── repositories/            # transactionRepository.ts
├── screens/                     # per fitur
│   ├── shell/MainShell.tsx      # bottom navigation 5 tab
│   ├── dashboard/DashboardPage.tsx
│   ├── market/MarketPage.tsx, VendorDetailPage.tsx
│   ├── compare/ComparePage.tsx
│   ├── savings/SavingsPage.tsx, TransactionFormPage.tsx
│   └── news/NewsPage.tsx, NewsDetailPage.tsx
└── components/                  # komponen UI reusable + PriceLineChart SVG
```

---

## Menjalankan

**Prasyarat:** Node.js `>= 20` dan npm.

```bash
# 1. Install dependencies
npm install

# 2. Jalankan mode pengembangan (http://127.0.0.1:5173)
npm run dev

# 3. Build produksi PWA (menghasilkan dist/, manifest.webmanifest, sw.js)
npm run build

# 4. Preview build produksi PWA (http://127.0.0.1:4173)
npm run preview
```

---

## Testing

```bash
npm run typecheck
npm test
```

| File | Isi |
|------|-----|
| `tests/portfolio.test.ts` | Logika portofolio (gram, modal, rata-rata, P/L) & parsing harga |
| `tests/priceOnDate.test.ts` | Harga berdasarkan tanggal (persis / sebelum / setelah data) |
| `tests/valuation.test.ts` | Valuasi memakai buyback + fallback harga jual |
| `tests/currencyFormat.test.ts` | Format angka input (pemisah ribuan), Rp, kompak, tanggal id-ID |
| `tests/localPersistence.test.ts` | Transaksi bertahan setelah close/reopen (IndexedDB via `fake-indexeddb`) |
| `tests/pagesSmoke.test.tsx` | Render Pasar/Banding/Berita/Detail Toko/Form Transaksi + bookmark + masking privasi |
| `tests/semanticsIds.test.tsx` | Kontrak `data-testid` navigasi, `AsyncStateView`, dan validasi URL aman |

---

## Kredit

- Data harga & berita: **[iamutaki/logam-mulia-api](https://github.com/iamutaki/logam-mulia-api)** (MIT).
- Dibangun sebagai Progressive Web App dengan React, TypeScript, Vite, Zustand, dan Workbox.
