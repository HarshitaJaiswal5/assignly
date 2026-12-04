'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AppWindow,
  CalendarDays,
  Check,
  Code2,
  Coffee,
  Coins,
  Database,
  GraduationCap,
  Hash,
  Network,
  Palette,
  Pencil,
  PenTool,
  Quote,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

import {
  useGigApplicants,
  useAcceptApplicant,
  useRejectApplicant,
  useRestoreApplicant,
} from '@/hooks/application/useApplicationAction';
import PageLoader from '@/components/PageLoader/PageLoader';

type Status = 'pending' | 'accepted' | 'rejected';

type Applicant = {
  id: string;
  name: string;
  avatarBg: string;
  branch: string;
  year: string;
  tags: string[];
  keywords: string[];
  note: string;
  gigsDone: number;
  status: Status;
};

/* ------------------------------------------------------------------ */
/* Config + helpers                                                   */
/* ------------------------------------------------------------------ */

type FilterKey = 'all' | Status;

const tabs: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
];

const tagStyle: Record<string, { icon: LucideIcon; cls: string }> = {
  DSA: { icon: Code2, cls: 'bg-accent/50 text-primary' },
  Web: { icon: AppWindow, cls: 'bg-blue-50 text-blue-600' },
  Java: { icon: Coffee, cls: 'bg-amber-50 text-amber-600' },
  Python: { icon: Terminal, cls: 'bg-green-50 text-green-600' },
  Database: { icon: Database, cls: 'bg-purple-50 text-purple-600' },
  Design: { icon: Palette, cls: 'bg-pink-50 text-pink-600' },
  Writing: { icon: PenTool, cls: 'bg-accent/50 text-primary' },
};

const fallbackTag = {
  icon: Code2,
  cls: 'bg-stone-100 text-stone-600',
};

const avatarColors = [
  'bg-violet-200',
  'bg-teal-200',
  'bg-orange-200',
  'bg-stone-300',
  'bg-blue-200',
  'bg-pink-200',
];

