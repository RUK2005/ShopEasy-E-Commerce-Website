import { useState } from 'react';
import { VALIDATION_LIMITS } from '../lib/validation.ts';

interface AuthPageProps {
  mode: 'login' | 'register';
  authLoading: boolean;
  authError: string | null;
  onGoogleSignIn: (displayName?: string) => Promise<void>;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export function AuthPage({
  mode,
  authLoading,
  authError,
  onGoogleSignIn,
  onSwitchMode,
}: AuthPageProps) {
  const [nameDraft, setNameDraft] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const isRegister = mode === 'register';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (isRegister && nameDraft.trim().length > VALIDATION_LIMITS.displayNameMax) {
      setLocalError('Name must be 80 characters or fewer.');
      return;
    }
    await onGoogleSignIn(isRegister ? nameDraft.trim() || undefined : undefined);
  };

  const displayError = localError || authError;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#f8f7f3] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(28,35,51,0.06)] border border-slate-200/70 w-full max-w-[400px] p-8 md:p-10">
        <h1 className="text-2xl md:text-[26px] font-extrabold text-[#1c2333] text-center mb-7">
          {isRegister ? 'Create Account' : 'Sign In'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="sr-only">
                Your Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={nameDraft}
                maxLength={VALIDATION_LIMITS.displayNameMax}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Enter Your Name"
                className="w-full h-11 px-4 rounded-lg bg-[#f3f3f1] border border-slate-200 text-sm text-[#1c2333] placeholder:text-slate-400 focus:outline-none focus:border-[#efa231] focus:bg-white transition-colors"
              />
            </div>
          )}

          {displayError && (
            <div className="text-xs font-medium text-[#dc3545] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {displayError}
            </div>
          )}

          <p className="text-xs text-slate-500 text-center leading-relaxed px-1">
            {isRegister
              ? 'Use your Google account to create your ShopEasy profile securely.'
              : 'Continue securely with your verified Google account to checkout and track orders.'}
          </p>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full h-11 rounded-full bg-[#efa231] hover:bg-[#dd8f1e] disabled:opacity-60 text-[#1c2333] font-bold text-sm transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#1c2333"
                d="M21.35 11.1h-9.18v2.73h5.27c-.23 1.24-.92 2.29-1.96 2.99v2.48h3.17c1.86-1.71 2.93-4.23 2.93-7.21 0-.34-.03-.67-.08-.99z"
              />
              <path
                fill="#1c2333"
                d="M12.17 22c2.65 0 4.88-.88 6.5-2.38l-3.17-2.48c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.39v2.55C5.01 19.79 8.33 22 12.17 22z"
              />
              <path
                fill="#1c2333"
                d="M6.66 14.03a5.98 5.98 0 0 1 0-3.82V7.66H3.39a9.99 9.99 0 0 0 0 8.92l3.27-2.55z"
              />
              <path
                fill="#1c2333"
                d="M12.17 6.16c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.21 14.82 2.24 12.17 2.24c-3.84 0-7.16 2.21-8.78 5.42l3.27 2.55c.78-2.32 2.95-4.05 5.51-4.05z"
              />
            </svg>
            {authLoading
              ? 'Connecting...'
              : isRegister
                ? 'Register with Google'
                : 'Login with Google'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          {isRegister ? 'Already have an account? ' : 'New User? '}
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              onSwitchMode(isRegister ? 'login' : 'register');
            }}
            className="font-semibold text-[#c57d14] hover:underline cursor-pointer"
          >
            {isRegister ? 'Login' : 'Register Here'}
          </button>
        </p>
      </div>
    </main>
  );
}
