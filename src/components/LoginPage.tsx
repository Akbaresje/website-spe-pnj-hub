import React, { useState } from 'react';
import { Mail, Lock, User, AlertCircle, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { loginUser, registerUser } from '../firebase/authService';

export const LoginPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await loginUser(email, password);
        // Auth listener akan handle redirect otomatis
      } else {
        if (!displayName.trim()) {
          throw new Error('Nama lengkap wajib diisi');
        }
        if (password.length < 6) {
          throw new Error('Password minimal 6 karakter');
        }
        const profile = await registerUser(email, password, displayName);
        if (profile.role === 'admin') {
          setSuccess('🎉 Akun Admin berhasil dibuat! Mengarahkan ke dashboard...');
        } else {
          setSuccess('✅ Pendaftaran berhasil! Menunggu approval dari Admin (Membership Chair).');
        }
      }
    } catch (err: any) {
      let msg = 'Terjadi kesalahan. Coba lagi.';
      if (err.code === 'auth/invalid-credential') msg = 'Email atau password salah.';
      else if (err.code === 'auth/email-already-in-use') msg = 'Email sudah terdaftar. Silakan login.';
      else if (err.code === 'auth/invalid-email') msg = 'Format email tidak valid.';
      else if (err.code === 'auth/weak-password') msg = 'Password terlalu lemah (minimal 6 karakter).';
      else if (err.code === 'auth/network-request-failed') msg = 'Tidak ada koneksi internet.';
      else if (err.message) msg = err.message;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Logo & Header */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 mx-auto bg-white rounded-2xl flex items-center justify-center p-2 shadow-2xl">
            <img src="/spe-logo.png" alt="SPE International" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-white font-extrabold text-2xl tracking-tight">SPE Hub</h1>
            <p className="text-red-200 text-xs font-medium tracking-wider uppercase">Politeknik Negeri Jakarta</p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-5 shadow-2xl">
          {/* Tab Switcher */}
          <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
            <button
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${mode === 'login' ? 'bg-red-600 text-white shadow-md' : 'text-red-200 hover:text-white'}`}
            >
              <LogIn size={12} />
              <span>Login</span>
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${mode === 'register' ? 'bg-red-600 text-white shadow-md' : 'text-red-200 hover:text-white'}`}
            >
              <UserPlus size={12} />
              <span>Daftar</span>
            </button>
          </div>

          {/* Form Title */}
          <div className="text-center space-y-1">
            <h2 className="text-white font-bold text-lg">
              {mode === 'login' ? 'Selamat Datang Kembali!' : 'Buat Akun Baru'}
            </h2>
            <p className="text-red-200 text-xs">
              {mode === 'login'
                ? 'Masuk untuk mengakses portal SPE Hub'
                : 'Daftar untuk bergabung dengan SPE PNJ Hub'}
            </p>
          </div>

          {/* Error / Success Banner */}
          {error && (
            <div className="bg-red-500/20 border border-red-500/40 rounded-xl p-3 flex items-start space-x-2">
              <AlertCircle size={16} className="text-red-300 shrink-0 mt-0.5" />
              <p className="text-red-200 text-xs font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl p-3 flex items-start space-x-2">
              <AlertCircle size={16} className="text-emerald-300 shrink-0 mt-0.5" />
              <p className="text-emerald-200 text-xs font-medium">{success}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-red-200 uppercase tracking-wider">Nama Lengkap</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-red-300" />
                  <input
                    type="text"
                    required
                    placeholder="Andi Wijaya"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 focus:border-amber-400 focus:bg-white/15 rounded-xl text-xs font-semibold text-white placeholder-red-300/50 focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-red-200 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-red-300" />
                <input
                  type="email"
                  required
                  placeholder="email@pnj.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 focus:border-amber-400 focus:bg-white/15 rounded-xl text-xs font-semibold text-white placeholder-red-300/50 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-red-200 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-red-300" />
                <input
                  type="password"
                  required
                  placeholder={mode === 'register' ? 'Min. 6 karakter' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-white/20 focus:border-amber-400 focus:bg-white/15 rounded-xl text-xs font-semibold text-white placeholder-red-300/50 focus:outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm shadow-lg shadow-red-700/30 transition-all cursor-pointer flex items-center justify-center space-x-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>{mode === 'login' ? 'Sedang Masuk...' : 'Sedang Mendaftar...'}</span>
                </>
              ) : (
                <>
                  {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                  <span>{mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}</span>
                </>
              )}
            </button>
          </form>

          {/* Info Box */}
          {mode === 'register' && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              <p className="text-amber-200 text-[10px] font-medium leading-relaxed">
                ℹ️ <strong>Akun pertama</strong> yang mendaftar otomatis menjadi <strong>Admin (Membership Chair)</strong>. Akun selanjutnya butuh approval dari Admin sebelum bisa akses portal.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-red-300/70 text-[10px] font-medium">
          © {new Date().getFullYear()} SPE Politeknik Negeri Jakarta • Powered by Firebase
        </p>
      </div>
    </div>
  );
};
