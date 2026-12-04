'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FolderOpen,
  Inbox,
  Laptop,
  LayoutGrid,
  List,
  Plus,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { GigCategory } from '@/types/dashboard.types';
import { categoryIcons } from '@/utils/categoryIcon.map';
import { usePostedAssignments } from '@/hooks/assignment/useAssignment';
import type {
  PostedFilter,
  PostedStatus,
  PostedGig as PostedGigData,
} from '@/types/postedGigs.types';
import PageLoader from '../PageLoader/PageLoader';

type PostedGig = Omit<PostedGigData, 'category'> & {
  category: GigCategory;
};

type View = 'grid' | 'list';

const getGigCategory = (category: string | null): GigCategory => {
  switch (category) {
    case GigCategory.DSA:
      return GigCategory.DSA;
    case GigCategory.WEB_DEV:
      return GigCategory.WEB_DEV;
    case GigCategory.CODING:
      return GigCategory.CODING;
    case GigCategory.DATABASE:
      return GigCategory.DATABASE;
    case GigCategory.DESIGN:
      return GigCategory.DESIGN;
    case GigCategory.WRITING:
      return GigCategory.WRITING;
    case GigCategory.OTHERS:
      return GigCategory.OTHERS;
    default:
      return GigCategory.OTHERS;
  }
};

const statusStyle: Record<
  PostedStatus,
  { label: string; badge: string; dot: string }
> = {
  OPEN: {
    label: 'Open',
    badge: 'bg-green-50 text-green-600',
    dot: 'bg-green-500',
  },
  ASSIGNED: {
    label: 'In progress',
    badge: 'bg-blue-50 text-blue-600',
    dot: 'bg-blue-500',
  },
  SUBMITTED: {
    label: 'Completed',
    badge: 'bg-purple-50 text-purple-600',
    dot: 'bg-purple-500',
  },
};

const AVATAR_COLORS = [
  'bg-cyan-200',
  'bg-amber-200',
  'bg-pink-200',
  'bg-green-200',
];

const formatINR = (value: number) => `₹${value.toLocaleString('en-IN')}`;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

const daysLeft = (iso: string) =>
  Math.ceil((new Date(iso).getTime() - Date.now()) / (24 * 60 * 60 * 1000));

const tap =
  'touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

