'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { Zap, X } from 'lucide-react';
import googleLogo from '@/public/googleLogo.png';
import { authService } from '../../services/authServices';

interface AuthCardProps {
  onClose: () => void;
  mode: 'login' | 'signup';
}

export const AuthCard = ({ onClose, mode }: AuthCardProps) => {
  const isLogin = mode === 'login';

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/30 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isLogin ? 'Log in' : 'Sign up'}
        className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-white p-8 shadow-[0_24px_70px_rgba(244,81,36,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative peach blobs, same as the hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-accent/70"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-background"
        />

        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-foreground/50 shadow-sm transition hover:text-primary"
        >
          <X size={18} />
        </button>

        <div className="relative z-10">
          {/* Logo mark */}
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
            <Zap size={22} fill="currentColor" strokeWidth={0} />
          </div>

          <div className="mt-5 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              {isLogin ? (
                'Welcome back'
              ) : (
                <>
                  Join <span className="text-primary">Assignly</span>
                </>
              )}
            </h2>

            <p className="mt-2 text-base font-medium text-foreground/60">
              {isLogin
                ? 'Sign in to continue'
                : 'Create your account and get started'}
            </p>

            <p className="mt-4 text-sm leading-6 text-foreground/50">
              {isLogin
                ? 'Find nearby work and keep every handoff in one place.'
                : 'Discover campus opportunities, connect with peers, and start earning.'}
            </p>
          </div>

          <button
            onClick={() => authService.signInWithGoogle()}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-foreground shadow-md ring-1 ring-black/5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/40"
          >
            <Image src={googleLogo} alt="" width={20} height={20} />
            Continue with Google
          </button>

          <p className="mt-6 text-center text-xs leading-5 text-foreground/50">
            By continuing, you agree to our{' '}
            <span className="cursor-pointer font-medium text-primary underline underline-offset-2">
              Terms of Use
            </span>{' '}
            and{' '}
            <span className="cursor-pointer font-medium text-primary underline underline-offset-2">
              Privacy Policy
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};