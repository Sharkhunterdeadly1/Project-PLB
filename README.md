# Brew & Bloom Café — Web App & Management System

> **“A Little Pause, A Lot of Happiness”**  
> Sistem Manajemen Kedai Kopi & Customer-Facing Website Terpadu berdasarkan seluruh 24 desain UI/UX Stitch (*Warm Botanical Editorial*).

---

## 🌿 Ringkasan Proyek

Aplikasi web **Brew & Bloom Café** dibangun dengan **React 18 + Vite + TypeScript + Tailwind CSS** menggunakan design system **Warm Botanical Editorial** yang diadaptasi secara pixel-perfect dari referensi desain Stitch.

Seluruh **24 screen dan modal** diimplementasikan secara interaktif, terhubung satu sama lain, dan dilengkapi sistem data bersama (*shared state & local persistence*) serta simulasi **Role-Based Access Control (RBAC)** dan otorisasi PIN kasir / supervisor.

---

## ☕ Fitur & Pemetaan 24 Desain Stitch

### 1. Customer-Facing Website
| # | Referensi Stitch | Halaman / Rute | Deskripsi Fungsional |
|---|---|---|---|
| 1 | `beranda_brew_bloom_caf_1` | `/` (Minimalist Shell) | Tampilan minimalis beranda sanctuary untuk fokus kontemplasi dan navigasi cepat. |
| 2 | `beranda_brew_bloom_caf_2` | `/` (Full Editorial) | Beranda editorial lengkap dengan Hero Banner, Quick Category pills, Barista Highlights, Promo Diskon 20% (`BLOOM20`), Suasana Kedai, dan ulasan. |
| 3 | `menu_digital_brew_bloom_caf` | `/menu` | Katalog menu digital lengkap dengan filter kategori (Coffee, Non-Coffee, Tea, Pastry, Food), pencarian live, filter urutan (populer, harga), status ketersediaan stok, dan tombol tambah cepat ke keranjang. |
| 4 | `detail_menu_iced_caramel_macchiato` | `/menu/iced-caramel-macchiato` | Halaman kustomisasi produk detail: pilihan ukuran (Regular/Large), suhu (Dingin/Hangat), jenis susu (Fresh Milk, Oat Milk Oatly, Almond Milk), tingkat manis (100%, 50%, 0%), ekstra espresso shot, catatan barista, dan kalkulasi harga real-time. |
| 5 | `keranjang_checkout_brew_bloom_caf` | `/checkout` | Alur checkout pesanan: pilihan layanan (Dine-in / Takeaway), pemilih nomor meja (Meja 01 - 10), data pemesan, kode promo `BLOOM20`, simulasi pembayaran QRIS interaktif, kasir, atau VA, kalkulasi pajak PB1 & service charge. |
| 6 | `reservasi_meja_brew_bloom_caf` | `/reservasi` | Formulir reservasi meja: pemilih tanggal, sesi jam kunjungan, jumlah tamu (pax), preferensi zona (Indoor Botanical AC, Outdoor Garden Patio, Private Mezzanine), dan permintaan khusus. |

---

### 2. Admin / Staff Back-Office Management System
| # | Referensi Stitch | Halaman / Rute | Deskripsi Fungsional |
|---|---|---|---|
| 7 | `admin_dashboard_ringkasan_operasional` | `/admin` | Dashboard operasional realtime: 4 KPI Cards (Omzet harian, Pesanan masuk, Waktu sajian, Okupansi meja), grafik tren jam sibuk (Peak Hours), proporsi omzet per kategori, antrean POS langsung, dan status shift aktif. |
| 8 | `admin_manajemen_pesanan` | `/admin/pesanan` | Master-Detail 2-Column alur pesanan: filter status (Semua, Menunggu, Diseduh, Siap, Selesai, Void), filter layanan & pembayaran, detail nota pesanan, pembaruan status kitchen, cetak struk, dan trigger pembatalan nota (Void). |
| 9 | `admin_manajemen_menu_katalog` | `/admin/menu` | Katalog manajemen menu: filter kategori & pencarian SKU, switch ketersediaan stok (Tersedia / Habis), CRUD tambah menu baru dan edit menu. |
| 10 | `admin_manajemen_reservasi_meja` | `/admin/reservasi` | Denah meja & reservasi: pemantauan status meja per zona (Tersedia, Terisi, Dipesan), alokasi meja manual walk-in, dan daftar verifikasi reservasi tamu. |
| 11 | `admin_laporan_penjualan_analitik` | `/admin/laporan` | Analitik finansial: 4 KPI keuangan bulanan, distribusi metode pembayaran (QRIS 58%, Kasir 22%, dll), ranking 5 produk terlaris, dan Buku Besar Transaksi POS terkini. |
| 12 | `admin_pengaturan_kedai_profil_bisnis` | `/admin/pengaturan` | Konfigurasi bisnis: profil kedai (nama, slogan, alamat, kontak), jadwal jam buka-tutup Senin–Minggu, batas waktu meja, toleransi keterlambatan, tarif pajak PB1 (10%) & service charge (5%). |
| 13 | `admin_hak_akses_manajemen_staf` | `/admin/staf` | Manajemen staf & RBAC: penjelasan wewenang tiap peran, tabel akun staf, status PIN otorisasi, shift kerja, status aktif/nonaktif, dan aksi reset PIN. |
| 14 | `admin_modal_tambah_akun_staf_baru` | Modal di `/admin/staf` | Formulir penambahan staf baru dengan peran (Owner, Manajer, Kasir, Barista, Waiter), shift, dan PIN otorisasi awal. |
| 15 | `admin_modal_reset_pin_otorisasi_kasir` | Modal di `/admin/staf` | Dialog perubahan PIN otorisasi kasir / supervisor dengan konfirmasi keamanan dan pencatatan alasan pergantian. |