const initialsOf = (name: string) =>
  (name ?? '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();

const formatDeadline = (date?: string | null) => {
  if (!date) return 'No deadline';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return 'No deadline';

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

const normalizeStatus = (status?: string | null): Status => {
  const value = (status ?? '').toLowerCase();

  if (value === 'accepted') return 'accepted';
  if (value === 'rejected') return 'rejected';

  return 'pending';
};

const cleanText = (value: unknown): string => {
  const text = value == null ? '' : String(value).trim();

  if (!text) return '';
  if (/^(n\/?a|null|undefined|none|-+)$/i.test(text)) return '';
  if (/not\s*(specified|provided|available|mentioned|set)/i.test(text)) {
    return '';
  }

  return text;
};

const formatYear = (value: unknown): string => {
  const text = cleanText(value);

  if (!text) return '';
  if (/^\d+$/.test(text)) return `Year ${text}`;

  return text;
};

/**
 * Extracts readable text from a keyword.
 *
 * Supports:
 * - "React"
 * - { label: "React", tone: "blue" }
 * - { name: "React" }
 * - { keyword: "React" }
 * - { value: "React" }
 *
 * Prevents objects from being rendered as "[object Object]".
 */
const getKeywordText = (item: unknown): string => {
  if (typeof item === 'string' || typeof item === 'number') {
    return cleanText(item);
  }

  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return '';
  }

  const keyword = item as Record<string, unknown>;

  const possibleFields = ['label', 'name', 'value', 'keyword', 'title', 'text'];

  for (const field of possibleFields) {
    const value = keyword[field];

    if (typeof value === 'string' || typeof value === 'number') {
      const text = cleanText(value);
      if (text) return text;
    }

    // Handle nested keyword objects if the API returns them.
    if (value && typeof value === 'object') {
      const nestedText = getKeywordText(value);
      if (nestedText) return nestedText;
    }
  }

  return '';
};

/**
 * Normalizes keywords from the API into string[].
 * Supports arrays of strings, arrays of objects, and comma-separated strings.
 */
const toList = (value: unknown): string[] => {
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  return raw
    .map(getKeywordText)
    .filter(Boolean)
    .filter((keyword, index, array) => array.indexOf(keyword) === index);
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const tap =
  'touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

/* ------------------------------------------------------------------ */
/* Small pieces                                                       */
/* ------------------------------------------------------------------ */

function Toast({ message }: { message: string | null }) {
  return (
    <div
      role='status'
      aria-live='polite'
      className='pointer-events-none fixed inset-x-0 top-4 z-[200] flex justify-center px-4'
    >
      {message && (
        <div className='flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-semibold text-white shadow-xl'>
          <Check size={14} className='text-green-400' />
          {message}
        </div>
      )}
    </div>
  );
}

function ConfirmDialog({
  applicant,
  othersCount,
  onConfirm,
  onClose,
  isPending,
}: {
  applicant: Applicant;
  othersCount: number;
  onConfirm: () => void;
  onClose: () => void;
  isPending: boolean;
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPending) onCloseRef.current();
    };

    document.addEventListener('keydown', onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isPending]);

  return (
    <div
      className='fixed inset-0 z-[100] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4'
      onMouseDown={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-label={`Accept ${applicant.name}`}
        onMouseDown={(e) => e.stopPropagation()}
        className='w-full max-w-md overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]'
      >
        <div className='relative overflow-hidden bg-accent/40 px-6 py-6 text-center'>
          <span
            aria-hidden
            className='absolute -right-10 -top-12 h-32 w-32 rounded-full bg-accent/70'
          />

          <span
            className={`relative mx-auto flex h-16 w-16 items-center justify-center rounded-full text-lg font-extrabold text-foreground shadow-md ring-4 ring-white ${applicant.avatarBg}`}
          >
            {initialsOf(applicant.name)}
          </span>

          <h2 className='relative mt-3 text-lg font-extrabold text-foreground'>
            Accept {applicant.name}?
          </h2>
        </div>

        <div className='px-6 py-5'>
          <p className='text-sm leading-6 text-foreground/70'>
            {applicant.name} will be notified and can start right away.
            {othersCount > 0 && (
              <>
                {' '}
                The other{' '}
                <span className='font-bold text-foreground'>
                  {othersCount} pending applicant
                  {othersCount === 1 ? '' : 's'}
                </span>{' '}
                will be rejected, since a gig goes to one person.
              </>
            )}
          </p>

          <div className='mt-5 flex items-center justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={isPending}
              className={`rounded-full bg-white px-5 py-2.5 text-xs font-bold text-foreground shadow-sm ring-1 ring-accent/70 transition hover:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 ${tap}`}
            >
              Cancel
            </button>

            <button
              type='button'
              onClick={onConfirm}
              disabled={isPending}
              autoFocus
              className={`flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60 ${tap}`}
            >
              <Check size={14} strokeWidth={3} />
              {isPending ? 'Accepting...' : 'Yes, accept'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Applicant card                                                     */
/* ------------------------------------------------------------------ */

const keywordStyles: { icon: LucideIcon; cls: string }[] = [
  {
    icon: Sparkles,
    cls: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Network,
    cls: 'bg-orange-50 text-orange-600',
  },
  {
    icon: GraduationCap,
    cls: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Pencil,
    cls: 'bg-pink-50 text-pink-600',
  },
];

function ApplicantCard({
  applicant,
  canAccept,
  canRestore,
  isMutating,
  onAccept,
  onReject,
  onRestore,
}: {
  applicant: Applicant;
  canAccept: boolean;
  canRestore: boolean;
  isMutating: boolean;
  onAccept: () => void;
  onReject: () => void;
  onRestore: () => void;
}) {
  const { status } = applicant;

  const academicInfo = [applicant.branch, applicant.year]
    .filter(Boolean)
    .join(' · ');

  return (
    <article
      data-card
      className={`group flex flex-col rounded-3xl bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 ${
        status === 'accepted'
          ? 'ring-2 ring-green-300'
          : status === 'rejected'
            ? 'opacity-80 ring-1 ring-accent/50'
            : 'ring-1 ring-accent/60'
      }`}
    >
      {/* Avatar + name, stream, year, gigs done */}
      <div className='flex items-center gap-3.5'>
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-foreground shadow-sm ring-2 ring-white transition-transform duration-300 group-hover:scale-105 ${applicant.avatarBg}`}
        >
          {initialsOf(applicant.name)}
        </span>

        <div className='min-w-0'>
          <h3 className='truncate text-base font-extrabold text-foreground'>
            {applicant.name}
          </h3>

          <p className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-foreground/55'>
            {academicInfo && (
              <>
                <span className='flex items-center gap-1'>
                  <GraduationCap size={12} className='text-primary' />
                  {academicInfo}
                </span>

                <span aria-hidden>·</span>
              </>
            )}

            <span className='flex items-center gap-1 font-semibold text-foreground'>
              <Trophy size={12} className='text-primary' />
              {applicant.gigsDone} gig
              {applicant.gigsDone === 1 ? '' : 's'} done
            </span>
          </p>
        </div>
      </div>

      {/* Tags (skills) */}
      {applicant.tags.length > 0 && (
        <div className='mt-4 flex flex-wrap gap-2'>
          {applicant.tags.map((tag, index) => {
            const style = tagStyle[tag] ?? fallbackTag;
            const TagIcon = style.icon;

            return (
              <span
                key={`${tag}-${index}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${style.cls}`}
              >
                <TagIcon size={11} />
                {tag}
              </span>
            );
          })}
        </div>
      )}
      {/* Colorful Keywords */}
      {applicant.keywords.length > 0 && (
        <div className='mt-3 flex flex-wrap gap-2'>
          {applicant.keywords.map((keyword, index) => {
            const style =
              keywordStyles[index % keywordStyles.length] ?? {
                icon: Sparkles,
                cls: 'bg-emerald-50 text-emerald-600',
              };
            const KeywordIcon = style.icon;

            return (
              <span
                key={`${keyword}-${index}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${style.cls}`}
              >
                <KeywordIcon size={12} />
                {keyword}
              </span>
            );
          })}
        </div>
      )}

      {/* Description */}
      {applicant.note && (
        <p className='mt-4 flex min-h-[3.25rem] flex-1 items-start gap-2.5 rounded-2xl bg-background px-4 py-3 text-xs leading-5 text-foreground/70'>
          <Quote size={14} className='mt-0.5 shrink-0 text-primary/60' />

          <span>{applicant.note}</span>
        </p>
      )}

      {/* Actions */}
      <div className='mt-4'>
        {status === 'pending' && (
          <div className='grid grid-cols-2 gap-3'>
            <button
              type='button'
              onClick={onAccept}
              disabled={isMutating || !canAccept}
              className={`flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white shadow-md shadow-primary/25 transition-all hover:-translate-y-0.5 hover:bg-primary-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${tap}`}
            >
              <Check size={15} strokeWidth={3} />
              Accept
            </button>

            <button
              type='button'
              onClick={onReject}
              disabled={isMutating}
              className={`flex h-11 items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-foreground/70 shadow-sm ring-1 ring-accent/70 transition-all hover:text-red-500 hover:ring-red-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${tap}`}
            >
              <X size={15} />
              Reject
            </button>
          </div>
        )}

        {status === 'accepted' && (
          <div className='flex h-11 items-center justify-center gap-2 rounded-full bg-green-50 text-sm font-bold text-green-600'>
            <Check size={15} strokeWidth={3} />
            Accepted
          </div>
        )}

        {status === 'rejected' && (
          <div className='flex items-center gap-3'>
            <div className='flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-stone-100 text-sm font-bold text-stone-500'>
              <X size={15} />
              Rejected
            </div>

            {canRestore && (
              <button
                type='button'
                onClick={onRestore}
                disabled={isMutating}
                className={`flex h-11 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-foreground/70 shadow-sm ring-1 ring-accent/70 transition hover:text-primary hover:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 ${tap}`}
              >
                <RotateCcw size={13} />
                Restore
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Main page                                                          */
/* ------------------------------------------------------------------ */

export default function GigApplicantsPage() {
  const params = useParams<{ gigId: string }>();
  const gigId = params.gigId;

  const [filter, setFilter] = useState<FilterKey>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  /* ------------------------- API queries -------------------------- */

  const { data, isLoading, isError, refetch } = useGigApplicants(gigId);

  const acceptMutation = useAcceptApplicant();
  const rejectMutation = useRejectApplicant();
  const restoreMutation = useRestoreApplicant();

  const isMutating =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    restoreMutation.isPending;

  /* ------------------------- API data mapping --------------------- */

  const gigData = data?.data?.gig;
  const applicantData = data?.data?.applicants ?? [];

  const applicants: Applicant[] = applicantData.map((applicant, index) => ({
    id: applicant.applicationId,
    name: applicant.name,
    avatarBg: avatarColors[index % avatarColors.length] ?? 'bg-violet-200',
    branch: cleanText(applicant.branch),
    year: formatYear(applicant.year),
    tags: applicant.skills ?? [],
    keywords: toList((applicant as { keywords?: unknown }).keywords),
    note: '',
    gigsDone: applicant.gigsCompleted ?? 0,
    status: normalizeStatus(applicant.status),
  }));

  /* ------------------------- Toast effect ------------------------- */

  useEffect(() => {
    if (!toast) return;

    const id = window.setTimeout(() => setToast(null), 2600);

    return () => window.clearTimeout(id);
  }, [toast]);

  /* ------------------------- Actions ------------------------------ */

  const reject = async (applicationId: string) => {
    try {
      await rejectMutation.mutateAsync({
        gigId,
        applicationId,
      });

      setToast('Applicant rejected');
    } catch {
      setToast('Failed to reject applicant');
    }
  };

  const restore = async (applicationId: string) => {
    try {
      await restoreMutation.mutateAsync({
        gigId,
        applicationId,
      });

      setToast('Applicant restored');
    } catch {
      setToast('Failed to restore applicant');
    }
  };

  const accept = async (applicationId: string) => {
    try {
      await acceptMutation.mutateAsync({
        gigId,
        applicationId,
      });

      setConfirmId(null);
      setToast('Applicant accepted. They have been notified.');
    } catch {
      setToast('Failed to accept applicant');
    }
  };

  /* ------------------------- Derived data ------------------------- */

  const countOf = (key: FilterKey) =>
    key === 'all'
      ? applicants.length
      : applicants.filter((a) => a.status === key).length;

  const visible = applicants.filter(
    (applicant) => filter === 'all' || applicant.status === filter
  );

  const hasAccepted = applicants.some(
    (applicant) => applicant.status === 'accepted'
  );

  const confirmApplicant =
    applicants.find((applicant) => applicant.id === confirmId) ?? null;

  const confirmOthers = applicants.filter(
    (applicant) => applicant.status === 'pending' && applicant.id !== confirmId
  ).length;

  /* ------------------------- Card animation ----------------------- */

  useEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return;

    gridRef.current
      .querySelectorAll<HTMLElement>('[data-card]')
      .forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 380,
            delay: Math.min(i, 8) * 50,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );
      });
  }, [filter, applicants.length, isLoading]);

  /* ------------------------- Early returns ------------------------ */

  if (isLoading) {
    return <PageLoader />;
  }

  if (isError || !gigData) {
    return (
      <div className='flex min-h-[60vh] items-center justify-center px-4'>
        <div className='w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-accent/60'>
          <span className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50'>
            <X size={24} className='text-red-500' />
          </span>

          <h2 className='mt-4 text-base font-bold text-foreground'>
            Unable to load applicants
          </h2>

          <p className='mt-1 text-sm text-foreground/50'>
            Something went wrong while fetching the applicants. Please try
            again.
          </p>

          <button
            type='button'
            onClick={() => refetch()}
            className={`mt-5 rounded-full bg-primary px-6 py-3 text-xs font-bold text-white shadow-md shadow-primary/25 transition hover:bg-primary-dark ${tap}`}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8'>
      <Toast message={toast} />

      <div className='mx-auto max-w-5xl'>
        {/* ============ Banner ============ */}

        <section className='relative overflow-hidden rounded-[28px] bg-gradient-to-br from-primary to-primary-dark px-5 py-6 text-white shadow-lg shadow-primary/20 sm:px-8'>
          <span
            aria-hidden
            className='absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10'
          />

          <span
            aria-hidden
            className='absolute -bottom-20 right-1/3 hidden h-48 w-48 rounded-full bg-white/10 md:block'
          />

          <div className='relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex min-w-0 items-center gap-4'>
              <span className='flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-md'>
                <Code2 size={26} className='text-primary' />
              </span>

              <div className='min-w-0'>
                <h1 className='text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl'>
                  {gigData.title}
                </h1>

                <div className='mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/90'>
                  <span className='flex items-center gap-1.5'>
                    <CalendarDays size={13} />
                    {formatDeadline(gigData.deliveryDate)}
                  </span>

                  <span className='flex items-center gap-1.5'>
                    <Coins size={13} />₹
                    {(gigData.amount ?? 0).toLocaleString('en-IN')}
                  </span>

                  <Link
                    href={`/Assignment/${gigData.id}`}
                    className={`rounded-full underline underline-offset-2 transition-opacity hover:opacity-80 ${tap}`}
                  >
                    View gig
                  </Link>
                </div>
              </div>
            </div>

            <div className='flex w-fit shrink-0 items-center gap-3 rounded-2xl bg-white/15 px-5 py-3 backdrop-blur-sm'>
              <Users size={20} className='text-white' />

              <div>
                <p className='text-2xl font-extrabold leading-none tabular-nums'>
                  {countOf('all')}
                </p>

                <p className='mt-1 text-[11px] font-semibold text-white/85'>
                  Applied
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============ Tabs ============ */}

        <div className='mt-5'>
          <div
            role='tablist'
            aria-label='Filter applicants'
            className='inline-flex flex-wrap items-center gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-accent/60'
          >
            {tabs.map(({ key, label }) => {
              const active = filter === key;
              const count = countOf(key);

              return (
                <button
                  key={key}
                  type='button'
                  role='tab'
                  aria-selected={active}
                  onClick={() => setFilter(key)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${tap} ${
                    active
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'text-foreground/60 hover:text-primary'
                  }`}
                >
                  {label}

                  <span
                    className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-accent/60 text-primary'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============ Cards ============ */}

        <div ref={gridRef} className='mt-5'>
          {applicants.length === 0 ? (
            <div className='rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-accent/60'>
              <span className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/50'>
                <Users size={24} className='text-primary' />
              </span>

              <h2 className='mt-4 text-base font-bold text-foreground'>
                No applicants yet
              </h2>

              <p className='mt-1 text-sm text-foreground/50'>
                When someone applies to this gig, they will show up here.
              </p>
            </div>
          ) : visible.length === 0 ? (
            <div className='rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-accent/60'>
              <h2 className='text-sm font-bold text-foreground'>
                No {filter} applicants
              </h2>

              <button
                type='button'
                onClick={() => setFilter('all')}
                className='mt-4 rounded-full bg-accent/60 px-5 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white'
              >
                Show all
              </button>
            </div>
          ) : (
            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {visible.map((applicant) => (
                <ApplicantCard
                  key={applicant.id}
                  applicant={applicant}
                  canAccept={!hasAccepted}
                  canRestore={!hasAccepted && !isMutating}
                  isMutating={isMutating}
                  onAccept={() => setConfirmId(applicant.id)}
                  onReject={() => void reject(applicant.id)}
                  onRestore={() => void restore(applicant.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ============ Accept confirmation ============ */}

      {confirmApplicant && (
        <ConfirmDialog
          applicant={confirmApplicant}
          othersCount={confirmOthers}
          isPending={acceptMutation.isPending}
          onConfirm={() => void accept(confirmApplicant.id)}
          onClose={() => setConfirmId(null)}
        />
      )}
    </div>
  );
}
