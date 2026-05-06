import React from 'react';

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface Props {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('🔥 SPE Hub Error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
          <div className="bg-white/5 backdrop-blur-md border border-red-500/30 rounded-2xl p-8 max-w-2xl w-full space-y-5 shadow-2xl">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-500/20 border border-red-500/40 rounded-2xl flex items-center justify-center text-3xl">
                ⚠️
              </div>
              <div>
                <h2 className="text-white font-extrabold text-lg">Aplikasi Mengalami Error</h2>
                <p className="text-red-200 text-xs">SPE Hub gagal dimuat. Detail error di bawah.</p>
              </div>
            </div>

            <div className="bg-black/40 border border-red-500/20 rounded-xl p-4 space-y-2">
              <p className="text-red-300 text-[10px] font-bold uppercase tracking-wider">Pesan Error:</p>
              <p className="text-red-100 text-xs font-mono break-words">
                {this.state.error?.message || 'Unknown error'}
              </p>
            </div>

            {this.state.error?.stack && (
              <details className="bg-black/40 border border-red-500/20 rounded-xl p-4">
                <summary className="text-red-300 text-[10px] font-bold uppercase tracking-wider cursor-pointer">
                  Detail Teknis (untuk developer)
                </summary>
                <pre className="text-red-100 text-[10px] font-mono mt-2 overflow-auto max-h-48 whitespace-pre-wrap">
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 space-y-2">
              <p className="text-amber-200 text-xs font-bold">💡 Kemungkinan Penyebab:</p>
              <ul className="text-amber-100 text-[11px] space-y-1 list-disc list-inside">
                <li><strong>Environment Variables belum di-set di Netlify</strong> — buka Netlify → Site Settings → Environment variables</li>
                <li><strong>Firebase Auth/Firestore belum aktif</strong> — cek Firebase Console</li>
                <li><strong>Firestore Rules salah</strong> — coba update rules ke yang membolehkan akses</li>
                <li><strong>Tidak ada koneksi internet</strong> — cek WiFi/data</li>
              </ul>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl text-sm shadow-lg transition-all cursor-pointer"
            >
              🔄 Reload Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
