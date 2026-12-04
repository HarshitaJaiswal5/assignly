'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  LayoutGrid,
  Code,
  AppWindow,
  Coffee,
  Terminal,
  Database,
  Palette,
  PenTool,
  Coins,
  Navigation,
  Clock,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import tileCode from '@/public/tileCode.png';
import tileDatabase from '@/public/tileDatabase.png';
import tilePalette from '@/public/tilePalette.png';
import {
  GigFilters,
  getActiveFilterCount,
} from '@/components/GigFilters/GigFilters';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import GigDetailsModal from '@/components/GigDetailsModal/GigDetailsModal';
import type { GigFilters as GigFiltersType } from '@/types/gigFilters.types';
import { useGigs } from '@/hooks/assignment/useAssignment';
import { useApplyAssignment } from '@/hooks/assignment/useApplyAssignment';
import GigCard, {
  GigCardSkeleton,
} from '@/components/GigCard/GigCard';

const DEFAULT_FILTERS: GigFiltersType = {
  search: '',
  subject: '',
  radius: null,
  college: '',
  address: '',
  coordinates: null,
  startDate: null,
  endDate: null,
};

/* ---------- Category chips ---------- */

const categories: {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
}[] = [
  { label: 'All', value: '', icon: LayoutGrid, color: '' },
  { label: 'DSA', value: 'DSA', icon: Code, color: 'text-primary' },
  { label: 'Web', value: 'Web', icon: AppWindow, color: 'text-blue-500' },
  { label: 'Java', value: 'Java', icon: Coffee, color: 'text-amber-600' },
  { label: 'Python', value: 'Python', icon: Terminal, color: 'text-green-600' },
  {
    label: 'Database',
    value: 'Database',
    icon: Database,
    color: 'text-purple-500',
  },
  { label: 'Design', value: 'Design', icon: Palette, color: 'text-pink-500' },
  { label: 'Writing', value: 'Writing', icon: PenTool, color: 'text-primary' },
];

/* ---------- Sort chips ---------- */

type SortKey = 'nearest' | 'reward' | 'deadline';

const sorts: {
  key: SortKey;
  label: string;
  icon: LucideIcon;
}[] = [
  { key: 'nearest', label: 'Nearest', icon: Navigation },
  { key: 'reward', label: 'Reward', icon: Coins },
  { key: 'deadline', label: 'Deadline', icon: Clock },
];

