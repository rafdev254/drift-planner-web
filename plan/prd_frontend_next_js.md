# PRD — Drift Planner Web (Next.js)

## 1. Ringkasan Produk
`drift-planner-web` adalah antarmuka web untuk aplikasi **Drift Planner** yang terhubung ke `drift-planner-api` (`http://localhost:8080/api/v1`). Aplikasi ini membantu pengguna menjalankan rencana harian, menggeser tugas antar-waktu ala papan Jira, mengelola seluruh daftar tugas dengan filter & sorting, serta memantau laporan harian, mingguan, bulanan, dan kuartalan.

## 2. Stack & Konfigurasi
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Environment Variable:** `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1`
- **Timezone Display:** `Asia/Jakarta` (`WIB`, `UTC+7`)

## 3. Navigasi & Rute Halaman
Navbar utama tersedia di seluruh halaman dengan tautan ke 4 rute utama:
1. `/` — **Today Plan** (Rencana Harian & Randomizer)
2. `/jira` — **Task Board** (Papan Geser / Drag-and-Drop)
3. `/tasks` — **All Tasks** (Daftar Tugas, Filter & Sorting)
4. `/reports` — **Reports** (Laporan Daily, Weekly, Monthly, Quarterly)

## 4. Spesifikasi Detail Tiap Halaman

### 4.1 Halaman `/` — Today Plan
- **Header Tanggal:** Navigasi `<` hari sebelumnya, tanggal aktif (`YYYY-MM-DD` / format lokal WIB), tombol `Today`, dan indikator progres (`done / total`).
- **State Belum Ada Rencana (`has_plan: false`):**
  - Menampilkan *empty state* dengan tombol **Randomize Tasks** (bisa memilih jumlah tugas `count` dan opsional `category`) serta tombol **Add Manual Task**.
  - Jika *randomizer* kehabisan kandidat karena *cooldown*, tampilkan pesan informatif dan tautan ke `/tasks`.
- **State Sudah Ada Rencana (`has_plan: true`):**
  - Daftar tugas harian dengan kontrol ubah status (`open`, `pending`, `done`, `dropped`), badge `category` (`Health`, `Learning`, `Works`, `Home`, `Games`), badge `source` (`planned`, `randomized`, `manual`), dan catatan singkat (`notes`).
  - Tombol **Reroll** (menampilkan sisa kuota *reroll* jika item berasal dari *randomizer*) serta tombol **+ Add Task**.
- **Panel Samping / Ringkasan Mingguan:** Menampilkan tugas bertipe `weekly` yang aktif pada minggu berjalan beserta status/progresnya dan tautan cepat ke `/jira` atau `/tasks`.

### 4.2 Halaman `/jira` — Task Board (Drag-and-Drop)
- **5 Kolom Utama:**
  1. `Open Task` (`open_task`)
  2. `Task Hari Ini` (`today`)
  3. `Task Besok` (`tomorrow`)
  4. `Task 2 Hari Lagi` (`in_two_days`)
  5. `Task Minggu Depan` (`next_week`)
- **Interaksi Drag & Drop:**
  - Pengguna dapat menyeret (*drag*) kartu tugas dari satu kolom ke kolom lain (`PATCH /api/v1/board/move`).
  - Terapkan *optimistic UI update* saat kartu dilepas, lalu sinkronkan ke API; jika gagal, kembalikan posisi kartu dan tampilkan notifikasi *error*.
  - Setiap kartu menampilkan judul, badge `category`, badge `type` (`daily`, `weekly`, `monthly`, `quarterly`, `one_time`), dan badge `status` (`open`, `pending`, `done`, `dropped`).
  - Tombol cepat `+ Quick Task` di kolom untuk menambah tugas langsung ke kolom terkait.

### 4.3 Halaman `/tasks` — All Tasks (Katalog, Filter & Sorting)
- **Filter Bar:**
  - Filter `type`: `all` | `daily` | `weekly` | `monthly` | `quarterly` | `one_time`
  - Filter `category`: `all` | `Health` | `Learning` | `Works` | `Home` | `Games`
  - Filter `status`: `all` | `open` | `pending` | `done` | `dropped`
  - Filter `is_randomizable`: `all` | `true` | `false`
  - Input pencarian judul (`q`).
- **Sorting Controls:**
  - Urutkan berdasarkan: `created_at`, `weight`, `scheduled_date`, `due_date`, `title` dengan arah `asc` / `desc`.
- **CRUD & Aksi:**
  - Modal/drawer **Create / Edit Task** berisi: `title`, `description`, `type`, `category`, `status`, `scheduled_date`, `due_date`, `is_recurring`, `weight` (`1-10`), `cooldown_days`, `is_randomizable`.
  - Tombol ubah `status` cepat (`open`, `pending`, `done`, `dropped`) dan tombol arsip/hapus.

### 4.4 Halaman `/reports` — Reports (Daily, Weekly, Monthly, Quarterly)
- **Kontrol Granularitas & Periode:**
  - Pilihan tab/selector: `Daily`, `Weekly`, `Monthly`, `Quarterly`.
  - Navigasi periode sebelumnya/berikutnya serta `anchor_date` picker.
- **Kartu Metrik Utama:**
  - `Completion Rate (%)`, `Total Tasks`, `Done`, `Pending`, `Open`, `Dropped`.
  - Perbandingan `source` (`planned` vs `randomized` vs `manual`).
- **Visualisasi & Breakdown:**
  - Grafik tren (`GET /api/v1/reports/trend`) sesuai granularitas (*weekly* -> per hari, *monthly* -> per minggu, *quarterly* -> per bulan).
  - Tabel/bar breakdown per `category` (`Health`, `Learning`, `Works`, `Home`, `Games`).

## 5. Panduan Kerja dengan GitHub Copilot
1. Mulai dari `src/types/planner.ts` dan `src/lib/api.ts` berdasarkan kontrak endpoint pada PRD ini.
2. Bangun halaman secara bertahap: `/` (`Today Plan`) → `/tasks` (`All Tasks`) → `/jira` (`Task Board`) → `/reports` (`Reports`).
3. Pastikan setiap *request* ke API menangani *loading state*, *empty state*, dan *error state* dengan jelas.