# SPE Hub - Politeknik Negeri Jakarta

Portal manajemen membership & evaluasi kinerja Society of Petroleum Engineers PNJ.

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Salin `.env.example` jadi `.env`, lalu isi dengan kredensial Firebase project kamu:

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...
```

Dapatkan dari: Firebase Console → Project Settings → Your apps → Web app config

### 3. Aktifkan Firebase Services

Di Firebase Console:
- **Firestore Database** → Create database (test mode dulu)
- **Authentication** → Get started → Sign-in method → Enable Email/Password

### 4. Set Firestore Security Rules

Di Firebase Console → Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    match /system/{docId} {
      allow read, write: if request.auth != null;
    }
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5. Run Development

```bash
npm run dev
```

Buka http://localhost:5173/

### 6. Build for Production

```bash
npm run build
```

Output ada di folder `dist/`.

---

## 🌐 Deploy ke Netlify

1. Push repo ke GitHub
2. Login Netlify → Add New Site → Import from Git
3. Pilih repo SPE Hub kamu
4. Build command: `npm run build` (otomatis terisi)
5. Publish directory: `dist` (otomatis terisi)
6. **PENTING**: Klik "Show advanced" → Tambahkan SEMUA environment variables di atas
7. Klik Deploy

---

## 👤 First-time Setup

User pertama yang **Daftar** di portal akan otomatis menjadi **Admin**. Akun selanjutnya berstatus "Pending" dan harus disetujui Admin di menu **Manajemen User**.

## 🔐 Roles

- **Admin** — akses penuh, bisa kelola user
- **Director** — bisa input nilai officer divisi mereka
- **Member** — view only

## 🛠️ Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Firebase (Auth + Firestore)
- Lucide React Icons
