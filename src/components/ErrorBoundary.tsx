import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kendala saat memuat halaman.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayDetail = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          displayDetail = `${parsed.error} (${parsed.operationType} · ${parsed.path ?? 'root'})`;
        }
      } catch {
        // plain string message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B1120] p-6">
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-[#0B4F9E] dark:text-blue-400 mb-3">
              MTSS Muhammadiyah 2 Banjarmasin
            </p>
            <h1 className="font-serif text-2xl font-semibold text-slate-900 dark:text-white mb-3">
              Terjadi Gangguan Sistem
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              Mohon maaf, sistem mengalami kendala saat memproses permintaan Anda. Silakan muat ulang halaman atau kembali ke beranda.
            </p>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/70 rounded-lg p-3 mb-6 break-words text-left">
              {displayDetail}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg transition-colors"
            >
              Muat Ulang Beranda
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
