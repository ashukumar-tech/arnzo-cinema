import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Lock,
  LogOut,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import {
  getFirebaseAuth,
  googleAuthProvider,
  isAuthorizedAdmin,
  isFirebaseConfigured,
} from '../lib/firebase';

interface AdminGuardProps {
  children: (ctx: { user: User; onSignOut: () => Promise<void> }) => ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  useEffect(() => {
    setMounted(true);
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    getRedirectResult(auth).catch((err) => {
      if (err instanceof Error) {
        setAuthError(err.message);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, googleAuthProvider);
        return;
      }
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSignIn = async (event: FormEvent) => {
    event.preventDefault();
    const auth = getFirebaseAuth();
    if (!auth) return;
    setAuthError(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Email sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard fallback not needed; UID is selectable in the box
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-sm font-semibold text-slate-600 shadow-xs">
          Checking ARNZO Admin session...
        </div>
      </div>
    );
  }

  if (!isFirebaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-amber-700">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h1 className="text-lg font-extrabold text-slate-900">
              Firebase Configuration Required
            </h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            To use the <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/admin</code>{' '}
            dashboard, add your <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">arnzo-movies</code>{' '}
            Firebase web app credentials to <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">.env.local</code>{' '}
            (and Cloudflare Pages environment variables):
          </p>
          <pre className="rounded-lg bg-slate-900 text-slate-100 p-3.5 text-xs overflow-x-auto">
{`VITE_FIREBASE_PROJECT_ID=arnzo-movies
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=arnzo-movies.firebaseapp.com
VITE_FIREBASE_APP_ID=...
VITE_ADMIN_UID=<your-firebase-uid>`}
          </pre>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:text-[#B91C1C]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to ARNZO Movies</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#DC2626] text-white shadow-xs">
              <Ticket className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">ARNZO Movies Admin</h1>
            <p className="text-xs text-slate-500">
              Sign in with an authorized Firebase UID (<code className="font-mono">VITE_ADMIN_UID</code>)
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <Lock className="w-4 h-4 text-[#DC2626]" />
            <span>Continue with Google</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-white px-2 text-slate-400 font-bold">or email</span>
            </div>
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#DC2626] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#DC2626] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign In with Email'}
            </button>
          </form>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to public site</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin(user.uid)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-6 sm:p-8 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">Unauthorized UID</h1>
          <p className="text-sm text-slate-600">
            Signed in as <strong className="text-slate-900">{user.email ?? 'user'}</strong>, but
            your Firebase UID is not listed in <code className="font-mono text-xs">VITE_ADMIN_UID</code>.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Your Firebase UID (paste into VITE_ADMIN_UID)
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded bg-white border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-slate-900 select-all">
                {user.uid}
              </code>
              <button
                type="button"
                onClick={() => handleCopyUid(user.uid)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 shrink-0"
              >
                {copiedUid ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <span>Public Site</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children({ user, onSignOut: handleSignOut })}</>;
}
