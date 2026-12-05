import { useEffect } from 'react';
import { Lock, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function AuthPromptModal() {
  const { authPromptReason, authError, authBusy, closeAuthPrompt, signInWithGoogle } = useSite();

  useEffect(() => {
    if (!authPromptReason) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAuthPrompt();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authPromptReason, closeAuthPrompt]);

  if (!authPromptReason) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
        <button
          type="button"
          onClick={closeAuthPrompt}
          aria-label="Close sign-in prompt"
          className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1.5 pr-6">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#DC2626]">
            <Lock className="w-3.5 h-3.5" />
            <span>ARNZO Account</span>
          </p>
          <h2 id="auth-prompt-title" className="text-lg font-extrabold text-slate-900">
            Sign in with Google
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{authPromptReason}</p>
        </div>

        {authError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {authError}
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            disabled={authBusy}
            onClick={signInWithGoogle}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
          >
            <span>{authBusy ? 'Signing in...' : 'Continue with Google'}</span>
          </button>
          <button
            type="button"
            onClick={closeAuthPrompt}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
