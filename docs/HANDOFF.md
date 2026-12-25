# Status tindak lanjut

Diperiksa pada 25 Desember 2026. Kontrak berlaku ada di [IMPLEMENTATION.md](IMPLEMENTATION.md), hasil serta batas tes di [VALIDATION.md](VALIDATION.md), dan langkah deploy di [SUPABASE_SETUP.md](SUPABASE_SETUP.md#5-deploy-untuk-pengujian).

## Kondisi aktif

Versi aplikasi ditetapkan pengguna menjadi `1.0.0`, konsisten pada package/lockfile dan label Pengaturan. Nomor versi tidak menggantikan penerimaan layanan nyata. Reset semua data berada di Alat lanjutan bersama pemusnahan; Ekspor/Impor tetap di Data. Pemulihan massal, ID/EN, rincian konflik dan ekspor lokal tersedia.

Pengguna melaporkan koneksi/pendaftaran Supabase, migrasi 002, restart proyek, konflik dua browser serta rincian/ekspor sudah berjalan baik. Ini laporan pengguna, bukan inspeksi server oleh agent. Jangan mengulang bootstrap/migrasi/restart tanpa kegagalan baru. Protokol PT409 dan pemulihan backend lama dijelaskan dalam panduan Supabase.

Repository Git memakai branch `main` dengan commit awal persiapan 1.0.0. Pengguna sudah membuat repository remote, push dan deploy ke `https://fisku.pages.dev`, serta melaporkan login dan penggunaan aplikasi berhasil. Ini laporan pengguna, bukan penerimaan seluruh alur hosted. Kredensial, dependency, build dan artefak tes dikecualikan dari Git.

Run GitHub Actions pada commit `6a8fca0` (sudah ada di remote) berstatus sukses. Commit berikutnya memuat peningkatan efisiensi dan keamanan: client Supabase modular (Auth + PostgREST, tanpa Realtime/Storage), halaman Anggaran/Pengaturan lazy, font Instrument Sans self-host, `public/_headers` (CSP dan header keamanan), ESLint, `noUnusedLocals/Parameters`, pembaruan dependensi minor, serta CI Node 24 dengan `npm audit`. Audit memakai plugin Modern Web Guidance (terpasang pada scope local, tidak ikut repository) menghasilkan perbaikan aksesibilitas modal/toast, `prefers-reduced-motion`, guard IME dan `AbortSignal.timeout`. Detailnya ada di IMPLEMENTATION; hasil uji lokal di VALIDATION. Perubahan ini sudah di remote; CI sukses sebelum pesan commit ditulis ulang (isi file tidak berubah), dan run pada hash baru dibaca setelah push; build Cloudflare serta perilaku CSP pada hosting belum diperiksa.

## Langkah berikutnya

1. Periksa build Cloudflare untuk commit terbaru di `main`. Sesudah deploy, buka aplikasi dengan DevTools: pastikan tidak ada pelanggaran CSP di Console untuk login, sync, ekspor/impor, dan bahwa sesi login lama tetap terbaca. Bila custom domain Supabase dipakai, sesuaikan `connect-src` di `public/_headers`.
2. Pastikan Site URL serta callback konfirmasi/pemulihan Supabase mengarah ke domain hosting. Storage localhost dan hosting terpisah; perpindahan guest tetap melalui ekspor/impor eksplisit.
3. Jalankan penerimaan cloud pada URL hosting: auth/email/recovery, pemisahan owner, sync dua perangkat, konflik, offline/reconnect serta pemulihan cadangan. Catat hasil aktual di VALIDATION sebelum menyatakan siap pemakaian rutin.
4. Untuk pembatalan frontend, gunakan commit/build sebelumnya dengan env yang sesuai. Jangan menghapus data, pending atau memundurkan revision cloud.

## Verifikasi

Lint, build, domain/penyimpanan/SQL sintetis dan suite browser diperiksa lokal; bukti final hanya dicatat di VALIDATION. Agent membaca status CI GitHub tanpa mengubah layanan Supabase atau deployment. CSP belum diuji pada hosting nyata, dan pengujian lengkap layanan hosting belum diverifikasi.
