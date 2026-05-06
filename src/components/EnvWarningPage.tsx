import React from 'react';
import { missingEnvVars } from '../firebase/config';

export const EnvWarningPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
      <div className="bg-white/5 backdrop-blur-md border border-amber-500/30 rounded-2xl p-8 max-w-2xl w-full space-y-5 shadow-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-amber-500/20 border border-amber-500/40 rounded-2xl flex items-center justify-center text-3xl">
            🔧
          </div>
          <div>
            <h2 className="text-white font-extrabold text-lg">Konfigurasi Belum Lengkap</h2>
            <p className="text-amber-200 text-xs">Environment variables Firebase belum di-set.</p>
          </div>
        </div>

        <div className="bg-black/40 border border-amber-500/20 rounded-xl p-4 space-y-2">
          <p className="text-amber-300 text-[10px] font-bold uppercase tracking-wider">Variabel yang Hilang:</p>
          <ul className="space-y-1">
            {missingEnvVars.map((v) => (
              <li key={v} className="text-amber-100 text-xs font-mono">❌ {v}</li>
            ))}
          </ul>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-3">
          <p className="text-emerald-200 text-xs font-bold">📋 Cara Memperbaiki di Netlify:</p>
          <ol className="text-emerald-100 text-[11px] space-y-1.5 list-decimal list-inside leading-relaxed">
            <li>Login ke <strong>Netlify Dashboard</strong></li>
            <li>Buka project SPE Hub kamu</li>
            <li>Klik <strong>Site configuration</strong> (sidebar kiri)</li>
            <li>Klik <strong>Environment variables</strong></li>
            <li>Klik <strong>Add a variable</strong> → <strong>Add a single variable</strong></li>
            <li>Tambahkan SEMUA variabel di atas dengan nilainya dari Firebase Console</li>
            <li>Setelah semua tersimpan, klik <strong>Deploys</strong> → <strong>Trigger deploy</strong> → <strong>Deploy site</strong></li>
            <li>Tunggu 1-2 menit, lalu reload halaman ini</li>
          </ol>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
          <p className="text-blue-200 text-[11px] leading-relaxed">
            💡 <strong>Untuk testing di laptop lokal:</strong> Pastikan file <code className="bg-black/30 px-1.5 py-0.5 rounded text-[10px]">.env</code> ada di root folder dan sudah diisi. Lalu restart <code className="bg-black/30 px-1.5 py-0.5 rounded text-[10px]">npm run dev</code>.
          </p>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-sm shadow-lg transition-all cursor-pointer"
        >
          🔄 Reload Setelah Perbaiki
        </button>
      </div>
    </div>
  );
};
