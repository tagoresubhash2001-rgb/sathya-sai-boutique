import React, { useState } from 'react';
import {
  signInAdminWithGoogle,
  signInAdminWithEmail,
  verifyAdminAuthorization,
  AUTHORIZED_ADMIN_EMAIL
} from '../../services/firebase';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoadingGoogle(true);
    try {
      const user = await signInAdminWithGoogle();
      const isAuthorized = await verifyAdminAuthorization(user);

      if (!isAuthorized) {
        setError(
          `Unauthorized account (${user.email || 'unknown'}). Only ${AUTHORIZED_ADMIN_EMAIL} is authorized to access the Admin Portal.`
        );
        return;
      }

      onSuccess();
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled by user.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized in Firebase Console -> Authentication -> Settings -> Authorized domains.');
      } else {
        setError(err.message || 'Google sign-in failed. Please verify credentials.');
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (email.trim().toLowerCase() !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      setError(`Access denied. Only ${AUTHORIZED_ADMIN_EMAIL} is authorized.`);
      return;
    }

    setLoadingEmail(true);
    try {
      const user = await signInAdminWithEmail(email, password);
      const isAuthorized = await verifyAdminAuthorization(user);

      if (!isAuthorized) {
        setError('Unauthorized administrator credentials.');
        return;
      }

      onSuccess();
    } catch (err: any) {
      console.error('Email Sign In Error:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Incorrect password. Please verify your credentials or use Google Sign-In.');
      } else if (err.code === 'auth/user-not-found') {
        setError('Admin user not found. Please contact project administrator.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a few moments or use Google Sign-In.');
      } else {
        setError(err.message || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setLoadingEmail(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#48573A]/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#F2E9DC] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-[#C85A3E]/40 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-gradient-to-b from-[#E6D7C3] to-white border-b border-[#C85A3E]/40 text-center relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 left-5 p-2 rounded-full hover:bg-[#DCCAB2] text-stone-600 transition-colors"
            title="Return to Store"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 mx-auto flex items-center justify-center text-amber-900 shadow-xs mb-3">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-serif font-bold text-stone-900">
            Sree Sathya Sai Silks Admin Portal
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Secure Authentication Required
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="leading-snug">{error}</p>
            </div>
          )}

          {/* Option 1: Continue with Google */}
          <div>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loadingGoogle || loadingEmail}
              className="w-full py-3 px-4 bg-[#F2E9DC] hover:bg-[#E6D7C3] active:scale-[0.99] border border-[#C85A3E]/60 rounded-xl text-xs font-semibold text-stone-800 transition-all flex items-center justify-center gap-3 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loadingGoogle ? (
                <Loader2 className="w-4 h-4 animate-spin text-stone-600" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>
            <p className="text-[10px] text-stone-400 text-center mt-1.5">
              Authorized account: <code className="text-stone-600">{AUTHORIZED_ADMIN_EMAIL}</code>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#DCCAB2]" />
            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">or sign in with password</span>
            <div className="flex-1 h-px bg-[#DCCAB2]" />
          </div>

          {/* Option 2: Email and Password */}
          <form onSubmit={handleEmailSignIn} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={AUTHORIZED_ADMIN_EMAIL}
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingEmail || loadingGoogle}
              className="w-full py-3 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-[0.99] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {loadingEmail ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <span>Sign In to Admin Portal</span>
              )}
            </button>
          </form>
        </div>

        <div className="p-4 bg-[#E6D7C3] border-t border-[#C85A3E]/40 text-center">
          <p className="text-[11px] text-stone-500">
            Protected area. Unauthorised attempts are logged.
          </p>
        </div>
      </div>
    </div>
  );
};
