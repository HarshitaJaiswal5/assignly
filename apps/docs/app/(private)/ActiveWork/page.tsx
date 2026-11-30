'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import {
  ArrowRight,
  Check,
  Play,
  CloudUpload,
  Search,
  Trophy,
  Clock,
  Coins,
  CalendarDays,
  Code2,
  Palette,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

import { useActiveWork } from '@/hooks/application/getApplicants';
import type { Application } from '@/types/application.types';
import PageLoader from '@/components/PageLoader/PageLoader';

/* ---------- Timeline steps ---------- */

const steps: { label: string; icon: LucideIcon }[] = [
  { label: 'Accepted', icon: Check },
  { label: 'Submission', icon: CloudUpload },
  { label: 'Completed', icon: Trophy },
];

const LAST = steps.length - 1;

/* ---------- Helpers ---------- */

const HOUR_MS = 1000 * 60 * 60;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const getStageIndex = (stage: Application.ActiveWorkStage): number => {
  switch (stage) {
    case 'ACCEPTED':
      return 0;
    case 'SUBMISSION':
      return 1;
    case 'COMPLETED':
      return 2;
    default:
      return 0;
  }
};

const getCategoryStyle = (category: string) => {
  switch (category.toUpperCase()) {
    case 'DESIGN':
      return {
        icon: Palette,
        iconClass: 'text-pink-500',
        bgClass: 'bg-pink-50',
      };

    default:
      return {
        icon: Code2,
        iconClass: 'text-primary',
        bgClass: 'bg-accent/50',
      };
  }
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

const getTimeLeft = (deliveryDate: string) => {
  const difference = new Date(deliveryDate).getTime() - Date.now();

  if (difference <= 0) return 'Deadline passed';

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / HOUR_MS) % 24);

  if (days === 0) return `${hours}h left`;

  return `${days}d ${hours}h left`;
};

const getTimeRemaining = (deliveryDate: string) => {
  const difference = new Date(deliveryDate).getTime() - Date.now();

  if (difference <= 0) return 'Overdue';

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / HOUR_MS) % 24);

  return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
};

/* Less than a day left (or already late) */
const isUrgent = (deliveryDate: string) =>
  new Date(deliveryDate).getTime() - Date.now() <= 24 * HOUR_MS;

/* ---------- Count-up number ---------- */

function CountUp({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      setDisplay(Math.round(value * eased));

      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {prefix}
      {display.toLocaleString('en-IN')}
    </>
  );
}

/* ---------- Compact stepper ---------- */