function StatTile({
  icon: Icon,
  value,
  label,
  highlight = false,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`group cursor-default touch-manipulation rounded-2xl p-3.5 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.03] active:scale-95 motion-reduce:transition-none motion-reduce:hover:transform-none ${
        highlight
          ? 'bg-white text-foreground shadow-lg hover:shadow-xl hover:shadow-black/10'
          : 'bg-white/15 text-white ring-1 ring-white/20 hover:bg-white/25 hover:ring-white/40 hover:shadow-lg hover:shadow-black/10'
      }`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${
          highlight
            ? 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white'
            : 'bg-white/20 group-hover:bg-white group-hover:text-primary'
        }`}
      >
        <Icon size={15} />
      </span>

      <p className='mt-3 origin-left text-2xl font-extrabold leading-none transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:transform-none'>
        {value}
      </p>

      <p
        className={`mt-1 text-xs font-medium ${
          highlight ? 'text-foreground/60' : 'text-white/80'
        }`}
      >
        {label}
      </p>
    </div>
  );
}

function AvatarStack({ count }: { count: number }) {
  if (count === 0) {
    return (
      <span className='flex h-9 items-center gap-2 text-[13px] font-semibold text-foreground/50'>
        <Users size={15} />
        No applicants yet
      </span>
    );
  }

  const shown = Math.min(count, 3);
  const extra = count - shown;

  return (
    <span className='flex items-center gap-2.5 text-[13px] font-semibold text-foreground/60'>
      <span className='flex items-center'>
        {Array.from({ length: shown }).map((_, i) => (
          <span
            key={i}
            className={`-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-foreground ring-2 ring-white first:ml-0 ${
              AVATAR_COLORS[i % AVATAR_COLORS.length]
            }`}
          >
            {String.fromCharCode(65 + i)}
          </span>
        ))}

        {extra > 0 && (
          <span className='ml-1.5 flex h-9 min-w-9 items-center justify-center rounded-full bg-accent/60 px-1.5 text-xs font-bold text-primary'>
            +{extra}
          </span>
        )}
      </span>
      {count} applicant{count === 1 ? '' : 's'}
    </span>
  );
}

function DaysLeft({ iso }: { iso: string }) {
  const days = daysLeft(iso);

  const text =
    days < 0 ? 'Overdue' : days === 0 ? 'Due today' : `${days} days left`;

  const urgent = days <= 2;

  return (
    <span
      className={`flex items-center gap-1.5 text-[13px] font-semibold ${
        urgent ? 'text-red-500' : 'text-foreground/60'
      }`}
    >
      <Clock size={14} className={urgent ? 'text-red-500' : 'text-primary'} />
      {text}
    </span>
  );
}

function GigActions({ gig }: { gig: PostedGig }) {
  const canReview = gig.status !== 'SUBMITTED' && gig.applicants > 0;

  return (
    <div className='flex gap-3'>
      <Link
        href={`/explore/${gig.id}`}
        className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-accent bg-white text-[13px] font-bold text-foreground transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.97] ${tap}`}
      >
        <Eye size={16} className='text-primary' />
        View details
      </Link>

      {canReview ? (
        <Link
          href={`/MyAssignments/${gig.id}/Applications`}
          className={`flex h-12 flex-[1.25] items-center justify-center gap-2 rounded-full bg-primary text-[13px] font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark active:scale-[0.97] ${tap}`}
        >
          <Users size={16} fill='currentColor' />
          Review applicants
        </Link>
      ) : (
        <span
          aria-disabled='true'
          className='flex h-12 flex-[1.25] cursor-not-allowed items-center justify-center gap-2 rounded-full bg-primary/40 text-[13px] font-bold text-white'
        >
          <Users size={16} fill='currentColor' />
          Review applicants
        </span>
      )}
    </div>
  );
}

function GigStatusRow({ gig }: { gig: PostedGig }) {
  const style = statusStyle[gig.status];

  return (
    <div className='flex flex-wrap items-center gap-2.5 text-[11px]'>
      <span
        className={`flex items-center gap-2 rounded-full px-3 py-1.5 font-bold ${style.badge}`}
      >
        <span className={`h-2 w-2 rounded-full ${style.dot}`} />
        {style.label}
      </span>
    </div>
  );
}

