// src/components/ui/AuthModal.tsx
'use client';

import { useState } from 'react';
import { useArchiveStore } from '@/lib/store';
import { signIn, signUp } from '@/lib/auth';
import clsx from 'clsx';

export default function AuthModal() {
  const { isAuthOpen, setAuthOpen } = useArchiveStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthOpen) return null;

  const handleSubmit = async () => {
    if (!email || !password) return;
    setIsLoading(true);
    setError(null);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      setAuthOpen(false);
      setEmail('');
      setPassword('');
    } catch (err: any) {
      const msg = err?.code === 'auth/wrong-password' || err?.code === 'auth/user-not-found'
        ? 'Invalid email or password.'
        : err?.code === 'auth/email-already-in-use'
        ? 'Email already registered.'
        : err?.message ?? 'Authentication failed.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="overlay fade-in flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthOpen(false);
      }}
    >
      <div className="w-full max-w-sm mx-auto px-6">
        <div className="bg-white border border-grey-100 p-10 fade-up">
          {/* Wordmark */}
          <p className="label-caps text-grey-400 mb-8">Archive</p>

          {/* Mode toggle */}
          <div className="flex border-b border-grey-100 mb-8">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className={clsx(
                  'label-caps pb-3 mr-6 transition-colors duration-300 border-b -mb-px',
                  mode === m
                    ? 'text-grey-900 border-grey-900'
                    : 'text-grey-400 border-transparent hover:text-grey-600'
                )}
              >
                {m === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label className="label-caps text-grey-400 block mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="name@studio.com"
                className="w-full border border-grey-200 bg-grey-50 px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none focus:bg-white placeholder:text-grey-300 transition-all duration-300"
                autoFocus
              />
            </div>

            <div>
              <label className="label-caps text-grey-400 block mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="••••••••"
                className="w-full border border-grey-200 bg-grey-50 px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none focus:bg-white placeholder:text-grey-300 transition-all duration-300"
              />
            </div>

            {error && (
              <p className="label-caps text-red-500">{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={!email || !password || isLoading}
              className={clsx(
                'label-caps py-4 border transition-all duration-300 mt-2',
                email && password && !isLoading
                  ? 'border-grey-900 bg-grey-900 text-white hover:bg-grey-700'
                  : 'border-grey-200 text-grey-300 cursor-not-allowed'
              )}
            >
              {isLoading
                ? 'Please wait…'
                : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
