'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import {
  AppWindow,
  Briefcase,
  CheckCircle2,
  Code,
  Code2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ListOrdered,
  Loader2,
  Lock,
  MapPin,
  Navigation,
  Palette,
  Paperclip,
  Send,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

import { useGigDetails } from '@/hooks/assignment/useAssignment';

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

const categoryIcons: Record<string, LucideIcon> = {
  DSA: Code2,
  WEB_DEV: AppWindow,
  CODING: Code,
  DATABASE: Database,
  DESIGN: Palette,
  WRITING: FileText,
  OTHERS: Briefcase,
};

const textOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

/* Splits instructions into numbered steps (one per line or sentence) */
const toSteps = (text: string): string[] => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);

  if (lines.length === 1 && lines[0]) {
    const sentences = lines[0].split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length > 1) return sentences;
  }

  return lines;
};

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const tap =
  'touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

/* -------------------------------------------------------
   Small pieces
------------------------------------------------------- */

function SectionTitle({
  icon: Icon,
  label,
  tile,
  iconClass,
}: {
  icon: LucideIcon;
  label: string;
  tile: string;
  iconClass: string;
}) {
  return (
    <h3 className='flex items-center gap-2 text-xs font-bold text-foreground'>
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-lg ${tile}`}
      >
        <Icon size={13} className={iconClass} />
      </span>
      {label}
    </h3>
  );
}

function PdfViewer({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div
      className='fixed inset-0 z-[130] flex items-end justify-center bg-foreground/50 backdrop-blur-sm sm:items-center sm:p-4'
      onMouseDown={onClose}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-label={`Preview ${title}`}
        onMouseDown={(event) => event.stopPropagation()}
        className='flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl'
      >
        <div className='flex items-center justify-between gap-3 border-b border-accent/60 px-4 py-3'>
          <div className='flex min-w-0 items-center gap-3'>
            <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500'>
              <FileText size={17} />
            </span>
            <p className='truncate text-sm font-bold text-foreground'>
              {title}
            </p>
          </div>

          <div className='flex shrink-0 items-center gap-2'>
            <a
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              className={`hidden items-center gap-1.5 rounded-full bg-accent/50 px-3.5 py-2 text-xs font-bold text-primary hover:bg-accent sm:inline-flex ${tap}`}
            >
              <ExternalLink size={13} />
              Open in new tab
            </a>

            <button
              type='button'
              onClick={onClose}
              aria-label='Close preview'
              className={`flex h-10 w-10 items-center justify-center rounded-full text-foreground/50 hover:bg-background hover:text-primary ${tap}`}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className='flex-1 bg-background'>
          <iframe src={url} title={title} className='h-full w-full' />
        </div>
      </div>
    </div>
  );
}

function AttachmentCard({
  title,
  url,
  onView,
}: {
  title: string;
  url: string;
  onView: () => void;
}) {
  return (
    <div className='rounded-2xl bg-white p-3 ring-1 ring-accent/60'>
      <div className='flex items-center gap-3'>
        <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500'>
          <FileText size={18} />
        </span>
        <div className='min-w-0'>
          <p className='truncate text-sm font-bold text-foreground'>{title}</p>
          <p className='text-[11px] font-medium text-foreground/50'>PDF</p>
        </div>
      </div>

      <div className='mt-3 grid grid-cols-2 gap-2'>
        <button
          type='button'
          onClick={onView}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-xl bg-accent/40 text-xs font-bold text-foreground transition-colors hover:bg-accent/70 ${tap}`}
        >
          <Eye size={13} />
          View
        </button>

        <a
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          download
          className={`flex h-9 items-center justify-center gap-1.5 rounded-xl bg-foreground text-xs font-bold text-white transition-opacity hover:opacity-90 ${tap}`}
        >
          <Download size={13} />
          Download
        </a>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Gig details modal

   Usage: mount it only while a gig is selected.
   {selected && (
     <GigDetailsModal
       gigId={selected.id}
       initial={selected}
       onApply={applyToGig}
       onClose={...}
     />
   )}
------------------------------------------------------- */

export default function GigDetailsModal({
  gigId,
  initial,
  onApply,
  onClose,
}: {
  gigId: string;
  /** The gig from the list: shows the header instantly while details load */
  initial?: object;
  /** Sends the application. Throw an Error to show its message in the modal. */
  onApply: (gigId: string) => Promise<void>;
  onClose: () => void;
}) {
  const { data: details, isLoading } = useGigDetails(gigId);

  const g = {
    ...(initial ?? {}),
    ...((details as object | undefined) ?? {}),
  } as Record<string, unknown>;

  const title = textOrNull(g.title) ?? 'Untitled gig';
  const category = String(g.category ?? '').toUpperCase();
  const CategoryIcon = categoryIcons[category] ?? Briefcase;
  const address = textOrNull(g.deliveryAddress) ?? textOrNull(g.location);
  const steps = textOrNull(g.instructions)
    ? toSteps(String(g.instructions))
    : [];

  const attachments = [
    { title: 'Description', url: textOrNull(g.descriptionPDF) },
    { title: 'Reference', url: textOrNull(g.referencePDF) },
  ].filter((file): file is { title: string; url: string } => Boolean(file.url));

  const [viewing, setViewing] = useState<{ url: string; title: string } | null>(
    null
  );

  /* ---------- Apply ---------- */

  const [applying, setApplying] = useState(false);
  const [justApplied, setJustApplied] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const isOwner = Boolean(g.isOwner ?? g.isMine);
  const isApplied =
    justApplied || Boolean(g.hasApplied ?? g.isApplied ?? g.applied);
  const status = String(g.status ?? 'OPEN').toUpperCase();

  const dueMs = new Date(String(g.deliveryDate ?? g.deadline ?? '')).getTime();
  const pastDeadline =
    !Number.isNaN(dueMs) && Math.ceil((dueMs - Date.now()) / 86_400_000) < 0;

  const closedLabel =
    status === 'CANCELLED'
      ? 'This gig was cancelled'
      : status !== 'OPEN'
        ? 'No longer accepting applications'
        : pastDeadline
          ? 'The deadline has passed'
          : null;

  const handleApply = async () => {
    if (applying) return;

    setApplying(true);
    setApplyError(null);

    try {
      await onApply(gigId);
      setJustApplied(true);
    } catch (err) {
      setApplyError(
        err instanceof Error
          ? err.message
          : 'Could not send your application. Please try again.'
      );
    } finally {
      setApplying(false);
    }
  };

  const ctaBase =
    'flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold';

  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  /* Fade + slide in */
  useEffect(() => {
    if (reducedMotion()) return;

    backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      fill: 'backwards',
    });

    panelRef.current?.animate(
      [
        { opacity: 0, transform: 'translateY(24px) scale(0.97)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
    );
  }, []);

  /* Fade + slide out, then tell the parent */
  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    if (reducedMotion() || !panelRef.current) {
      onClose();
      return;
    }

    backdropRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 180,
      fill: 'forwards',
    });

    panelRef.current
      .animate(
        [
          { opacity: 1, transform: 'translateY(0) scale(1)' },
          { opacity: 0, transform: 'translateY(16px) scale(0.98)' },
        ],
        { duration: 180, easing: 'ease-in', fill: 'forwards' }
      )
      .finished.then(onClose)
      .catch(onClose);
  }, [onClose]);

  /* Escape closes, page behind stops scrolling */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [close]);

  const directionsUrl = address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
    : null;

  return (
    <>
      <div
        ref={backdropRef}
        className='fixed inset-0 z-[110] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4'
        onMouseDown={close}
      >
        <div
          ref={panelRef}
          role='dialog'
          aria-modal='true'
          aria-label={`Gig details: ${title}`}
          onMouseDown={(event) => event.stopPropagation()}
          className='flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]'
        >
          {/* ---------- Header ---------- */}
          <div className='relative shrink-0 overflow-hidden bg-gradient-to-br from-accent/70 via-accent/40 to-white px-5 py-5'>
            <span
              aria-hidden
              className='absolute -right-12 -top-16 h-44 w-44 rounded-full bg-accent/70'
            />
            <span
              aria-hidden
              className='absolute right-16 top-3 h-12 w-16 text-primary/25'
              style={{
                backgroundImage:
                  'radial-gradient(currentColor 1.4px, transparent 1.4px)',
                backgroundSize: '12px 12px',
              }}
            />

            <div className='relative flex items-center gap-3'>
              <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-primary shadow-sm'>
                <CategoryIcon size={20} />
              </span>

              <div className='min-w-0 flex-1'>
                <p className='text-[10px] font-bold uppercase tracking-wider text-primary'>
                  Gig details
                </p>
                <h2 className='mt-0.5 line-clamp-2 text-base font-extrabold leading-snug text-foreground'>
                  {title}
                </h2>
              </div>

              <button
                type='button'
                onClick={close}
                aria-label='Close'
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-foreground/60 shadow-sm transition-colors hover:text-primary ${tap}`}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* ---------- Scrollable body ---------- */}
          <div className='min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4'>
            {/* Delivery address */}
            <section>
              <SectionTitle
                icon={MapPin}
                label='Delivery address'
                tile='bg-sky-50'
                iconClass='text-sky-500'
              />

              <div className='mt-3 overflow-hidden rounded-2xl ring-1 ring-accent/60'>
                {/* Map placeholder */}
                <div
                  className='relative h-32 bg-[#fbf6f1]'
                  style={{
                    backgroundImage:
                      'linear-gradient(rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.045) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  <span className='absolute left-[6%] top-[14%] h-[26%] w-[26%] rounded-lg bg-green-100' />
                  <span className='absolute right-[6%] top-[16%] h-[24%] w-[26%] rounded-lg bg-sky-100' />
                  <span className='absolute bottom-[14%] left-[8%] h-[26%] w-[28%] rounded-lg bg-[#ece0d4]' />
                  <span className='absolute bottom-[14%] right-[14%] h-[22%] w-[20%] rounded-lg bg-green-100' />
                  <span className='absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-white' />
                  <span className='absolute inset-y-0 left-[44%] w-3 bg-white' />

                  <span className='absolute left-[56%] top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary/15'>
                    <span className='flex h-10 w-10 items-center justify-center rounded-full bg-primary/25'>
                      <span className='flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/40'>
                        <MapPin size={14} />
                      </span>
                    </span>
                  </span>
                </div>

                <div className='flex items-center justify-between gap-3 bg-white px-4 py-3'>
                  <p className='min-w-0 truncate text-sm font-extrabold text-foreground'>
                    {address ?? 'Not specified'}
                  </p>

                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className={`flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-primary ring-1 ring-primary/30 transition-colors hover:bg-accent/40 ${tap}`}
                    >
                      <Navigation size={12} />
                      Directions
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* Loading placeholder while details arrive */}
            {isLoading && steps.length === 0 && attachments.length === 0 && (
              <div aria-busy='true' className='space-y-2.5'>
                <div className='h-4 w-28 animate-pulse rounded bg-accent/50' />
                <div className='h-11 animate-pulse rounded-xl bg-accent/30' />
                <div className='h-11 animate-pulse rounded-xl bg-accent/30' />
              </div>
            )}

            {/* Instructions */}
            {steps.length > 0 && (
              <section>
                <SectionTitle
                  icon={ListOrdered}
                  label='Instructions'
                  tile='bg-purple-50'
                  iconClass='text-purple-500'
                />

                <ol className='mt-3 space-y-2'>
                  {steps.map((step, index) => (
                    <li
                      key={`${index}-${step}`}
                      className='flex items-center gap-3 rounded-xl bg-accent/30 px-3.5 py-3'
                    >
                      <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-primary'>
                        {index + 1}
                      </span>
                      <span className='text-xs font-medium leading-5 text-foreground/75'>
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Attachments */}
            {attachments.length > 0 && (
              <section>
                <SectionTitle
                  icon={Paperclip}
                  label='Attachments'
                  tile='bg-green-50'
                  iconClass='text-green-600'
                />

                <div
                  className={`mt-3 grid gap-3 ${
                    attachments.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {attachments.map((file) => (
                    <AttachmentCard
                      key={file.title}
                      title={file.title}
                      url={file.url}
                      onView={() =>
                        setViewing({ url: file.url, title: file.title })
                      }
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ---------- Footer ---------- */}
          <div className='shrink-0 bg-gradient-to-t from-white via-white to-white/80 px-5 pb-5 pt-3'>
            {applyError && (
              <p
                role='alert'
                className='mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600'
              >
                {applyError}
              </p>
            )}

            {isOwner ? (
              <Link
                href='/MyAssignments'
                className={`${ctaBase} bg-accent/60 text-primary transition-colors hover:bg-primary hover:text-white ${tap}`}
              >
                <Users size={15} />
                Manage applicants
              </Link>
            ) : isApplied ? (
              <Link
                href='/Applications'
                className={`${ctaBase} bg-green-50 text-green-600 ring-1 ring-green-200 transition-colors hover:bg-green-100 ${tap}`}
              >
                <CheckCircle2 size={16} />
                Application sent
              </Link>
            ) : closedLabel ? (
              <div
                className={`${ctaBase} bg-stone-100 px-4 text-xs text-stone-500`}
              >
                <Lock size={14} />
                {closedLabel}
              </div>
            ) : (
              <button
                type='button'
                onClick={() => void handleApply()}
                disabled={applying}
                className={`group ${ctaBase} bg-primary text-white shadow-lg shadow-primary/30 transition-all hover:bg-primary-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 ${tap}`}
              >
                {applying ? (
                  <>
                    <Loader2 size={15} className='animate-spin' />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send
                      size={15}
                      className='transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
                    />
                    Apply now
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {viewing && (
        <PdfViewer
          url={viewing.url}
          title={viewing.title}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}