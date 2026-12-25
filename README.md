# Roselyn Sound — starter project

Website musik responsif yang dibangun ulang dari nol berdasarkan referensi visual yang diberikan. Ini adalah implementasi independen, bukan salinan source code atau aset dari situs referensi.

## Fitur yang tersedia
- Beranda dengan lagu pilihan, daftar terakhir diputar, genre.
- Halaman `/search` dengan pencarian katalog iTunes Search API dan saran artis.
- Player tetap di bawah: play/pause, next/previous, shuffle, repeat, progress.
- Halaman `/profile` untuk login Google, GitHub, email/password.
- Username untuk login melalui fungsi database Supabase.
- Edit username, nama tampilan, dan bio setelah login.
- Layout responsif untuk ponsel dan desktop.

## Menjalankan secara lokal
Perlu Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env
npm run dev
```

Buka alamat lokal yang ditampilkan Vite.

## Mengaktifkan login sungguhan
1. Buat project di https://supabase.com/.
2. Buka Project Settings → API, salin Project URL dan anon/public key.
3. Isi `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Buka SQL Editor Supabase dan jalankan isi `supabase/schema.sql`.
5. Di Authentication → Providers, aktifkan Google dan GitHub jika ingin memakai keduanya.
6. Atur callback URL pada provider OAuth dan Supabase. Untuk development gunakan URL callback yang diberikan Supabase; tambahkan domain produksi setelah deploy.
7. Di Authentication → URL Configuration, tambahkan URL lokal dan domain website ke Site URL / Redirect URLs.

**Jangan pernah menaruh Supabase service-role key di frontend.** Gunakan hanya anon/public key dengan RLS aktif.

## Sumber katalog musik
Halaman pencarian memakai iTunes Search API. Hasilnya dapat berisi preview audio yang disediakan Apple. Tidak semua lagu memiliki preview. Filter genre pada starter ini adalah filter sederhana berbasis teks, bukan klasifikasi genre resmi. Untuk katalog lebih lengkap, tentukan API/provider dan periksa izin penggunaan, wilayah, serta ketentuan streaming.

## Catatan sebelum produksi
- Tambahkan trigger untuk membuat baris `profiles` setelah signup, agar akun OAuth juga otomatis memiliki profil.
- Tambahkan validasi username unik dan normalisasi di database.
- Tambahkan halaman terms/privacy, rate limiting, logging, dan proteksi abuse.
- Tambahkan pengujian dan konfigurasi hosting.
- Album art dan metadata berasal dari API eksternal; gambar contoh fallback dapat diganti.

## Struktur
```text
roselyn-sound/
├── index.html
├── package.json
├── .env.example
├── README.md
├── src/
│   ├── main.js
│   └── style.css
└── supabase/
    └── schema.sql
```
