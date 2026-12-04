'use client';

import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  CircleHelp,
  CircleX,
  CloudUpload,
  Clock,
  Code2,
  Coins,
  Hourglass,
  KeyRound,
  Loader2,
  Mail,
  Play,
  RotateCw,
  Search,
  ShieldCheck,
  Timer,
  Trophy,
  User,
  type LucideIcon,
} from 'lucide-react';

type Status = 'waiting' | 'loading' | 'incorrect' | 'expired' | 'success';

const OTP_LENGTH = 6;
const OTP_SECONDS = 240;
const VALID_CODE = '482915'; // dummy: verifies
const EXPIRED_CODE = '000000'; // dummy: shows "expired"
const SHOW_PREVIEW = true; // set to false to hide the state switcher

const emptyDigits = () => Array<string>(OTP_LENGTH).fill('');

const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ---------- Gig progress stepper ---------- */
const steps: { label: string; icon: LucideIcon }[] = [
  { label: 'Accepted', icon: Check },
  { label: 'Started', icon: Play },
  { label: 'Submitted', icon: CloudUpload },
  { label: 'Verify', icon: Search },
  { label: 'Done', icon: Trophy },
];
const LAST = steps.length - 1;

function Stepper({ stage }: { stage: number }) {
  const progress = Math.min(stage, LAST) / LAST;

  return (
    <div className='relative'>
      <div className='absolute left-[10%] right-[10%] top-4 h-1 -translate-y-1/2 rounded-full bg-accent' />
      <div
        className='absolute left-[10%] top-4 h-1 -translate-y-1/2 rounded-full bg-green-500 transition-all duration-500'
        style={{ width: `${progress * 80}%` }}
      />

      <div className='relative grid grid-cols-5'>
        {steps.map(({ label, icon: Icon }, i) => {
          const done = i < stage;
          const current = i === stage;

          return (
            <div key={label} className='flex flex-col items-center'>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${
                  done
                    ? 'bg-green-500 text-white'
                    : current
                      ? 'bg-primary text-white shadow-md shadow-primary/30 ring-4 ring-primary/15'
                      : 'bg-accent/50 text-foreground/40 ring-1 ring-accent'
                }`}
              >
                <Icon size={13} strokeWidth={2.5} />
              </span>
              <span
                className={`mt-2 text-[10px] sm:text-xs ${
                  current
                    ? 'font-bold text-primary'
                    : done
                      ? 'font-semibold text-foreground'
                      : 'font-medium text-foreground/50'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Avatar with label ---------- */
function Person({
  label,
  initials,
  bg,
  icon: Icon,
}: {
  label: string;
  initials: string;
  bg: string;
  icon: LucideIcon;
}) {
  return (
    <div className='flex flex-col items-center gap-1.5'>
      {/* PLACEHOLDER: swap for <Image> avatar */}
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-full text-sm font-bold text-foreground shadow-md ring-4 ring-white ${bg}`}
      >
        {initials}
      </span>
      <span className='flex items-center gap-1 text-[10px] font-semibold text-foreground/60'>
        <Icon size={11} className='text-primary' />
        {label}
      </span>
    </div>
  );
}

const previewStates: { key: Status; label: string; icon: LucideIcon }[] = [
  { key: 'waiting', label: 'Waiting', icon: Hourglass },
  { key: 'loading', label: 'Loading', icon: Loader2 },
  { key: 'incorrect', label: 'Incorrect', icon: CircleX },
  { key: 'expired', label: 'Expired', icon: Timer },
  { key: 'success', label: 'Success', icon: Trophy },
];

export default function ShareOtpPage() {
  const [digits, setDigits] = useState<string[]>(emptyDigits);
  const [status, setStatus] = useState<Status>('waiting');
  const [seconds, setSeconds] = useState(OTP_SECONDS);
  const [resent, setResent] = useState(false);

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const rowRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  const code = digits.join('');
  const complete = code.length === OTP_LENGTH;
  const locked =
    status === 'loading' || status === 'expired' || status === 'success';

  const focusBox = (i: number) => inputsRef.current[i]?.focus();

  /* Focus the first box on mount; clear any pending timeout on unmount */
  useEffect(() => {
    inputsRef.current[0]?.focus();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  /* Countdown */
  useEffect(() => {
    if (status === 'success' || status === 'expired') return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (seconds === 0 && status !== 'success' && status !== 'expired') {
      setStatus('expired');
    }
  }, [seconds, status]);

  /* Shake the boxes on a wrong code */
  useEffect(() => {
    if (status !== 'incorrect') return;
    rowRef.current?.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 400, easing: 'ease-in-out' }
    );
    inputsRef.current[OTP_LENGTH - 1]?.focus();
  }, [status]);

  /* "Resent" confirmation fades after 3s */
  useEffect(() => {
    if (!resent) return;
    const id = setTimeout(() => setResent(false), 3000);
    return () => clearTimeout(id);
  }, [resent]);

  /* ---------------- Verify (dummy: replace with your API call) ---------------- */
  const verify = () => {
    if (!complete || locked) return;
    setStatus('loading');

    timeoutRef.current = setTimeout(() => {
      if (code === VALID_CODE) {
        setStatus('success');
      } else if (code === EXPIRED_CODE) {
        setSeconds(0);
        setStatus('expired');
      } else {
        setStatus('incorrect');
      }
    }, 900);
  };

  const resend = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDigits(emptyDigits());
    setSeconds(OTP_SECONDS);
    setStatus('waiting');
    setResent(true);
    requestAnimationFrame(() => inputsRef.current[0]?.focus());
  };

  /* ---------------- Input handlers ---------------- */
  const handleChange = (i: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[i] = digit;
      return next;
    });
    if (status === 'incorrect') setStatus('waiting');
    if (digit && i < OTP_LENGTH - 1) focusBox(i + 1);
  };

  const handleKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[i - 1] = '';
        return next;
      });
      focusBox(i - 1);
    } else if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault();
      focusBox(i - 1);
    } else if (e.key === 'ArrowRight' && i < OTP_LENGTH - 1) {
      e.preventDefault();
      focusBox(i + 1);
    } else if (e.key === 'Enter') {
      verify();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    setDigits(Array.from({ length: OTP_LENGTH }, (_, i) => pasted[i] ?? ''));
    if (status === 'incorrect') setStatus('waiting');
    focusBox(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  /* ---------------- Preview switcher (demo only) ---------------- */
  const preview = (s: Status) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const fill = (v: string) => setDigits(v.split(''));

    if (s === 'waiting') {
      setDigits(emptyDigits());
      setSeconds(OTP_SECONDS);
    }
    if (s === 'loading') {
      fill(VALID_CODE);
      setSeconds((n) => n || OTP_SECONDS);
    }
    if (s === 'incorrect') {
      fill('123456');
      setSeconds((n) => n || OTP_SECONDS);
    }
    if (s === 'expired') {
      fill(EXPIRED_CODE);
      setSeconds(0);
    }
    if (s === 'success') fill(VALID_CODE);

    setStatus(s);
  };

  /* ---------------- Derived UI ---------------- */
  const stage = status === 'success' ? steps.length : 3;

  const boxClass = (filled: boolean) => {
    if (status === 'success')
      return 'border-green-300 bg-green-50 text-green-600';
    if (status === 'incorrect')
      return 'border-red-300 bg-red-50 text-red-600 focus:border-red-400 focus:ring-red-100';
    if (status === 'expired' || status === 'loading')
      return 'border-accent bg-white text-foreground/60 opacity-60';
    return filled
      ? 'border-primary/50 bg-background text-foreground focus:border-primary focus:ring-primary/15'
      : 'border-accent bg-white text-foreground focus:border-primary focus:ring-primary/15';
  };

  const message =
    status === 'incorrect'
      ? { text: "That code isn't right. Check with the poster and try again.", cls: 'text-red-500' }
      : status === 'expired'
        ? { text: 'This code has expired. Request a new one.', cls: 'text-red-500' }
        : status === 'success'
          ? { text: 'Verified! ₹500 is on its way to you.', cls: 'text-green-600' }
          : null;

  return (
    <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-xl space-y-4'>
        {/* ============ Gig header + stepper ============ */}
        <section className='rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex min-w-0 items-center gap-3.5'>
              <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/50'>
                <Code2 size={22} className='text-primary' />
              </span>
              <div className='min-w-0'>
                <h1 className='truncate text-base font-bold text-foreground'>
                  Graph problems tutoring
                </h1>
                <div className='mt-1 flex items-center gap-3 text-xs text-foreground/50'>
                  <span className='flex items-center gap-1.5'>
                    <span className='flex h-4 w-4 items-center justify-center rounded-full bg-cyan-200 text-[8px] font-bold text-foreground'>
                      A
                    </span>
                    Arjun M.
                  </span>
                  <span className='flex items-center gap-1.5'>
                    <Coins size={12} className='text-amber-500' />₹500
                  </span>
                </div>
              </div>
            </div>

            <span
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                status === 'success'
                  ? 'bg-green-50 text-green-600'
                  : 'bg-blue-50 text-blue-600'
              }`}
            >
              {status === 'success' ? <Check size={12} strokeWidth={3} /> : <Search size={12} />}
              {status === 'success' ? 'Completed' : 'In review'}
            </span>
          </div>

          <div className='mt-6'>
            <Stepper stage={stage} />
          </div>
        </section>

        {/* ============ OTP card ============ */}
        <section className='relative overflow-hidden rounded-[32px] bg-white px-6 py-9 shadow-sm ring-1 ring-accent/60 sm:px-10'>
          {/* Decorations */}
          <div
            aria-hidden
            className='pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-background'
          />
          <div
            aria-hidden
            className='pointer-events-none absolute bottom-6 left-6 hidden h-24 w-24 bg-[radial-gradient(circle,rgba(244,81,36,0.25)_1.4px,transparent_1.8px)] bg-[size:14px_14px] sm:block'
          />

          <div className='relative'>
            {/* Poster <-> You */}
            <div className='flex items-center justify-center gap-4'>
              <Person label='Poster' initials='AM' bg='bg-cyan-200' icon={Mail} />

              <div className='flex items-center gap-1.5 pb-5'>
                {[0, 1].map((n) => (
                  <span
                    key={`l${n}`}
                    className={`h-2 w-2 rounded-full ${status === 'success' ? 'bg-green-300' : 'bg-accent'}`}
                  />
                ))}
                {status === 'success' ? (
                  <CheckCircle2 size={20} className='text-green-500' />
                ) : (
                  <KeyRound size={20} className='text-primary' />
                )}
                {[0, 1].map((n) => (
                  <span
                    key={`r${n}`}
                    className={`h-2 w-2 rounded-full ${status === 'success' ? 'bg-green-300' : 'bg-accent'}`}
                  />
                ))}
              </div>

              <Person label='You' initials='PS' bg='bg-amber-200' icon={User} />
            </div>

            {/* Title */}
            <div className='mt-6 text-center'>
              <h2 className='text-2xl font-extrabold tracking-tight text-foreground'>
                Enter the 6-digit code
              </h2>
              <p className='mx-auto mt-2 max-w-xs text-sm text-foreground/55'>
                The poster got a code by email. Ask them for it to confirm your work.
              </p>
            </div>

            {/* Code boxes */}
            <div
              ref={rowRef}
              role='group'
              aria-label='6-digit verification code'
              className='mt-7 flex justify-center gap-2 sm:gap-3'
            >
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputsRef.current[i] = el;
                  }}
                  type='text'
                  inputMode='numeric'
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={d}
                  disabled={locked}
                  aria-label={`Digit ${i + 1}`}
                  aria-invalid={status === 'incorrect'}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={handlePaste}
                  onFocus={(e) => e.target.select()}
                  className={`h-14 w-11 rounded-2xl border-2 text-center text-xl font-bold outline-none transition-all focus:ring-4 sm:h-16 sm:w-14 ${boxClass(Boolean(d))}`}
                />
              ))}
            </div>

            {/* Message (reserved space so the layout doesn't jump) */}
            <p
              role={status === 'incorrect' ? 'alert' : undefined}
              className={`mt-3 min-h-5 text-center text-xs font-semibold ${message?.cls ?? ''}`}
            >
              {message?.text}
            </p>

            {/* Email + timer pills */}
            <div className='mt-3 flex flex-col items-center gap-2.5'>
              <span className='inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600'>
                <Mail size={14} />
                {resent ? 'New code sent to the poster’s email' : 'Code sent to the poster’s email'}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold tabular-nums ${
                  status === 'expired'
                    ? 'bg-red-50 text-red-500'
                    : 'bg-accent/50 text-primary'
                }`}
              >
                <Clock size={13} />
                {status === 'expired' ? 'Expired' : formatTime(seconds)}
              </span>
            </div>

            {/* Action button */}
            <div className='mt-6'>
              {status === 'success' ? (
                <Link
                  href='/ActiveWork'
                  className='flex h-14 w-full items-center justify-center gap-2 rounded-full bg-green-500 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition-all hover:-translate-y-0.5 hover:bg-green-600'
                >
                  <Check size={17} strokeWidth={3} />
                  Back to active work
                </Link>
              ) : status === 'expired' ? (
                <button
                  type='button'
                  onClick={resend}
                  className='flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark'
                >
                  <RotateCw size={16} />
                  Get a new code
                </button>
              ) : (
                <button
                  type='button'
                  onClick={verify}
                  disabled={!complete || status === 'loading'}
                  className='flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all enabled:hover:-translate-y-0.5 enabled:hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-primary/40 disabled:shadow-none'
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 size={17} className='animate-spin' />
                      Verifying…
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={17} />
                      Verify OTP
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Resend / help */}
            {status !== 'success' && (
              <div className='mt-5 flex items-center justify-center gap-6 text-xs font-semibold'>
                <button
                  type='button'
                  onClick={resend}
                  disabled={status === 'loading'}
                  className='flex items-center gap-1.5 text-primary transition-opacity hover:opacity-80 disabled:opacity-40'
                >
                  <RotateCw size={13} />
                  Resend
                </button>
                <Link
                  href='/Help'
                  className='flex items-center gap-1.5 text-foreground/60 transition-colors hover:text-primary'
                >
                  <CircleHelp size={13} />
                  Need help?
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ============ Preview switcher (demo only) ============ */}
        {SHOW_PREVIEW && (
          <div className='flex flex-col items-center gap-3 pt-2'>
            <div className='flex flex-wrap items-center justify-center gap-2'>
              <span className='text-[11px] font-medium text-foreground/50'>Preview:</span>
              {previewStates.map(({ key, label, icon: Icon }) => {
                const active = status === key;
                return (
                  <button
                    key={key}
                    type='button'
                    onClick={() => preview(key)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                      active
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-white text-foreground shadow-sm ring-1 ring-accent/60 hover:ring-primary/40'
                    }`}
                  >
                    <Icon
                      size={12}
                      className={key === 'loading' && active ? 'animate-spin' : ''}
                    />
                    {label}
                  </button>
                );
              })}
            </div>

            <p className='text-center text-[11px] text-foreground/45'>
              Try it: <b className='font-semibold text-foreground/70'>482915</b> verifies ·{' '}
              <b className='font-semibold text-foreground/70'>000000</b> expired · anything else is incorrect
            </p>
          </div>
        )}
      </div>
    </div>
  );
}