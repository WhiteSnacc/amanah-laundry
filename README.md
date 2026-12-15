# AMANAH Laundry

Website untuk pelanggan dan pengelola AMANAH Laundry. Pelanggan dapat melihat layanan, membuat pesanan, dan memantau proses cucian. Admin dan karyawan dapat mengelola pesanan, pelanggan, serta layanan. Aplikasi dibuat dengan React, TypeScript, dan Vite, dengan Supabase untuk autentikasi dan penyimpanan data.

**Website:** https://whitesnacc.github.io/amanah-laundry/

## Penjelasan Aplikasi

Aplikasi memiliki halaman publik dan dua portal setelah pengguna masuk:

- **Portal pelanggan** untuk membuat pesanan laundry, melihat status dan riwayat, serta mengelola profil.
- **Portal admin dan karyawan** untuk mengelola operasional laundry.
- **Halaman publik** untuk melihat informasi, lokasi, jam buka, dan daftar harga sebelum mendaftar.

Rute dan pembatasan akses dikelola di `src/App.tsx`. Data bersama aplikasi dikelola oleh `src/store.tsx`, sedangkan konfigurasi awal layanan dan contoh data ada di `src/data.ts`. Komunikasi dengan Supabase berada di `src/lib/` dan `src/services/`.

## Fitur dan Fungsionalitas

### Pelanggan

- Mendaftar dan masuk menggunakan nomor telepon serta kata sandi.
- Melihat daftar layanan, harga, dan estimasi waktu pengerjaan.
- Membuat pesanan dengan memilih layanan, perkiraan berat, tanggal dan waktu antar, serta catatan.
- Melihat perkiraan biaya sebelum mengirim pesanan.
- Memantau status pesanan dan mencari atau menyaring riwayat pesanan.
- Melihat detail pesanan dan nota.
- Mengubah informasi profil.

### Admin dan karyawan

- Melihat ringkasan operasional pada dashboard.
- Mengelola pesanan dan memperbarui status cucian.
- Mengelola daftar pelanggan.
- Mengelola layanan dan harga.
- Melihat nota.

Admin juga memiliki akses ke menu keuangan dan laporan. Menu tersebut tidak tersedia untuk akun karyawan biasa.

### Halaman publik dan chatbot

- Menampilkan informasi laundry, jam operasional, alamat, kontak, dan layanan.
- Menyediakan pendaftaran pelanggan dan pemulihan kata sandi.
- Menyediakan widget chatbot untuk menjawab pertanyaan tentang layanan.

Chatbot menggunakan Gemini melalui endpoint server di konfigurasi Vite. Endpoint itu aktif saat development/preview, tetapi tidak berjalan di GitHub Pages karena GitHub Pages hanya melayani file statis. Agar chatbot berfungsi di website live, endpoint perlu dipindahkan ke backend/serverless seperti Supabase Edge Functions dan `GEMINI_API_KEY` disimpan sebagai secret di backend tersebut.

## Tutorial Penggunaan

### Menjalankan aplikasi secara lokal

1. Pastikan Node.js versi 22 atau lebih baru sudah terpasang.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan konfigurasi proyek Supabase. Isi `GEMINI_API_KEY` jika ingin mencoba chatbot secara lokal.
4. Jalankan perintah:

   ```bash
   npm ci
   npm run dev
   ```

5. Buka alamat lokal yang ditampilkan Vite di terminal.

Jangan commit `.env.local` atau memasukkan Gemini API key ke variabel berawalan `VITE_`.

### Menggunakan sebagai pelanggan

1. Buka website, lalu pilih **Daftar** untuk membuat akun pelanggan.
2. Setelah mendaftar, pilih **Masuk**, buka tab **Pelanggan**, lalu masuk menggunakan nomor telepon dan kata sandi.
3. Pilih **Layanan dan harga** untuk membandingkan pilihan layanan.
4. Buka **Buat pesanan**, pilih layanan, masukkan perkiraan berat, tanggal dan waktu antar, lalu tambahkan catatan jika diperlukan.
5. Periksa perkiraan total dan kirim pesanan.
6. Buka **Status dan riwayat** untuk memantau proses pesanan. Nota dan profil tersedia dari menu pelanggan.

### Menggunakan sebagai admin atau karyawan

1. Masuk melalui tab **Karyawan** dengan akun yang telah disediakan pengelola.
2. Gunakan menu **Pesanan** untuk memeriksa dan memperbarui pesanan.
3. Gunakan **Pelanggan** dan **Layanan dan harga** untuk mengelola data operasional.
4. Admin dapat membuka **Keuangan** dan **Laporan**; akses ini tidak tersedia bagi karyawan biasa.
5. Pilih tombol keluar pada bagian profil menu untuk mengakhiri sesi.

## Pengembangan dan Deployment

Perintah yang tersedia:

```bash
npm run dev      # Menjalankan server development
npm run build    # Memeriksa TypeScript dan membangun folder dist/
npm run preview  # Meninjau hasil build secara lokal
```

Workflow `.github/workflows/deploy.yml` membangun dan menerbitkan folder `dist/` ke GitHub Pages saat ada perubahan pada branch `main`. Atur **Settings → Pages → Build and deployment → Source** ke **GitHub Actions**, lalu tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sebagai Actions secrets agar build dapat terhubung ke Supabase.