function MiniStepper({ stage }: { stage: number }) {
  const finished = stage === LAST;

  return (
    <div className='flex items-center'>
      {steps.map(({ label, icon: Icon }, i) => {
        const done = i < stage || finished;
        const current = i === stage && !finished;

        return (
          <div key={label} className='flex items-center'>
            <span className='relative flex h-8 w-8 items-center justify-center'>
              {current && (
                <span className='absolute inset-0 animate-ping rounded-full bg-primary/30 motion-reduce:animate-none' />
              )}

              <span
                title={label}
                className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                  done
                    ? 'bg-green-500 text-white'
                    : current
                      ? 'bg-primary text-white ring-4 ring-primary/20'
                      : 'bg-accent/60 text-foreground/40'
                }`}
              >
                <Icon size={13} strokeWidth={2.5} />
              </span>
            </span>

            {i < LAST && (
              <span
                className={`mx-1.5 h-1 w-4 rounded-full ${
                  i < stage ? 'bg-green-500' : 'bg-accent'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Full stepper ---------- */

function FullStepper({ stage }: { stage: number }) {
  const finished = stage === LAST;

  return (
    <div className='relative'>
      <div className='absolute left-[10%] right-[10%] top-6 h-1 -translate-y-1/2 rounded-full bg-accent' />

      {/* Green fill sweeps across every time the card opens */}
      <div
        className='absolute left-[10%] top-6 h-1 -translate-y-1/2 overflow-hidden rounded-full'
        style={{ width: `${(stage / LAST) * 80}%` }}
      >
        <div className='h-full w-full origin-left scale-x-0 rounded-full bg-green-500 transition-transform duration-700 ease-out group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:scale-x-100 motion-reduce:transition-none' />
      </div>

      <div className='relative grid grid-cols-3'>
        {steps.map(({ label, icon: Icon }, i) => {
          const done = i < stage || finished;
          const current = i === stage && !finished;

          return (
            <div
              key={label}
              style={{ transitionDelay: `${i * 90}ms` }}
              className='flex translate-y-3 flex-col items-center opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100'
            >
              <div className='relative flex h-12 w-12 items-center justify-center'>
                {current && (
                  <span className='absolute inset-0 animate-ping rounded-full bg-primary/25 motion-reduce:animate-none' />
                )}

                <span
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                    done
                      ? 'bg-green-500 text-white'
                      : current
                        ? 'scale-110 bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/15'
                        : 'bg-accent/50 text-foreground/50 ring-1 ring-accent'
                  }`}
                >
                  <Icon size={18} strokeWidth={2.4} />
                </span>
              </div>

              <span
                className={`mt-3 text-xs ${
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

/* ---------- Active work page ---------- */

export default function ActiveWorkPage() {
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useActiveWork();

  const gigs = Array.isArray(response)
    ? response
    : ((response as { data?: Application.ActiveWorkItem[] } | undefined)
        ?.data ?? []);

  const rootRef = useRef<HTMLDivElement>(null);

  /* Sections fade up one after another once the data is in */
  useEffect(() => {
    if (isLoading || isError || prefersReducedMotion() || !rootRef.current) {
      return;
    }

    rootRef.current
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 480,
            delay: Math.min(i, 10) * 70,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );
      });
  }, [isLoading, isError]);

  /* ---------- Overview stats ---------- */

  const inProgress = gigs.filter((gig) => gig.stage !== 'COMPLETED').length;

  const overviewStats: {
    label: string;
    value: number;
    prefix?: string;
    icon: LucideIcon;
    color: string;
    bg: string;
    border: string;
    live?: boolean;
  }[] = [
    {
      label: 'Active Gigs',
      value: inProgress,
      icon: Play,
      color: 'text-primary',
      bg: 'bg-accent/50',
      border: 'border-accent/60',
      live: inProgress > 0,
    },
    {
      label: 'Awaiting Review',
      value: gigs.filter((gig) => gig.stage === 'SUBMISSION').length,
      icon: Search,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
    {
      label: 'Total Rewards',
      value: gigs.reduce((sum, gig) => sum + gig.amount, 0),
      prefix: '₹',
      icon: Coins,
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-200',
    },
    {
      label: 'Completed Gigs',
      value: gigs.filter((gig) => gig.stage === 'COMPLETED').length,
      icon: Trophy,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
      border: 'border-purple-100',
    },
  ];

  /* ---------- Loading ---------- */

  if (isLoading) {
    return <PageLoader />;
  }

  /* ---------- Error ---------- */

  if (isError) {
    return (
      <div className='flex min-h-[50vh] flex-col items-center justify-center gap-3'>
        <p className='text-sm font-medium text-red-500'>
          Failed to load your active work.
        </p>

        <button
          type='button'
          onClick={() => refetch()}
          className='rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white'
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className='min-h-full bg-background/95 px-4 py-6 sm:px-6 lg:px-8'
    >
      {/* Keyframes used by the progress bars */}
      <style>{`
        @keyframes aw-grow {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes aw-shimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(200%); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-aw-anim] { animation: none !important; }
        }
      `}</style>

      <div className='mx-auto max-w-5xl space-y-5'>
        {/* ============ Banner ============ */}

        <section
          data-reveal
          className='relative overflow-hidden rounded-[32px] bg-gradient-to-br from-accent/60 via-accent/40 to-white px-6 py-7 sm:px-10 sm:py-9'
        >
          <div
            aria-hidden
            className='absolute -right-20 top-1/2 hidden h-[340px] w-[340px] -translate-y-1/2 rounded-full bg-accent/70 md:block'
          />

          <div
            aria-hidden
            className='absolute left-[52%] top-5 hidden h-20 w-28 text-primary/25 md:block'
            style={{
              backgroundImage:
                'radial-gradient(currentColor 1.5px, transparent 1.5px)',
              backgroundSize: '14px 14px',
            }}
          />

          <div className='relative max-w-[520px]'>
            <div className='mb-3 flex items-center gap-2 text-primary'>
              <Sparkles size={16} className='animate-pulse' />

              <span className='text-xs font-semibold uppercase tracking-[0.18em]'>
                Your workspace
              </span>
            </div>

            <h1 className='text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl'>
              Active Work
            </h1>

            <p className='mt-2 text-sm text-foreground/60'>
              Keep track of your ongoing gigs, submissions and rewards.
            </p>

            {inProgress > 0 && (
              <span className='mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-foreground shadow-sm'>
                <span className='relative flex h-2 w-2'>
                  <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none' />
                  <span className='relative inline-flex h-2 w-2 rounded-full bg-green-500' />
                </span>
                {inProgress} in progress
              </span>
            )}
          </div>

          {/* Floating tiles (desktop only) */}
          <div
            aria-hidden
            className='pointer-events-none absolute right-[7%] top-1/2 hidden h-[150px] w-[220px] -translate-y-1/2 md:block'
          >
            <div className='animate-float absolute left-0 top-0 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-white shadow-lg'>
              <Trophy size={28} className='text-purple-500' />
            </div>

            <div className='animate-float absolute left-[72px] top-[34px] flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-white shadow-lg [animation-delay:-1.3s]'>
              <Coins size={28} className='text-amber-500' />
            </div>

            <div className='animate-float absolute left-[144px] top-0 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-white shadow-lg [animation-delay:-2.4s]'>
              <CloudUpload size={28} className='text-primary' />
            </div>
          </div>
        </section>

        {/* ============ Overview stats ============ */}

        <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
          {overviewStats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                data-reveal
                className={`group relative overflow-hidden rounded-2xl border ${item.border} bg-white p-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-4`}
              >
                {/* Soft corner blob */}
                <span
                  aria-hidden
                  className={`absolute -right-6 -top-6 h-20 w-20 rounded-full ${item.bg} opacity-60 transition-transform duration-500 group-hover:scale-150`}
                />

                {item.live && (
                  <span className='absolute right-3 top-3 flex h-2 w-2'>
                    <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none' />
                    <span className='relative inline-flex h-2 w-2 rounded-full bg-green-500' />
                  </span>
                )}

                <div
                  className={`relative mb-3 flex h-8 w-8 items-center justify-center rounded-xl ${item.bg} ${item.color} transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}
                >
                  <Icon size={16} />
                </div>

                <p className='relative text-xl font-bold tabular-nums text-foreground'>
                  <CountUp value={item.value} prefix={item.prefix} />
                </p>

                <p className='relative mt-0.5 text-[11px] font-medium text-stone-500'>
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* ============ Ongoing gigs heading ============ */}

        <div data-reveal className='flex items-center justify-between pt-2'>
          <div>
            <h2 className='text-sm font-bold text-foreground'>
              Your ongoing gigs
            </h2>

            <p className='mt-0.5 text-xs text-stone-400'>
              Pick up where you left off.
            </p>
          </div>

          <span className='rounded-full bg-accent/50 px-3 py-1.5 text-[10px] font-semibold text-primary'>
            {gigs.length} gig{gigs.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* ============ Gig cards ============ */}

        <div className='space-y-4'>
          {gigs.map((gig: Application.ActiveWorkItem, index: number) => {
            const stage = getStageIndex(gig.stage);
            const submitted = gig.stage === 'SUBMISSION';
            const completed = gig.stage === 'COMPLETED';
            const urgent = !completed && isUrgent(gig.deliveryDate);

            const {
              icon: Icon,
              iconClass,
              bgClass,
            } = getCategoryStyle(gig.category);

            const stats = [
              {
                label: 'Time left',
                value: getTimeRemaining(gig.deliveryDate),
                icon: Clock,
                iconClass: urgent ? 'text-red-500' : 'text-amber-500',
                bgClass: urgent ? 'bg-red-50' : 'bg-amber-50',
              },
              {
                label: 'Reward',
                value: `₹${gig.amount.toLocaleString('en-IN')}`,
                icon: Coins,
                iconClass: 'text-green-600',
                bgClass: 'bg-green-50',
              },
              {
                label: 'Deadline',
                value: formatDate(gig.deliveryDate),
                icon: CalendarDays,
                iconClass: 'text-purple-500',
                bgClass: 'bg-purple-50',
              },
            ];

            return (
              <article
                key={gig.applicationId}
                data-reveal
                tabIndex={0}
                className='group relative overflow-hidden rounded-[28px] bg-white p-5 pb-6 shadow-sm ring-1 ring-accent/60 outline-none transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10 focus-within:shadow-lg focus-within:shadow-primary/10 focus-visible:ring-2 focus-visible:ring-primary/40 sm:p-6 sm:pb-7'
              >
                {/* Decorative circle + dots */}

                <div
                  aria-hidden
                  className='pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-background opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100'
                />

                <div
                  aria-hidden
                  className='pointer-events-none absolute bottom-6 right-8 hidden h-24 w-24 bg-[radial-gradient(circle,rgba(244,81,36,0.25)_1.4px,transparent_1.8px)] bg-[size:14px_14px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 md:block'
                />

                {/* Header */}

                <div className='relative flex flex-wrap items-center justify-between gap-4'>
                  <div className='flex min-w-0 items-center gap-4'>
                    <span
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${bgClass} transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 group-focus-within:rotate-6 group-focus-within:scale-110`}
                    >
                      <Icon size={24} className={iconClass} />
                    </span>

                    <div className='min-w-0'>
                      <h2 className='truncate text-lg font-bold text-foreground'>
                        {gig.title}
                      </h2>

                      <div className='mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground/50'>
                        <span className='flex items-center gap-1.5'>
                          <span className='flex h-5 w-5 items-center justify-center rounded-full bg-amber-200 text-[9px] font-bold text-foreground'>
                            {gig.poster.name.charAt(0).toUpperCase()}
                          </span>

                          {gig.poster.name}
                        </span>

                        <span className='flex items-center gap-1.5'>
                          <CalendarDays size={12} className='text-primary' />
                          {formatDate(gig.deliveryDate)}
                        </span>

                        <span className='flex items-center gap-1.5'>
                          <Coins size={12} className='text-amber-500' />₹
                          {gig.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini stepper + Open */}

                  <div className='grid shrink-0 items-center justify-items-end'>
                    <div className='col-start-1 row-start-1 flex items-center gap-4 transition-opacity duration-200 group-hover:pointer-events-none group-hover:opacity-0 group-focus-within:pointer-events-none group-focus-within:opacity-0'>
                      <div className='hidden sm:block'>
                        <MiniStepper stage={stage} />
                      </div>

                      <span className='rounded-full bg-accent/50 px-5 py-2 text-xs font-bold text-primary'>
                        Open
                      </span>
                    </div>

                    <span
                      className={`col-start-1 row-start-1 flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 ${
                        urgent ? 'bg-red-500' : 'bg-primary'
                      }`}
                    >
                      <Clock
                        size={13}
                        className={urgent ? 'animate-pulse' : ''}
                      />
                      {getTimeLeft(gig.deliveryDate)}
                    </span>
                  </div>
                </div>

                {/* Hover / focus details */}

                <div className='relative grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 motion-reduce:transition-none'>
                  <div className='overflow-hidden'>
                    <div className='pt-8'>
                      <FullStepper stage={stage} />

                      {/* Status */}

                      <div className='mt-8 flex items-center'>
                        {completed ? (
                          <span className='inline-flex items-center gap-2 rounded-full bg-green-50 px-5 py-3 text-sm font-semibold text-green-600'>
                            <Check size={16} strokeWidth={3} />
                            Work completed
                          </span>
                        ) : submitted ? (
                          <span className='inline-flex items-center gap-2 rounded-full bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-600'>
                            <CloudUpload size={16} className='animate-pulse' />
                            Submitted, awaiting review
                          </span>
                        ) : (
                          <span className='inline-flex items-center gap-2 rounded-full bg-accent/50 px-5 py-3 text-sm font-semibold text-primary'>
                            <Play size={16} className='animate-pulse' />
                            Work accepted
                          </span>
                        )}
                      </div>

                      {/* Stat tiles */}

                      <div className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3'>
                        {stats.map(
                          (
                            {
                              label,
                              value,
                              icon: StatIcon,
                              iconClass: statIconClass,
                              bgClass: statBgClass,
                            },
                            i
                          ) => (
                            <div
                              key={label}
                              style={{ transitionDelay: `${150 + i * 90}ms` }}
                              className='flex translate-y-3 items-center gap-3 rounded-2xl bg-background px-4 py-3.5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100'
                            >
                              <span
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${statBgClass}`}
                              >
                                <StatIcon size={18} className={statIconClass} />
                              </span>

                              <div>
                                <p className='text-xl font-extrabold leading-tight text-foreground'>
                                  {value}
                                </p>

                                <p className='text-xs font-medium text-foreground/50'>
                                  {label}
                                </p>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stage progress bar along the bottom edge */}

                <div
                  aria-hidden
                  className='absolute inset-x-0 bottom-0 h-1.5 bg-accent/30'
                >
                  <div
                    data-aw-anim
                    className={`relative h-full origin-left overflow-hidden rounded-r-full ${
                      completed ? 'bg-green-500' : 'bg-primary'
                    }`}
                    style={{
                      width: `${((stage + 1) / steps.length) * 100}%`,
                      animation: `aw-grow 900ms cubic-bezier(0.22, 1, 0.36, 1) ${
                        400 + index * 120
                      }ms both`,
                    }}
                  >
                    {!completed && (
                      <span
                        data-aw-anim
                        className='absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent'
                        style={{
                          animation: 'aw-shimmer 2.4s ease-in-out infinite',
                        }}
                      />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* ============ Empty state ============ */}

        {gigs.length === 0 && (
          <div
            data-reveal
            className='relative overflow-hidden rounded-[28px] bg-gradient-to-br from-accent/60 via-accent/30 to-white px-6 py-14 text-center ring-1 ring-accent/60'
          >
            {/* Background shapes */}
            <div
              aria-hidden
              className='absolute -left-16 -top-20 h-56 w-56 rounded-full bg-accent/60'
            />
            <div
              aria-hidden
              className='absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-white/70'
            />
            <div
              aria-hidden
              className='absolute right-8 top-6 hidden h-20 w-24 text-primary/25 sm:block'
              style={{
                backgroundImage:
                  'radial-gradient(currentColor 1.5px, transparent 1.5px)',
                backgroundSize: '14px 14px',
              }}
            />

            {/* Floating tiles */}
            <div
              aria-hidden
              className='animate-float absolute left-[12%] top-[20%] hidden h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md sm:flex'
            >
              <Code2 size={20} className='text-primary' />
            </div>
            <div
              aria-hidden
              className='animate-float absolute right-[14%] top-[26%] hidden h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md [animation-delay:-1.2s] sm:flex'
            >
              <Palette size={20} className='text-pink-500' />
            </div>
            <div
              aria-hidden
              className='animate-float absolute bottom-[18%] left-[19%] hidden h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md [animation-delay:-2.1s] sm:flex'
            >
              <Coins size={20} className='text-amber-500' />
            </div>
            <div
              aria-hidden
              className='animate-float absolute bottom-[16%] right-[20%] hidden h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md [animation-delay:-0.6s] sm:flex'
            >
              <Trophy size={20} className='text-purple-500' />
            </div>

            <div className='relative'>
              <div className='relative mx-auto mb-4 flex h-16 w-16 items-center justify-center'>
                <span className='absolute inset-0 animate-ping rounded-2xl bg-primary/20 motion-reduce:animate-none' />
                <span className='relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30'>
                  <Play size={24} />
                </span>
              </div>

              <h3 className='text-base font-extrabold text-foreground'>
                No active gigs yet
              </h3>

              <p className='mx-auto mt-1.5 max-w-xs text-xs text-foreground/60'>
                Accepted gigs will appear here when you start working.
              </p>

              <Link
                href='/Explore'
                className='group/cta mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark active:scale-[0.98]'
              >
                <Search size={14} />
                Explore gigs
                <ArrowRight
                  size={14}
                  className='transition-transform group-hover/cta:translate-x-0.5'
                />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}