export default function DashboardPage() {
  const [filters, setFilters] = useState<GigFiltersType>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<SortKey | null>(null);

  /* ---------- Fetch gigs ---------- */

  const {
    data: fetchedGigs = [],
    isLoading: gigsLoading,
    isError: gigsError,
    refetch: refetchGigs,
  } = useGigs(filters);

  /* ---------- Gig details modal ---------- */

  type Gig = (typeof fetchedGigs)[number];

  const [selectedGig, setSelectedGig] = useState<Gig | null>(null);

  const closeGigModal = useCallback(() => {
    setSelectedGig(null);
  }, []);

  /*
   * Sends the application. mutateAsync throws on failure, and the modal
   * shows that error's message under the button.
   */
  const { mutateAsync: applyToGig } = useApplyAssignment.apply();

  const handleApply = async (gigId: string) => {
    await applyToGig({
      gigId,
      negotiatedPrice: selectedGig?.amount ?? 0,
    });
  };

  /* ---------- Search animation state ---------- */

  const [searchFocused, setSearchFocused] = useState(false);
  const [searchOffset, setSearchOffset] = useState(0);

  const searchRef = useRef<HTMLFormElement>(null);
  const filtersBtnRef = useRef<HTMLButtonElement>(null);

  const SEARCH_TOP = 200;

  const handleSearchBlur = useCallback(() => {
    setSearchFocused(false);
    setSearchOffset(0);
  }, []);

  const blurActive = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    handleSearchBlur();
  }, [handleSearchBlur]);

  const handleSearchFocus = () => {
    const rect = searchRef.current?.getBoundingClientRect();

    if (rect) {
      setSearchOffset(Math.min(0, SEARCH_TOP - rect.top));
    }

    setSearchFocused(true);
  };

  /* ---------- Search overlay and keyboard handling ---------- */

  useEffect(() => {
    if (!searchFocused) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        blurActive();
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchFocused, blurActive]);

  /* ---------- Filter modal handling ---------- */

  const closeFilters = useCallback(() => {
    setShowFilters(false);
  }, []);

  const activeCount = getActiveFilterCount(filters);

  /* ---------- Sort fetched gigs ---------- */

  const gigs = useMemo(() => {
    const list = [...fetchedGigs];

    if (sort === 'nearest') {
      list.sort((a, b) => {
        const distanceA =
          'distance' in a && typeof a.distance === 'number'
            ? a.distance
            : Infinity;

        const distanceB =
          'distance' in b && typeof b.distance === 'number'
            ? b.distance
            : Infinity;

        return distanceA - distanceB;
      });
    }

    if (sort === 'reward') {
      list.sort((a, b) => b.amount - a.amount);
    }

    if (sort === 'deadline') {
      list.sort(
        (a, b) =>
          new Date(a.deliveryDate).getTime() -
          new Date(b.deliveryDate).getTime()
      );
    }

    return list;
  }, [fetchedGigs, sort]);

  return (
    <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8 bg-background/95'>
      <div className='mx-auto max-w-5xl'>
        {/* ============ Search backdrop ============ */}

        {searchFocused && (
          <div
            aria-hidden='true'
            onMouseDown={blurActive}
            className='fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px]'
          />
        )}

        {/* ============ Banner + search ============ */}

        <section className='relative overflow-hidden rounded-[32px] bg-accent/40 px-6 py-8 sm:px-10 sm:py-10'>
          {/* Big peach circle, cropped by the right edge */}

          <div
            aria-hidden
            className='absolute -right-24 top-1/2 hidden h-[360px] w-[360px] -translate-y-1/2 rounded-full bg-accent/70 md:block'
          />

          {/* Left: heading + search */}

          <div className='relative max-w-[560px]'>
            <h1 className='text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl'>
              Find your next gig
            </h1>

            <form
              ref={searchRef}
              role='search'
              onSubmit={(e) => {
                e.preventDefault();
                blurActive();
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  handleSearchBlur();
                }
              }}
              style={{
                transform: `translateY(${searchOffset}px)`,
              }}
              className={`relative z-50 mt-5 flex h-[54px] items-center gap-3 rounded-full bg-white py-1.5 pl-5 pr-1.5 shadow-[0_8px_24px_-8px_rgba(244,81,36,0.25)] transition-all duration-300 ease-out focus-within:ring-2 focus-within:ring-primary/40 ${
                searchFocused ? 'shadow-xl' : ''
              }`}
            >
              <Search size={17} className='shrink-0 text-foreground/50' />

              <input
                type='text'
                value={filters.search}
                onFocus={handleSearchFocus}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    search: e.target.value,
                  })
                }
                placeholder='Search skills or gigs'
                aria-label='Search gigs'
                className='w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-foreground/40'
              />

              <button
                type='submit'
                className='h-full shrink-0 rounded-full bg-primary px-7 text-sm font-bold text-white transition-colors hover:bg-primary-dark'
              >
                Search
              </button>
            </form>
          </div>

          {/* Right: floating tiles (desktop only) */}

          <div
            aria-hidden
            className='pointer-events-none absolute right-[5%] top-1/2 hidden h-[150px] w-[220px] -translate-y-1/2 md:block'
          >
            {/* Dot grid */}

            <div className='absolute -left-3 top-[88px] h-[64px] w-[120px] bg-[radial-gradient(circle,rgba(244,81,36,0.25)_1.6px,transparent_2px)] bg-[size:16px_16px]' />

            {/* Code tile */}

            <div className='animate-float absolute -left-[7px] -top-[7px] h-[72px] w-[72px]'>
              <Image src={tileCode} alt='' fill className='object-contain' />
            </div>

            {/* Database tile */}

            <div className='animate-float absolute left-[63px] top-[15px] h-[72px] w-[72px] [animation-delay:-1.3s]'>
              <Image
                src={tileDatabase}
                alt=''
                fill
                className='object-contain'
              />
            </div>

            {/* Palette tile */}

            <div className='animate-float absolute left-[133px] -top-[7px] h-[72px] w-[72px] [animation-delay:-2.4s]'>
              <Image src={tilePalette} alt='' fill className='object-contain' />
            </div>
          </div>
        </section>

        {/* ============ Category chips ============ */}

        <div className='mt-6 flex gap-2.5 overflow-x-auto py-3'>
          {categories.map(({ label, value, icon: Icon, color }) => {
            const active = filters.subject === value;

            return (
              <button
                key={label}
                type='button'
                onClick={() =>
                  setFilters({
                    ...filters,
                    subject: value,
                  })
                }
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5 ${
                  active
                    ? 'bg-primary text-white shadow-md shadow-primary/30'
                    : 'bg-white text-foreground shadow-sm ring-1 ring-accent/60 hover:ring-primary/40'
                }`}
              >
                <Icon size={14} className={active ? 'text-white' : color} />
                {label}
              </button>
            );
          })}
        </div>

        {/* ============ Count + sort + filter toggle ============ */}

        <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
          <p className='text-sm font-semibold text-foreground'>
            {gigsLoading
              ? 'Loading gigs...'
              : `${gigs.length} gig${gigs.length === 1 ? '' : 's'}`}
          </p>

          <div className='flex flex-wrap items-center gap-2'>
            {sorts.map(({ key, label, icon: Icon }) => {
              const active = sort === key;

              return (
                <button
                  key={key}
                  type='button'
                  onClick={() => setSort(active ? null : key)}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-white text-foreground shadow-sm ring-1 ring-accent/60 hover:ring-primary/40'
                  }`}
                >
                  <Icon
                    size={13}
                    className={active ? 'text-white' : 'text-primary'}
                  />
                  {label}
                </button>
              );
            })}

            {/* Filters button */}

            <button
              ref={filtersBtnRef}
              type='button'
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                blurActive();
                setShowFilters(true);
              }}
              aria-haspopup='dialog'
              aria-expanded={showFilters}
              className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                showFilters
                  ? 'bg-foreground text-white'
                  : 'bg-white text-foreground shadow-sm ring-1 ring-accent/60 hover:ring-primary/40'
              }`}
            >
              <SlidersHorizontal size={13} />
              Filters
              {activeCount > 0 && (
                <span className='flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white'>
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ============ Animated filter modal ============ */}

        <GigFilters
          filters={filters}
          onChange={setFilters}
          isOpen={showFilters}
          onClose={closeFilters}
          anchorRef={filtersBtnRef}
        />

        {/* ============ Gig cards ============ */}

        {gigsLoading ? (
          <div className='mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {Array.from({ length: 6 }).map((_, index) => (
              <GigCardSkeleton key={index} />
            ))}
          </div>
        ) : gigsError ? (
          <div className='mt-6 flex flex-col items-center gap-3 rounded-2xl bg-white p-8 text-center shadow-sm'>
            <p className='text-sm font-medium text-foreground'>
              Unable to load gigs. Please try again.
            </p>

            <button
              type='button'
              onClick={() => refetchGigs()}
              className='rounded-full bg-primary px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-dark'
            >
              Retry
            </button>
          </div>
        ) : gigs.length > 0 ? (
          <div className='mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {gigs.map((gig, index) => (
              /*
               * Opens the details modal instead of navigating.
               * preventDefault in the capture phase stops a <Link> inside
               * GigCard from changing the page.
               */
              <div
                key={gig.id}
                onClickCapture={(event) => {
                  event.preventDefault();
                  setSelectedGig(gig);
                }}
                className='h-full cursor-pointer'
              >
                <GigCard gig={gig} index={index} />
              </div>
            ))}
          </div>
        ) : (
          <div className='mt-6'>
            <EmptyState />
          </div>
        )}
      </div>

      {/* ============ Gig details modal ============ */}

      {selectedGig && (
        <GigDetailsModal
          gigId={selectedGig.id}
          initial={selectedGig}
          onApply={handleApply}
          onClose={closeGigModal}
        />
      )}
    </div>
  );
}