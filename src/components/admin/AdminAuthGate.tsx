import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { AlertCircle, ArrowLeft, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { auth, googleProvider, isFirebaseReady } from '../../lib/firebase/client';

export interface VerifiedAdminSession {
  user: User;
  email: string;
  emailJsConfigured: boolean;
}

interface AdminAuthGateProps {
  children: (session: VerifiedAdminSession, handleLogout: () => Promise<void>) => React.ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const [status, setStatus] = useState<'loading' | 'unauthenticated' | 'unauthorized' | 'authorized'>('loading');
  const [session, setSession] = useState<VerifiedAdminSession | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!isFirebaseReady || !auth) {
      setStatus('unauthenticated');
      setErrorMessage('Firebase Authentication is not configured in this environment.');
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setSession(null);
        setStatus('unauthenticated');
        return;
      }

      setStatus('loading');
      setErrorMessage('');

      try {
        const idToken = await user.getIdToken(true);
        const res = await fetch('/api/admin/verify', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        });
        const body = (await res.json()) as {
          authorized?: boolean;
          email?: string;
          emailJsConfigured?: boolean;
          error?: string;
        };

        if (res.ok && body.authorized) {
          setSession({
            user,
            email: body.email || user.email || '',
            emailJsConfigured: Boolean(body.emailJsConfigured),
          });
          setStatus('authorized');
        } else {
          setSession(null);
          setErrorMessage(
            body.error || 'Your Google account is not on the authorized administrator allowlist.'
          );
          setStatus('unauthorized');
        }
      } catch {
        setSession(null);
        setErrorMessage('Could not verify your administrator session with the server.');
        setStatus('unauthorized');
      }
    });

    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setSigningIn(true);
    setErrorMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setErrorMessage('Sign-in popup was closed before completion.');
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMessage('This domain is not yet allowlisted in Firebase Authentication.');
      } else {
        setErrorMessage('Google Sign-In failed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    setSession(null);
    setStatus('unauthenticated');
  };

  if (status === 'authorized' && session) {
    return <>{children(session, handleLogout)}</>;
  }

  return (
    <div className="min-h-screen bg-[#101112] text-[#E8E8E3] flex flex-col justify-between p-6 sm:p-10">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link to="/" className="font-display text-lg font-bold tracking-tight">
          SG<span className="text-[#A8BBA8]">.</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#92979F] hover:text-[#E8E8E3] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to Portfolio</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto border border-[#2C3035] bg-[#191B1E] p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#A8BBA8]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Protected Portfolio Administration</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#E8E8E3]">
            Administrator Sign-In
          </h1>
          <p className="text-sm text-[#92979F] leading-relaxed">
            Access requires Google Sign-In verified against the server administrator allowlist and
            Firestore security rules.
          </p>
        </div>

        {status === 'loading' ? (
          <div className="py-6 border-t border-[#2C3035] text-sm font-mono-tech text-[#92979F]">
            Verifying administrator credentials...
          </div>
        ) : (
          <>
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 border border-[#E5989B]/50 bg-[#1F1517] text-xs text-[#E8E8E3] leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-[#E5989B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="pt-2 space-y-3">
              {status === 'unauthorized' ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] transition-colors cursor-pointer min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign Out &amp; Switch Account</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={signingIn || !isFirebaseReady}
                  onClick={handleGoogleSignIn}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-50 transition-colors cursor-pointer min-h-[44px]"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{signingIn ? 'Authenticating...' : 'Continue with Google'}</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <p className="text-center font-mono-tech text-xs text-[#5C616A]">
        Restricted administrative interface · Not indexed by search engines
      </p>
    </div>
  );
}
