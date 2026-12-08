import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Download, RotateCcw, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isWebGL: boolean;
}

const SAVE_KEY = 'battletower_city_of_gold_v1';

/**
 * Top-level luxury React error boundary catching unexpected runtime or WebGL failures
 * without wiping player progress — offers instant reload, JSON save backup, or clean reset.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
    isWebGL: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    const msg = error?.message || 'Unexpected rendering error.';
    const isWebGL = /webgl|shader|context|gpu|three|framebuffer/i.test(msg);
    return { hasError: true, message: msg, isWebGL };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[BattleTower ErrorBoundary]', error, info.componentStack);
  }

  private handleExportSave = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `battletower-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore storage export failure
    }
  };

  private handleResetAndReload = () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore
    }
    window.location.reload();
  };

  public render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="w-screen h-screen bg-[#08070d] text-amber-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl border border-[#f4cf6a]/40 bg-gradient-to-b from-[#171222] to-[#0b0912] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#ffd86b]">
                {this.state.isWebGL ? 'WebGL2 Graphics Recovery' : 'Battle Tower Recovery'}
              </h1>
              <p className="text-xs text-white/60">Your saved progress is safely preserved in browser storage.</p>
            </div>
          </div>

          <div className="rounded-xl bg-black/55 border border-white/10 p-3 text-xs font-mono-num text-rose-200/90 break-words mb-4">
            {this.state.message}
          </div>

          {this.state.isWebGL && (
            <p className="text-xs text-white/70 leading-relaxed mb-5">
              On <strong>macOS / Safari / Chrome</strong>, ensure Hardware Acceleration is enabled, close excess GPU
              tabs, or wake the window after laptop sleep and click <strong>Reload City</strong>.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d4a02c] to-[#f4cf6a] text-black font-bold text-xs py-2.5 px-3 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reload City
            </button>
            <button
              onClick={this.handleExportSave}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 hover:bg-white/15 text-white font-semibold text-xs py-2.5 px-3 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Backup Save
            </button>
            <button
              onClick={this.handleResetAndReload}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/12 hover:bg-rose-500/20 text-rose-200 font-semibold text-xs py-2.5 px-3 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Save
            </button>
          </div>
        </div>
      </div>
    );
  }
}