function GigGridCard({ gig }: { gig: PostedGig }) {
  const Icon = categoryIcons[gig.category];

  return (
    <article className='group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-accent/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 sm:p-6'>
      {/* Peach wash that fades to white */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-accent/50 to-transparent'
      />

      {/* Reward circle */}
      <div
        aria-hidden
        className='pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent/70 transition-transform duration-500 group-hover:scale-110'
      />

      <div className='absolute right-6 top-5 text-right'>
        <p className='text-[11px] font-semibold text-foreground/50'>Reward</p>

        <p className='text-2xl font-extrabold leading-tight tracking-tight text-primary'>
          {formatINR(gig.reward)}
        </p>
      </div>

      <div className='relative flex flex-1 flex-col'>
        <span className='flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/50 ring-4 ring-white'>
          <Icon size={26} className='text-primary' />
        </span>

        <div className='mt-4'>
          <GigStatusRow gig={gig} />

          <h3 className='mt-3 line-clamp-2 min-h-[3rem] text-lg font-extrabold leading-6 text-foreground'>
            {gig.title}
          </h3>
        </div>

        <div className='mt-1 flex items-center justify-between gap-3 text-[13px] font-semibold text-foreground/60'>
          <span className='flex items-center gap-2'>
            <CalendarDays size={15} className='text-primary' />
            {formatDate(gig.deliveryDate)}
          </span>

          {gig.status !== 'SUBMITTED' && <DaysLeft iso={gig.deliveryDate} />}
        </div>

        {gig.status === 'ASSIGNED' && gig.progress !== undefined && (
          <div className='mt-4'>
            <div className='flex items-center justify-between text-[11px] font-semibold'>
              <span className='text-foreground/50'>Progress</span>

              <span className='text-primary'>{gig.progress}%</span>
            </div>

            <div
              role='progressbar'
              aria-label={`${gig.title} progress`}
              aria-valuenow={gig.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className='mt-1.5 h-2 overflow-hidden rounded-full bg-accent'
            >
              <div
                className='h-full rounded-full bg-primary transition-all duration-700'
                style={{ width: `${gig.progress}%` }}
              />
            </div>
          </div>
        )}

        {gig.status === 'SUBMITTED' && (
          <span className='mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-purple-600'>
            <CheckCircle2 size={16} />
            {gig.paid ? 'Completed & paid' : 'Completed'}
          </span>
        )}

        <div className='mt-auto pt-5'>
          <AvatarStack count={gig.applicants} />

          <div className='mt-4'>
            <GigActions gig={gig} />
          </div>
        </div>
      </div>
    </article>
  );
}

function GigListRow({ gig }: { gig: PostedGig }) {
  const Icon = categoryIcons[gig.category];

  return (
    <article className='flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-accent/60 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 sm:flex-row sm:items-center'>
      <div className='flex min-w-0 flex-1 items-center gap-3.5'>
        <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/50'>
          <Icon size={22} className='text-primary' />
        </span>

        <div className='min-w-0 flex-1'>
          <GigStatusRow gig={gig} />

          <h3 className='mt-1.5 truncate text-sm font-extrabold text-foreground'>
            {gig.title}
          </h3>

          <div className='mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground/60'>
            <span className='flex items-center gap-1.5'>
              <CalendarDays size={12} className='text-primary' />
              {formatDate(gig.deliveryDate)}
            </span>

            {gig.status !== 'SUBMITTED' && <DaysLeft iso={gig.deliveryDate} />}

            {gig.status === 'ASSIGNED' && gig.progress !== undefined && (
              <span className='font-semibold text-primary'>
                {gig.progress}% done
              </span>
            )}

            {gig.status === 'SUBMITTED' && (
              <span className='flex items-center gap-1 font-semibold text-purple-600'>
                <CheckCircle2 size={12} />
                {gig.paid ? 'Completed & paid' : 'Completed'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className='flex items-center justify-between gap-4 sm:justify-end'>
        <AvatarStack count={gig.applicants} />

        <p className='text-lg font-extrabold text-primary'>
          {formatINR(gig.reward)}
        </p>
      </div>

      <div className='sm:w-[300px] sm:shrink-0'>
        <GigActions gig={gig} />
      </div>
    </article>
  );
}

export default function PostedGigsPage() {
  const [filter, setFilter] = useState<PostedFilter>('ALL');
  const [view, setView] = useState<View>('grid');

  const { data, isLoading, isError, refetch } = usePostedAssignments(filter);
console.log(data);
  const stats = data?.stats;

  // Backend already filters the gigs according to the selected status.
  const gigs: PostedGig[] = (data?.gigs ?? []).map((gig) => ({
    ...gig,
    category: getGigCategory(gig.category),
  }));

  // Dashboard statistics remain global, independent of the selected filter.
  const counts: Record<PostedFilter, number> = {
    ALL: stats?.posted ?? 0,
    OPEN: stats?.open ?? 0,
    ASSIGNED: stats?.assigned ?? 0,
    SUBMITTED: stats?.submitted ?? 0,
  };

  const totalApplicants = stats?.applicants ?? 0;

  const tabs: { key: PostedFilter; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'OPEN', label: 'Open' },
    { key: 'ASSIGNED', label: 'In progress' },
    { key: 'SUBMITTED', label: 'Completed' },
  ];

  return (
    <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-5xl space-y-5'>
        {/* ============ Banner ============ */}
        <section className='relative overflow-hidden rounded-[28px] bg-gradient-to-br from-primary to-primary-dark px-6 py-7 text-white shadow-lg shadow-primary/20 sm:px-8'>
          <div
            aria-hidden
            className='absolute -right-16 -top-24 h-[300px] w-[300px] rounded-full bg-white/10'
          />

          <div
            aria-hidden
            className='absolute -bottom-20 left-[35%] hidden h-52 w-52 rounded-full bg-white/10 md:block'
          />

          <div className='relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <p className='flex items-center gap-2 text-xs font-semibold text-white/90'>
                <ClipboardList size={14} />
                My assignments
              </p>

              <h1 className='mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl'>
                Gigs you&apos;ve posted
              </h1>

              <Link
                href='/PostGig'
                className={`mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-primary shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95 ${tap}`}
              >
                <Plus size={16} />
                Post a gig
              </Link>
            </div>

            <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[460px]'>
              <StatTile icon={Briefcase} value={counts.ALL} label='Posted' />

              <StatTile icon={FolderOpen} value={counts.OPEN} label='Open' />

              <StatTile
                icon={Laptop}
                value={counts.ASSIGNED}
                label='In progress'
              />

              <StatTile
                icon={Users}
                value={totalApplicants}
                label='Applicants'
                highlight
              />
            </div>
          </div>
        </section>

        {/* ============ Filters + view toggle ============ */}
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div
            role='tablist'
            aria-label='Filter gigs'
            className='-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-1'
          >
            {tabs.map(({ key, label }) => {
              const active = filter === key;

              return (
                <button
                  key={key}
                  role='tab'
                  type='button'
                  aria-selected={active}
                  onClick={() => setFilter(key)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95 ${tap} ${
                    active
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'bg-white text-foreground shadow-sm ring-1 ring-accent/60 hover:ring-primary/40'
                  }`}
                >
                  {label}

                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      active ? 'bg-white/25' : 'bg-accent/60 text-primary'
                    }`}
                  >
                    {counts[key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className='flex items-center gap-3'>
            <span className='text-xs font-medium text-foreground/50'>
              {gigs.length} gig{gigs.length === 1 ? '' : 's'}
            </span>

            <div className='flex rounded-full bg-white p-1 shadow-sm ring-1 ring-accent/60'>
              {(
                [
                  { key: 'grid', icon: LayoutGrid, label: 'Grid view' },
                  { key: 'list', icon: List, label: 'List view' },
                ] as const
              ).map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type='button'
                  aria-label={label}
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${tap} ${
                    view === key
                      ? 'bg-primary text-white'
                      : 'text-foreground/50 hover:text-primary'
                  }`}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ============ Loading ============ */}
        {isLoading ? (
          /* ============ Loading (skeleton) ============ */
          <PageLoader />
        ) : isError ? (
          /* ============ Error ============ */
          <div className='flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-accent/60'>
            <span className='flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50'>
              <Inbox size={24} className='text-red-500' />
            </span>

            <p className='mt-4 text-sm font-bold text-foreground'>
              Unable to load your posted gigs
            </p>

            <p className='mt-1 text-xs text-foreground/60'>
              Something went wrong while fetching your assignments.
            </p>

            <button
              type='button'
              onClick={() => refetch()}
              className={`mt-5 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-primary-dark ${tap}`}
            >
              Try again
            </button>
          </div>
        ) : gigs.length === 0 ? (
          /* ============ Empty state ============ */
          <div className='flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-accent/60'>
            <span className='flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/50'>
              <Inbox size={24} className='text-primary' />
            </span>

            <p className='mt-4 text-sm font-bold text-foreground'>
              {filter === 'ALL'
                ? "You haven't posted any gigs yet"
                : 'No gigs in this tab'}
            </p>

            <p className='mt-1 text-xs text-foreground/60'>
              Post a gig and students nearby can start applying.
            </p>

            <Link
              href='/PostGig'
              className={`mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-primary/25 hover:bg-primary-dark active:scale-95 ${tap}`}
            >
              Post a gig
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : view === 'grid' ? (
          /* ============ Grid view ============ */
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            {gigs.map((gig) => (
              <GigGridCard key={gig.id} gig={gig} />
            ))}
          </div>
        ) : (
          /* ============ List view ============ */
          <div className='space-y-3'>
            {gigs.map((gig) => (
              <GigListRow key={gig.id} gig={gig} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeletons                                                          */
/* ------------------------------------------------------------------ */

const bone =
  'animate-pulse rounded-full bg-accent/60 motion-reduce:animate-none';

function GigGridCardSkeleton() {
  return (
    <div
      aria-hidden
      className='relative flex h-full flex-col overflow-hidden rounded-[28px] border border-accent/70 bg-white p-5 shadow-sm sm:p-6'
    >
      {/* Reward */}
      <div className='absolute right-6 top-5 flex flex-col items-end gap-2'>
        <div className={`${bone} h-3 w-12`} />
        <div className={`${bone} h-6 w-20`} />
      </div>

      {/* Icon */}
      <div className='h-14 w-14 animate-pulse rounded-2xl bg-accent/60 motion-reduce:animate-none' />

      {/* Status + title */}
      <div className='mt-4 space-y-3'>
        <div className={`${bone} h-6 w-24`} />
        <div className='min-h-[3rem] space-y-2'>
          <div className={`${bone} h-4 w-4/5`} />
          <div className={`${bone} h-4 w-3/5`} />
        </div>
      </div>

      {/* Date row */}
      <div className='mt-1 flex items-center justify-between gap-3'>
        <div className={`${bone} h-4 w-20`} />
        <div className={`${bone} h-4 w-24`} />
      </div>

      {/* Avatars + actions */}
      <div className='mt-auto pt-5'>
        <div className='flex items-center gap-2.5'>
          <div className='flex items-center'>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className='-ml-2 h-9 w-9 animate-pulse rounded-full bg-accent/70 ring-2 ring-white first:ml-0 motion-reduce:animate-none'
              />
            ))}
          </div>
          <div className={`${bone} h-4 w-20`} />
        </div>

        <div className='mt-4 flex gap-3'>
          <div className={`${bone} h-12 flex-1`} />
          <div className={`${bone} h-12 flex-[1.25]`} />
        </div>
      </div>
    </div>
  );
}

function GigListRowSkeleton() {
  return (
    <div
      aria-hidden
      className='flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-accent/60 sm:flex-row sm:items-center'
    >
      <div className='flex min-w-0 flex-1 items-center gap-3.5'>
        <div className='h-12 w-12 shrink-0 animate-pulse rounded-xl bg-accent/60 motion-reduce:animate-none' />

        <div className='min-w-0 flex-1 space-y-2'>
          <div className={`${bone} h-6 w-24`} />
          <div className={`${bone} h-4 w-3/5`} />
          <div className='flex gap-4'>
            <div className={`${bone} h-3 w-16`} />
            <div className={`${bone} h-3 w-20`} />
          </div>
        </div>
      </div>

      <div className='flex items-center justify-between gap-4 sm:justify-end'>
        <div className={`${bone} h-9 w-32`} />
        <div className={`${bone} h-6 w-16`} />
      </div>

      <div className='flex gap-3 sm:w-[300px] sm:shrink-0'>
        <div className={`${bone} h-12 flex-1`} />
        <div className={`${bone} h-12 flex-[1.25]`} />
      </div>
    </div>
  );
}
