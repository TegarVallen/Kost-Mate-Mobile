# KostMate 1.5.0

Jalankan: buka folder ini di VS Code, lalu di terminal `npm install` dan `npx expo start`.
APK: `npm run build:apk` (perlu akun Expo).

## Konfigurasi dan keamanan
Catatan uang disimpan di perangkat. Tidak ada API key. Internet dipakai untuk JSONPlaceholder (tugas), OpenStreetMap (peta), dan Expo Push. Login bersifat lokal (bisa beberapa akun per HP, data terpisah); kata sandi disimpan sebagai hash di SecureStore. Izin: kamera, lokasi (saat dipakai), notifikasi.

## Uji di perangkat (isi setelah diuji)
| Skenario | Hasil |
| --- | --- |
| Daftar, keluar, masuk, kata sandi salah | |
| Daftar akun kedua: datanya kosong dan terpisah; nama ganda ditolak | |
| Foto struk tersimpan dan bisa dibuka | |
| Izin kamera ditolak menampilkan pesan | |
| Lampirkan gambar dan PDF, lalu buka lagi | |
| Izin lokasi ditolak, tombol Izinkan lokasi bekerja | |
| Tambah uang masuk dan keluar, saldo benar | |
| Nominal kosong menampilkan pesan error | |
| Tekan lama menghapus catatan | |
| Data tetap ada setelah aplikasi ditutup | |
| HP kecil, HP besar, tablet, landscape | |
| APK terpasang dan berjalan | |

| Tugas: GET, POST, PATCH, DELETE, muat ulang, mode pesawat | |
| Pengingat: tambah, ubah, hapus, notifikasi berbunyi di APK | |
| Lokasi: koordinat, peta, alamat, izin ditolak | |
| Keluar lalu masuk area kos memunculkan notifikasi (tab Lokasi terbuka) | |
| Push: token, kirim, ketuk notifikasi membuka detail | |
| Nama di Profil muncul di Uang dan bertahan setelah restart | |
| Background lalu kembali, tampilan tetap benar | |

## Push notification (perlu dilakukan sendiri)
1. `npx eas-cli init` (mengisi projectId).
2. Buat proyek Firebase, unduh `google-services.json`, isi `expo.android.googleServicesFile`, unggah kunci FCM V1 lewat `npx eas-cli credentials`.
3. `npm run build:apk`. Push tidak jalan di Expo Go Android.

## Performa (Sprint 11)
Optimasi: Row memakai memo, renderItem/remove memakai useCallback, ringkasan memakai useMemo, FlatList dibatasi. Listener lokasi, AppState, notifikasi, dan fetch dibersihkan.
| Ukuran (Perf Monitor / Android Studio Profiler) | Sebelum | Sesudah |
| --- | --- | --- |
| FPS saat scroll | | |
| CPU | | |
| RAM | | |
| Render Row saat mengetik (React Profiler) | | |
