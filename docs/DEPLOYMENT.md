# Deployment NutriQuest

NutriQuest adalah satu proses Node.js (Next.js) yang menyimpan semua data di **satu file SQLite**. Karena itu syarat hosting-nya:

1. **Node.js 22.5 atau lebih baru** (disarankan Node 24 LTS), karena aplikasi memakai `node:sqlite`.
2. **Disk permanen** untuk file database, yang tidak hilang saat aplikasi di-restart atau di-deploy ulang.
3. **Satu instance saja.** Jangan menjalankan beberapa replika yang menulis ke file database yang sama di disk berbeda.

**Tidak cocok:** Vercel, Netlify, Cloudflare Pages, dan platform serverless lain. Penyimpanan file di sana sementara, jadi akun dan hasil peserta bisa hilang.

**Cocok:** VPS (pilihan paling sederhana dan murah), Railway, Render, atau Fly.io dengan *persistent volume*, atau laptop untuk sesi luring.

---

## Checklist sebelum online

- [ ] Admin pertama dibuat dengan kata sandi kuat: `node scripts/create-admin.mjs`.
- [ ] Akun demo dan kata sandi contoh (misalnya `admin123`) diganti atau dihapus dari Admin → Peserta & Peran.
- [ ] Aplikasi diakses lewat **HTTPS**, dan `NUTRIQUEST_APP_URL` diisi dengan URL `https://` agar cookie login bertanda `Secure`.
- [ ] `NUTRIQUEST_DB_PATH` menunjuk ke disk permanen di luar folder kode.
- [ ] Backup database terjadwal (lihat [Backup](#backup-dan-pemulihan)).
- [ ] Konten bertanda `[DRAFT]` diganti dengan materi resmi dari tim, terutama bank soal pre-test/post-test, sebelum dipakai untuk penelitian.
- [ ] `npm run build` berhasil dan `/api/health` mengembalikan `{"status":"ok"}`.

> **Belum ada pembatas percobaan login.** Kata sandi dan kode peserta bisa dicoba berulang kali. Gunakan kata sandi staf yang panjang, dan bila memakai Nginx tambahkan `limit_req` untuk `POST` ke `/login` (contoh di bawah).

---

## Opsi A — VPS (Ubuntu)

### 1. Siapkan server

```bash
# Node 24 lewat NodeSource
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs git
sudo npm install -g pm2

sudo useradd --system --create-home --shell /bin/bash nutriquest
sudo mkdir -p /var/lib/nutriquest && sudo chown nutriquest: /var/lib/nutriquest && sudo chmod 700 /var/lib/nutriquest
```

### 2. Pasang aplikasi

```bash
sudo -iu nutriquest
git clone <url-repo> app && cd app
npm ci
npm run build

export NUTRIQUEST_DB_PATH=/var/lib/nutriquest/nutriquest.sqlite
node scripts/create-admin.mjs admin@domain-anda.id "Nama Admin"
```

### 3. Jalankan dengan pm2

Buat `ecosystem.config.cjs` di folder `app` (jangan di-commit jika berisi nilai rahasia):

```js
module.exports = {
  apps: [{
    name: "nutriquest",
    script: "node_modules/next/dist/bin/next",
    args: "start -p 3000 -H 127.0.0.1",
    cwd: __dirname,
    env: {
      NODE_ENV: "production",
      NUTRIQUEST_DB_PATH: "/var/lib/nutriquest/nutriquest.sqlite",
      NUTRIQUEST_APP_URL: "https://nutriquest.domain-anda.id",
    },
  }],
};
```

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup   # ikuti perintah yang dicetak agar aplikasi hidup lagi setelah reboot
```

Aplikasi harus dijalankan **dari folder proyek** karena skema dibaca dari `sqlite/schema.sql` relatif terhadap folder kerja.

### 4. HTTPS dengan Caddy (paling mudah)

```bash
sudo apt-get install -y caddy
```

`/etc/caddy/Caddyfile`:

```
nutriquest.domain-anda.id {
    reverse_proxy 127.0.0.1:3000
}
```

```bash
sudo systemctl reload caddy
```

Caddy mengurus sertifikat HTTPS otomatis. Arahkan dulu DNS domain ke IP VPS.

#### Alternatif: Nginx dengan pembatas login

```nginx
limit_req_zone $binary_remote_addr zone=nq_login:10m rate=10r/m;

server {
    server_name nutriquest.domain-anda.id;

    location = /login {
        limit_req zone=nq_login burst=10 nodelay;
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Lalu pasang sertifikat dengan `certbot --nginx`.

### 5. Memperbarui aplikasi

```bash
sudo -iu nutriquest && cd app
node scripts/backup-db.mjs /var/lib/nutriquest/backups   # backup dulu
git pull
npm ci
npm run build
pm2 restart nutriquest
```

Skema baru diterapkan otomatis saat start (`CREATE TABLE IF NOT EXISTS`). Data lama tidak dihapus.

---

## Opsi B — Railway, Render, atau Fly.io

Syarat umumnya sama: pasang **volume permanen**, lalu arahkan database ke volume itu.

| Pengaturan | Nilai |
|---|---|
| Build command | `npm ci && npm run build` |
| Start command | `npm start` |
| Versi Node | 24 (`package.json` sudah berisi `"engines": { "node": ">=22.5.0" }`) |
| Volume | misalnya di-mount ke `/data` |
| `NUTRIQUEST_DB_PATH` | `/data/nutriquest.sqlite` |
| `NUTRIQUEST_APP_URL` | URL `https://` dari platform |
| Jumlah instance | 1 |

Admin pertama dibuat lewat shell/console platform:

```bash
NUTRIQUEST_DB_PATH=/data/nutriquest.sqlite node scripts/create-admin.mjs admin@domain-anda.id "Nama Admin"
```

---

## Opsi C — Sesi luring dari laptop (tanpa internet)

Cocok untuk sesi tatap muka di posyandu atau TPMB. Laptop menjadi server, dan HP peserta terhubung ke **hotspot/Wi-Fi yang sama**.

```bash
npm ci
npm run build
NUTRIQUEST_APP_URL=http://<ip-laptop>:3000 npx next start -H 0.0.0.0 -p 3000
```

- Cari IP laptop dengan `ip addr` (Linux), `ipconfig` (Windows), atau di pengaturan Wi-Fi. Contohnya `192.168.43.10`.
- Peserta membuka `http://192.168.43.10:3000` di browser HP.
- Izinkan port 3000 di firewall laptop jika HP tidak bisa membuka halaman. Di Fedora: `sudo firewall-cmd --add-port=3000/tcp`.
- Laptop harus tetap menyala dan tidak tidur selama sesi.
- Karena bukan HTTPS, fitur instal PWA dan cache offline mungkin tidak aktif di HP. Game, tes, dan ekspor PDF tetap berjalan.
- Data tersimpan di laptop (`.data/nutriquest.sqlite`). Backup setelah sesi.

---

## Backup dan pemulihan

Semua data ada dalam satu file. Buat salinan yang konsisten tanpa menghentikan aplikasi:

```bash
NUTRIQUEST_DB_PATH=/var/lib/nutriquest/nutriquest.sqlite node scripts/backup-db.mjs /var/lib/nutriquest/backups
```

Contoh jadwal harian pukul 02.00 (`crontab -e` sebagai user `nutriquest`):

```
0 2 * * * cd /home/nutriquest/app && NUTRIQUEST_DB_PATH=/var/lib/nutriquest/nutriquest.sqlite /usr/bin/node scripts/backup-db.mjs /var/lib/nutriquest/backups >> /var/lib/nutriquest/backup.log 2>&1
```

Simpan juga salinan di tempat lain (laptop atau cloud storage). Backup di disk yang sama tidak menolong jika disk rusak.

**Memulihkan:**

```bash
pm2 stop nutriquest
cp /var/lib/nutriquest/backups/nutriquest-<tanggal>.sqlite /var/lib/nutriquest/nutriquest.sqlite
rm -f /var/lib/nutriquest/nutriquest.sqlite-wal /var/lib/nutriquest/nutriquest.sqlite-shm
pm2 start nutriquest
```

> Jangan menyalin file `.sqlite` biasa dengan `cp` saat aplikasi berjalan: data terbaru bisa masih berada di file `-wal`. Selalu pakai `scripts/backup-db.mjs`.

---

## Pemeriksaan setelah deploy

- `curl https://domain-anda/api/health` mengembalikan `{"status":"ok","database":"sqlite"}`.
- Masuk sebagai admin, buat satu kode peserta, lalu masuk dengan kode itu dari HP.
- Kerjakan pre-test, lalu pastikan peta game terbuka.
- Ekspor laporan PDF dan Excel dari Admin → Laporan.
- Jalankan `scripts/backup-db.mjs` sekali dan pastikan filenya terbentuk.

## Masalah umum

| Gejala | Penyebab dan solusi |
|---|---|
| `No such built-in module: node:sqlite` | Versi Node terlalu lama. Pasang Node 22.5+ (disarankan 24). |
| Data hilang setelah deploy ulang | Database tidak berada di disk permanen. Atur `NUTRIQUEST_DB_PATH` ke volume. |
| `ENOENT ... sqlite/schema.sql` | Aplikasi tidak dijalankan dari folder proyek. Atur `cwd` ke folder proyek. |
| Login berhasil tetapi langsung keluar lagi | Situs dibuka lewat `http://` sementara `NUTRIQUEST_APP_URL` diawali `https://` (cookie Secure). Pakai HTTPS, atau samakan URL-nya. |
| `database is locked` | Ada dua proses yang memakai file database yang sama. Jalankan satu instance saja. |
| "Internal Server Error" saat pengembangan | Dua `next dev` berbagi folder `.next`. Hentikan salah satunya, atau pakai `NEXT_DIST_DIR`. |
| Lupa kata sandi admin | `node scripts/create-admin.mjs <email-admin> "<Nama>"` mengganti kata sandinya. |