---

### 3. Audit Log & Void Order Security Workflow
| # | Referensi Stitch | Halaman / Rute | Deskripsi Fungsional |
|---|---|---|---|
| 16 | `admin_hasil_filter_log_audit_void_pesanan` | `/admin/audit-void` | Buku log audit pembatalan nota: filter aktif, ringkasan kerugian void, tabel investigasi void (No. Nota Asli, Nominal, Alasan, Kasir, Otorisator PIN, Status). |
| 17 | `admin_modal_filter_kustom_log_audit_void` | Modal di `/admin/audit-void` | Modal penyaringan lanjutan: rentang tanggal, filter kasir, supervisor penyetuju, multi-select kategori alasan void, dan batas nominal tagihan. |
| 18 | `admin_modal_detail_riwayat_log_audit_void_pesanan` | Modal di `/admin/audit-void` | Rincian lengkap investigasi void: daftar menu yang dibatalkan, alasan rinci supervisor, dan jejak kronologi digital (Audit Trail Timeline). |
| 19 | `admin_modal_konfirmasi_void_pesanan_kasir` | Modal di `/admin/pesanan` | Modal otorisasi pembatalan nota: peringatan keamanan, dropdown alasan void, catatan penjelasan, dan input keypad 6-digit PIN supervisor. |
| 20 | `admin_notifikasi_sukses_void_pesanan` | Modal pasca-void | Notifikasi sukses void berdesain botani dengan ringkasan transaksi yang direkonsiliasi dan shortcut ke buku log audit. |
| 21 | `admin_modal_ekspor_log_audit_void_pesanan` | Modal ekspor audit | Pilihan format ekspor (.xlsx, .pdf, .csv) dan opsi catatan supervisor. |
| 22 | `admin_progress_ekspor_unduh_log_audit_void` | Modal progress ekspor | Animasi indikator progres (0%–100%) dan tahapan verifikasi digital. |
| 23 | `admin_ekspor_log_audit_selesai_berkas_siap_diunduh` | Modal unduh audit | Berkas siap diunduh: tombol unduh file riil (.csv/.xlsx) ke perangkat dan opsi kirim ke email Owner. |
| 24 | `admin_modal_ekspor_laporan_penjualan` | Modal di `/admin/laporan` & `/admin` | Modal ekspor laporan keuangan dan penjualan bulanan dengan pengunduhan berkas langsung. |

---

## 🎨 Design System & Palette (Warm Botanical Editorial)

- **Primary (`#412311` / `#5A3825`):** Rich Espresso Brown untuk identitas utama, header, dan tombol tindakan.
- **Secondary (`#546343` / `#8A9A76`):** Sage Green untuk elemen botani, chip kategori aktif, dan status sukses.
- **Tertiary (`#412300` / `#D4A373`):** Honey Gold untuk badge signature, promo, dan penanda penting.
- **Background (`#FCF9F3`):** Warm Linen Cream, memberikan nuansa kertas bertekstur lembut.
- **Typography:**
  - *Headings & Display:* **Playfair Display** (Serif editorial berkarakter hangat).
  - *Body, Label & Currency:* **Plus Jakarta Sans** (Sans-serif geometris modern dan terbaca jelas).
  - *Icons:* **Google Material Symbols Outlined** sesuai referensi Stitch.

---

## 🚀 Menjalankan Aplikasi

Aplikasi dapat dijalankan melalui terminal dengan perintah berikut:

```bash
# Menjalankan mode development
npm run dev

# Membangun versi produksi (Build & Bundle)
npm run build

# Menjalankan preview hasil build produksi
npm run preview
```

Server preview bawaan akan berjalan di `http://localhost:4173` atau mode dev di `http://localhost:3000`.

---

## 👥 Pengujian Role-Based Access Control (RBAC)

Gunakan tombol melayang **"Role: [Role]"** di pojok kanan bawah layar untuk beralih instan antara peran:
1. **Pelanggan (Customer):** Menjelajah beranda, melihat menu, memesan, checkout, dan reservasi meja.
2. **Kasir POS (Anita Rahmawati - PIN: `1234`):** Mengelola transaksi POS dan mengajukan pembatalan nota.
3. **Barista Lead (Dimas Prasetyo - PIN: `4412`):** Memantau alur Kitchen Display dan mengubah status seduhan.
4. **General Manager (Sarah Amelia - PIN: `9901`):** Memiliki wewenang verifikasi PIN untuk menyetujui **Void Pesanan**.
5. **Café Owner (Budi Santoso - PIN: `8821`):** Akses penuh ke seluruh konfigurasi, buku besar audit, dan analitik.
