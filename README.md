## Penjelasan Singkat: Pendekatan, Kendala & Problem Solving

Sesuai dengan kriteria evaluasi, berikut adalah dokumentasi arsitektur dan cara mengatasi berbagai keterbatasan teknis dari masing-masing API platform:

---
![Hasil](public/example.png)
### 1. Pendekatan Arsitektur (Kualitas Kode)

- **Separation of Concerns (SoC)**  
  Memisahkan definisi tipe data (`src/types/social.ts`), logika pemanggilan API melalui Custom Hooks (`src/hooks/useSocialFetch.ts`), dan elemen antarmuka (Reusable UI Components).  
  Hal ini membuat kode jauh lebih rapi, terstruktur, dan tidak berulang (DRY).

- **Server-Side API Routes**  
  Semua rute fetch pihak ketiga dijembatani melalui `src/app/api/` (Next.js backend) untuk memvalidasi request dan menjaga kerahasiaan API Key agar tidak terekspos ke sisi klien.

---

### 2. Keterbatasan API & Kendala

- **Absennya Metrik Publik**  
  API Graph resmi dari Meta dan TikTok sangat restriktif. Mereka tidak menyediakan endpoint publik untuk melihat "Total Views" keseluruhan akun tanpa autentikasi pengguna secara ketat.

- **Limitasi Kuota**  
  Penggunaan pihak ketiga (RapidAPI) untuk bypass restriksi TikTok dan IG memiliki limitasi yang sangat ketat (20 request per hari untuk versi gratis).

- **Pemanggilan Berantai YouTube**  
  YouTube Data API tidak memberikan data views per video di endpoint profil/channel secara langsung.

---

### 3. Solusi yang Diterapkan (Problem Solving)

- **Kalkulasi Batch Views (IG & TikTok)**  
  Untuk mengakali tidak adanya Total Views seumur hidup, angka Total Views dan Average Views di dasbor dikalkulasikan secara dinamis berdasarkan akumulasi statistik dari 10–12 konten terbaru yang berhasil ditarik oleh API.

- **Server-Side Caching (Efisiensi Kuota)**  
  Untuk mengatasi batasan 20 request/hari, diimplementasikan caching (`next: { revalidate: 3600 }`) pada Next.js.  
  Data di-cache oleh server selama 1 jam, sehingga akses dari pengguna lain tidak akan menghabiskan kuota harian API secara berlebihan.

- **Graceful Fallback & Error Handling**  
  Jika limit kuota API (Status 429) tercapai, aplikasi tidak akan crash.  
  Server akan menangkap error tersebut dan melakukan return mock-data dengan status `200 OK`.  
  Hal ini menjamin struktur UI dashboard tetap utuh dan fungsionalitasnya tetap dapat dievaluasi.

- **Metode YouTube Fetching**  
  Menyelesaikan pemanggilan berantai dengan logika:
  1. Tarik ID Channel  
  2. Cari ID Playlist uploads  
  3. Tarik 5 ID Video terbaru  
  4. Ambil metrik `statistics.viewCount` dari kelima video tersebut  