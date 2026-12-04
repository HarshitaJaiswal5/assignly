'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import { useGigDetails } from '@/hooks/assignment/useAssignment';

import {
  AppWindow,
  ArrowLeft,
  Bookmark,
  Briefcase,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code,
  Code2,
  Coffee,
  Coins,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ListOrdered,
  Loader2,
  Lock,
  MapPin,
  Palette,
  Paperclip,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Tag,
  Truck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

/* -------------------------------------------------------
   Types
   (named AssignmentView so they never clash with the
   AssignmentDetails type returned by your hook)
------------------------------------------------------- */

type AssignmentStatus = 'OPEN' | 'ASSIGNED' | 'SUBMITTED' | 'CANCELLED';

type AssignmentCategory =
  | 'DSA'
  | 'WEB_DEV'
  | 'CODING'
  | 'DATABASE'
  | 'DESIGN'
  | 'WRITING'
  | 'OTHERS';

interface AssignmentView {
  id: string;
  title: string;
  description: string;
  category: AssignmentCategory;
  descriptionPDF: string | null;
  referencePDF: string | null;
  instructions: string | null;
  subject: string[];
  amount: number;
  deliveryDate: string | Date;
  deliveryAddress: string;
  status: AssignmentStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  hasApplied: boolean; // true if the current user already applied
  isOwner: boolean; // true if the current user posted this gig
}

interface AssignmentDetailsViewProps {
  assignment: AssignmentView;
  onApply: (note: string) => Promise<void>;
}

interface AttachmentData {
  title: string;
  fileName: string;
  url: string;
}

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

const DAY_MS = 86_400_000;

const formatINR = (value: number): string =>
  `₹${value.toLocaleString('en-IN')}`;

const formatDate = (value: string | Date): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const toMs = (value: string | Date): number | null => {
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? null : t;
};

/* Whole days until the deadline (negative = already passed) */
const daysUntil = (value: string | Date): number | null => {
  const t = toMs(value);
  return t === null ? null : Math.ceil((t - Date.now()) / DAY_MS);
};

const deadlineLabel = (days: number | null): string => {
  if (days === null) return '';
  if (days < 0) return 'Deadline passed';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `${days} days left`;
};

/* Last part of a URL, without the query string */
const fileNameFromUrl = (url: string, fallback: string): string => {
  try {
    const path = url.split('?')[0] ?? '';
    const last = decodeURIComponent(path.split('/').pop() ?? '');
    return last || fallback;
  } catch {
    return fallback;
  }
};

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

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const categoryLabels: Record<AssignmentCategory, string> = {
  DSA: 'DSA',
  WEB_DEV: 'Web Development',
  CODING: 'Coding',
  DATABASE: 'Database',
  DESIGN: 'Design',
  WRITING: 'Writing',
  OTHERS: 'Others',
};

/* Same icons as your shared categoryIcons map.
   If you prefer, import that map instead and delete this one. */
const categoryIcons: Record<AssignmentCategory, LucideIcon> = {
  DSA: Code2,
  WEB_DEV: AppWindow,
  CODING: Code,
  DATABASE: Database,
  DESIGN: Palette,
  WRITING: FileText,
  OTHERS: Briefcase,
};

/*
 * Hero illustration for each category.
 * Put these files in /public/images/hero/ (any PNG/WebP/SVG with a
 * transparent background, about 600x600). If a file is missing the
 * hero falls back to a soft icon tile, so nothing breaks.
 */
const categoryHeroImages: Record<AssignmentCategory, string> = {
  DSA: '/images/hero/dsa.png',
  WEB_DEV: '/images/hero/web-dev.png',
  CODING: '/images/hero/coding.png',
  DATABASE: '/images/hero/database.png',
  DESIGN: '/images/hero/design.png',
  WRITING: '/images/hero/writing.png',
  OTHERS: '/images/hero/others.png',
};

const statusStyles: Record<AssignmentStatus, string> = {
  OPEN: 'bg-green-50 text-green-600',
  ASSIGNED: 'bg-blue-50 text-blue-600',
  SUBMITTED: 'bg-purple-50 text-purple-600',
  CANCELLED: 'bg-red-50 text-red-600',
};

/* Hero status chip: soft background, dark text, colored dot */
const statusChipBg: Record<AssignmentStatus, string> = {
  OPEN: 'bg-green-50',
  ASSIGNED: 'bg-blue-50',
  SUBMITTED: 'bg-purple-50',
  CANCELLED: 'bg-red-50',
};

const statusDots: Record<AssignmentStatus, string> = {
  OPEN: 'bg-green-500',
  ASSIGNED: 'bg-blue-500',
  SUBMITTED: 'bg-purple-500',
  CANCELLED: 'bg-red-500',
};

const statusLabels: Record<AssignmentStatus, string> = {
  OPEN: 'Open',
  ASSIGNED: 'Assigned',
  SUBMITTED: 'Submitted',
  CANCELLED: 'Cancelled',
};

/* Subject chips cycle through these colors */
const chipTones = [
  { chip: 'bg-blue-50 text-blue-600', dot: 'bg-blue-500' },
  { chip: 'bg-purple-50 text-purple-600', dot: 'bg-purple-500' },
  { chip: 'bg-green-50 text-green-700', dot: 'bg-green-500' },
  { chip: 'bg-amber-50 text-amber-600', dot: 'bg-amber-500' },
  { chip: 'bg-pink-50 text-pink-600', dot: 'bg-pink-500' },
];

const tap =
  'touch-manipulation [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

const NOTE_MAX = 300;

const NOTE_SUGGESTIONS = [
  'I have done similar work before.',
  'I can start right away.',
  'I will deliver before the deadline.',
];

/* -------------------------------------------------------
   Adapter: whatever useGigDetails returns -> AssignmentView
------------------------------------------------------- */

type GigDetailsData = NonNullable<ReturnType<typeof useGigDetails>['data']>;

const CATEGORY_VALUES: AssignmentCategory[] = [
  'DSA',
  'WEB_DEV',
  'CODING',
  'DATABASE',
  'DESIGN',
  'WRITING',
  'OTHERS',
];

const STATUS_VALUES: AssignmentStatus[] = [
  'OPEN',
  'ASSIGNED',
  'SUBMITTED',
  'CANCELLED',
];

const textOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

const dateOrEmpty = (value: unknown): string | Date =>
  typeof value === 'string' || value instanceof Date ? value : '';

function toAssignmentView(data: GigDetailsData): AssignmentView {
  // Field names are best guesses. Adjust them to match your API response.
  const g = data as unknown as Record<string, unknown>;

  const category = String(g.category ?? '').toUpperCase() as AssignmentCategory;
  const status = String(g.status ?? '').toUpperCase() as AssignmentStatus;

  const subject = Array.isArray(g.subject)
    ? g.subject.map(String)
    : textOrNull(g.subject)
      ? [String(g.subject)]
      : [];

  return {
    id: String(g.id ?? ''),
    title: String(g.title ?? 'Untitled gig'),
    description: String(g.description ?? ''),
    category: CATEGORY_VALUES.includes(category) ? category : 'OTHERS',
    descriptionPDF: textOrNull(g.descriptionPDF),
    referencePDF: textOrNull(g.referencePDF),
    instructions: textOrNull(g.instructions),
    subject,
    amount: Number(g.amount ?? 0),
    deliveryDate: dateOrEmpty(g.deliveryDate ?? g.deadline),
    deliveryAddress: String(g.deliveryAddress ?? g.location ?? ''),
    status: STATUS_VALUES.includes(status) ? status : 'OPEN',
    createdAt: dateOrEmpty(g.createdAt),
    updatedAt: dateOrEmpty(g.updatedAt),
    hasApplied: Boolean(g.hasApplied ?? g.isApplied ?? g.applied),
    isOwner: Boolean(g.isOwner ?? g.isMine),
  };
}

/* -------------------------------------------------------
   Small building blocks
------------------------------------------------------- */

const tones = {
  orange: { bg: 'bg-accent/60', text: 'text-primary' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
  green: { bg: 'bg-green-50', text: 'text-green-600' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-500' },
} as const;

type Tone = keyof typeof tones;

function Card({
  title,
  icon: Icon,
  tone = 'orange',
  className = '',
  children,
}: {
  title: string;
  icon: LucideIcon;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  const t = tones[tone];

  return (
    <section
      data-reveal
      className={`rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6 ${className}`}
    >
      <h2 className='flex items-center gap-2.5 text-sm font-bold text-foreground'>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-xl ${t.bg}`}
        >
          <Icon size={15} className={t.text} />
        </span>
        {title}
      </h2>

      <div className='mt-4'>{children}</div>
    </section>
  );
}

/* Long text collapses to a few lines with a "Read more" toggle */
function ExpandableText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 320;

  return (
    <div>
      <p
        className={`whitespace-pre-wrap text-sm leading-7 text-foreground/70 ${
          isLong && !expanded ? 'line-clamp-5' : ''
        }`}
      >
        {text}
      </p>

      {isLong && (
        <button
          type='button'
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className={`mt-2 inline-flex items-center gap-1 rounded-full text-xs font-bold text-primary hover:underline ${tap}`}
        >
          {expanded ? 'Show less' : 'Read more'}
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      )}
    </div>
  );
}

function Toast({ message }: { message: string | null }) {
  return (
    <div
      role='status'
      aria-live='polite'
      className='pointer-events-none fixed inset-x-0 top-4 z-[200] flex justify-center px-4'
    >
      {message && (
        <div className='flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-semibold text-white shadow-xl'>
          <CheckCircle2 size={14} className='text-green-400' />
          {message}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Hero pieces (dynamic by category / subject)
------------------------------------------------------- */

/* Small Python mark for the floating subject chip */
function PythonMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden>
      <path
        fill='#3776AB'
        d='M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H5.9S3 6.2 3 10.8s2.5 4.4 2.5 4.4h1.5v-2.1s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V4.5S16.5 2 11.9 2zM9.5 3.3a.8.8 0 110 1.6.8.8 0 010-1.6z'
      />
      <path
        fill='#FFC331'
        d='M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2h-4.3v-.6h6.1s2.9.3 2.9-4.3-2.5-4.4-2.5-4.4h-1.5v2.1s.1 2.5-2.5 2.5H10s-2.4 0-2.4 2.3v3.8S7.5 22 12.1 22zm2.4-1.3a.8.8 0 110-1.6.8.8 0 010 1.6z'
      />
    </svg>
  );
}

function LangBadge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`flex h-5 w-5 items-center justify-center rounded text-[9px] font-extrabold ${className}`}
    >
      {label}
    </span>
  );
}

/* Picks the best icon for the first subject, falls back to the category icon */
function SubjectIcon({
  subject,
  category,
}: {
  subject: string;
  category: AssignmentCategory;
}) {
  const s = subject.toLowerCase();

  if (/\bpython\b/.test(s)) return <PythonMark size={16} />;

  if (/\b(javascript|js)\b/.test(s)) {
    return <LangBadge label='JS' className='bg-yellow-300 text-yellow-900' />;
  }

  if (/\b(typescript|ts)\b/.test(s)) {
    return <LangBadge label='TS' className='bg-blue-500 text-white' />;
  }

  if (/\bjava\b/.test(s)) return <Coffee size={14} className='text-red-500' />;

  if (/(sql|mongo|postgres|dbms|database)/.test(s)) {
    return <Database size={14} className='text-blue-500' />;
  }

  if (/\b(react|next|node|html|css|web)\b/.test(s)) {
    return <AppWindow size={14} className='text-blue-500' />;
  }

  if (/\b(figma|ui|ux|design)\b/.test(s)) {
    return <Palette size={14} className='text-pink-500' />;
  }

  const Icon = categoryIcons[category];
  return <Icon size={14} className='text-blue-500' />;
}

/*
 * Shows the illustration for the gig's category.
 * Render it with key={category} so the failed state resets
 * whenever the category changes.
 */
function HeroIllustration({ category }: { category: AssignmentCategory }) {
  const [failed, setFailed] = useState(false);
  const Icon = categoryIcons[category];

  if (failed) {
    return (
      <div className='absolute inset-x-8 bottom-0 top-6 flex items-center justify-center rounded-[40px] bg-white/60 ring-1 ring-accent/60'>
        <Icon size={64} className='text-primary/40' />
      </div>
    );
  }

  return (
    <Image
      src={categoryHeroImages[category]}
      alt=''
      fill
      priority
      sizes='300px'
      onError={() => setFailed(true)}
      className='object-contain object-bottom'
    />
  );
}

/* -------------------------------------------------------
   PDF viewer, attachments
------------------------------------------------------- */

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
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className='fixed inset-0 z-[100] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4'
      onMouseDown={onClose}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-label={`Preview ${title}`}
        onMouseDown={(event) => event.stopPropagation()}
        className='flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl'
      >
        <div className='flex items-center justify-between gap-3 border-b border-accent/60 px-4 py-3 sm:px-5'>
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

            <a
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              download
              className={`inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary-dark ${tap}`}
            >
              <Download size={13} />
              Download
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

function AttachmentRow({
  file,
  onPreview,
}: {
  file: AttachmentData;
  onPreview: (url: string, title: string) => void;
}) {
  return (
    <div className='flex items-center gap-3 rounded-2xl bg-background px-3.5 py-3'>
      <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500'>
        <FileText size={18} />
      </span>

      <div className='min-w-0 flex-1'>
        <p className='truncate text-xs font-bold text-foreground'>
          {file.title}
        </p>
        <p className='truncate text-[11px] text-foreground/50'>
          {file.fileName}
        </p>
      </div>

      <div className='flex shrink-0 items-center'>
        <button
          type='button'
          onClick={() => onPreview(file.url, file.title)}
          aria-label={`View ${file.title}`}
          title='View'
          className={`flex h-10 w-10 items-center justify-center rounded-full text-foreground/50 hover:bg-white hover:text-primary ${tap}`}
        >
          <Eye size={16} />
        </button>

        <a
          href={file.url}
          target='_blank'
          rel='noopener noreferrer'
          download
          aria-label={`Download ${file.title}`}
          title='Download'
          className={`flex h-10 w-10 items-center justify-center rounded-full text-foreground/50 hover:bg-white hover:text-primary ${tap}`}
        >
          <Download size={16} />
        </a>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Apply dialog
------------------------------------------------------- */

function ApplyDialog({
  title,
  amount,
  dueLabel,
  onSubmit,
  onClose,
}: {
  title: string;
  amount: number;
  dueLabel: string;
  onSubmit: (note: string) => Promise<void>;
  onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, submitting]);

  const addSuggestion = (text: string) => {
    setError(null);
    setNote((prev) => {
      if (prev.includes(text)) return prev;
      const next = prev.trim() ? `${prev.trim()} ${text}` : text;
      return next.slice(0, NOTE_MAX);
    });
  };

  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(note.trim());
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your application. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className='fixed inset-0 z-[110] flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-4'
      onMouseDown={() => !submitting && onClose()}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-label='Apply to this gig'
        onMouseDown={(event) => event.stopPropagation()}
        className='w-full max-w-lg overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]'
      >
        {/* Header */}
        <div className='relative overflow-hidden bg-accent/40 px-6 py-5'>
          <span
            aria-hidden
            className='absolute -right-10 -top-12 h-32 w-32 rounded-full bg-accent/70'
          />

          <div className='relative flex items-start justify-between gap-4'>
            <div className='flex min-w-0 items-center gap-3'>
              <span className='flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-md shadow-primary/30'>
                <Send size={18} />
              </span>
              <div className='min-w-0'>
                <h2 className='text-base font-extrabold text-foreground'>
                  Apply to this gig
                </h2>
                <p className='truncate text-xs font-medium text-foreground/60'>
                  {title}
                </p>
              </div>
            </div>

            <button
              type='button'
              onClick={onClose}
              disabled={submitting}
              aria-label='Close'
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-foreground/50 shadow-sm hover:text-primary disabled:opacity-50 ${tap}`}
            >
              <X size={17} />
            </button>
          </div>

          <div className='relative mt-4 flex flex-wrap gap-2 text-[11px] font-bold'>
            <span className='flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-foreground shadow-sm'>
              <Coins size={12} className='text-amber-500' />
              {formatINR(amount)}
            </span>
            <span className='flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-foreground shadow-sm'>
              <CalendarDays size={12} className='text-primary' />
              {dueLabel}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className='px-6 py-5'>
          <label
            htmlFor='apply-note'
            className='flex items-center justify-between text-xs font-bold text-foreground'
          >
            <span>
              Add a short note{' '}
              <span className='font-medium text-foreground/40'>(optional)</span>
            </span>
            <span className='font-medium tabular-nums text-foreground/40'>
              {note.length}/{NOTE_MAX}
            </span>
          </label>

          <textarea
            id='apply-note'
            value={note}
            onChange={(e) => {
              setError(null);
              setNote(e.target.value.slice(0, NOTE_MAX));
            }}
            rows={4}
            autoFocus
            placeholder='Tell the poster why you are a good fit.'
            className='mt-2 w-full resize-none rounded-2xl border border-accent/70 bg-white px-4 py-3 text-sm font-medium text-foreground outline-none transition placeholder:text-foreground/40 focus:border-primary/50 focus:ring-2 focus:ring-primary/20'
          />

          <div className='mt-3 flex flex-wrap gap-2'>
            {NOTE_SUGGESTIONS.map((text) => (
              <button
                key={text}
                type='button'
                onClick={() => addSuggestion(text)}
                className={`rounded-full bg-accent/50 px-3 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-accent ${tap}`}
              >
                + {text}
              </button>
            ))}
          </div>

          <p className='mt-4 flex items-start gap-2 text-[11px] leading-5 text-foreground/50'>
            <ShieldCheck size={14} className='mt-0.5 shrink-0 text-green-500' />
            The poster reviews applications and picks one person. You&apos;ll be
            notified when they decide.
          </p>

          {error && (
            <p
              role='alert'
              className='mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600'
            >
              {error}
            </p>
          )}

          <div className='mt-5 flex items-center justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              disabled={submitting}
              className={`rounded-full bg-white px-5 py-2.5 text-xs font-bold text-foreground shadow-sm ring-1 ring-accent/70 transition hover:ring-primary/40 disabled:opacity-50 ${tap}`}
            >
              Cancel
            </button>

            <button
              type='button'
              onClick={() => void submit()}
              disabled={submitting}
              className={`flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 ${tap}`}
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className='animate-spin' />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={14} />
                  Send application
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Assignment details UI
------------------------------------------------------- */

function AssignmentDetailsView({
  assignment,
  onApply,
}: AssignmentDetailsViewProps) {
  const [openFile, setOpenFile] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applied, setApplied] = useState(assignment.hasApplied);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => {
      setToast(null);
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  /* Sections fade up one after another on load */
  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;

    rootRef.current
      .querySelectorAll<HTMLElement>('[data-reveal]')
      .forEach((el, i) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 420,
            delay: Math.min(i, 8) * 60,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );
      });
  }, []);

  const showToast = (message: string) => {
    setToast(message);
  };

  const toggleSaved = () => {
    const next = !saved;
    setSaved(next);
    showToast(next ? 'Assignment saved' : 'Removed from saved');
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: assignment.title,
          url: window.location.href,
        });

        return;
      }

      await navigator.clipboard.writeText(window.location.href);
      showToast('Link copied');
    } catch {
      // Sharing was cancelled or unavailable.
    }
  };

  const handleApplySubmit = async (note: string) => {
    await onApply(note);
    setApplied(true);
    showToast('Application sent');
  };

  const attachments: AttachmentData[] = [
    ...(assignment.descriptionPDF
      ? [
          {
            title: 'Description PDF',
            fileName: fileNameFromUrl(
              assignment.descriptionPDF,
              'description.pdf'
            ),
            url: assignment.descriptionPDF,
          },
        ]
      : []),
    ...(assignment.referencePDF
      ? [
          {
            title: 'Reference PDF',
            fileName: fileNameFromUrl(assignment.referencePDF, 'reference.pdf'),
            url: assignment.referencePDF,
          },
        ]
      : []),
  ];

  const steps = assignment.instructions ? toSteps(assignment.instructions) : [];

  /* ---------- Deadline + time-left bar ---------- */
  const days = daysUntil(assignment.deliveryDate);
  const timeLabel = deadlineLabel(days);
  const pastDeadline = days !== null && days < 0;
  const urgent = pastDeadline || (days !== null && days <= 1);

  const createdMs = toMs(assignment.createdAt);
  const dueMs = toMs(assignment.deliveryDate);
  const timeLeftPct =
    createdMs !== null && dueMs !== null && dueMs > createdMs
      ? Math.round(
          Math.min(1, Math.max(0, (dueMs - Date.now()) / (dueMs - createdMs))) *
            100
        )
      : null;

  const CategoryIcon = categoryIcons[assignment.category];
  const firstSubject = assignment.subject[0];

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(assignment.deliveryAddress)}`;

  /* ---------- What the main button does ---------- */
  type Cta =
    | { kind: 'apply' }
    | { kind: 'applied' }
    | { kind: 'owner' }
    | { kind: 'closed'; label: string };

  const cta: Cta = assignment.isOwner
    ? { kind: 'owner' }
    : applied
      ? { kind: 'applied' }
      : assignment.status !== 'OPEN'
        ? {
            kind: 'closed',
            label:
              assignment.status === 'CANCELLED'
                ? 'This gig was cancelled'
                : 'No longer accepting applications',
          }
        : pastDeadline
          ? { kind: 'closed', label: 'The deadline has passed' }
          : { kind: 'apply' };

  const ctaButton = (compact: boolean) => {
    const size = compact ? 'h-11 px-5' : 'h-12 w-full';

    if (cta.kind === 'apply') {
      return (
        <button
          type='button'
          onClick={() => setApplyOpen(true)}
          className={`group flex items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary-dark active:scale-[0.98] ${size} ${tap}`}
        >
          <Send
            size={15}
            className='transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
          />
          Apply now
        </button>
      );
    }

    if (cta.kind === 'applied') {
      return (
        <Link
          href='/Applications'
          className={`flex items-center justify-center gap-2 rounded-full bg-green-50 text-sm font-bold text-green-600 ring-1 ring-green-200 transition-colors hover:bg-green-100 ${size} ${tap}`}
        >
          <CheckCircle2 size={16} />
          {compact ? 'Applied' : 'Application sent'}
        </Link>
      );
    }

    if (cta.kind === 'owner') {
      return (
        <Link
          href='/MyAssignments'
          className={`flex items-center justify-center gap-2 rounded-full bg-accent/60 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-white ${size} ${tap}`}
        >
          <Users size={15} />
          {compact ? 'Manage' : 'Manage applicants'}
        </Link>
      );
    }

    return (
      <div
        className={`flex items-center justify-center gap-2 rounded-full bg-stone-100 px-4 text-xs font-bold text-stone-500 ${
          compact ? 'h-11' : 'h-12 w-full'
        }`}
      >
        <Lock size={14} />
        {compact ? 'Closed' : cta.label}
      </div>
    );
  };

  /* Key facts in the hero */
  const heroFacts: {
    icon: LucideIcon;
    iconClass: string;
    bgClass: string;
    value: string;
    label: string;
  }[] = [
    {
      icon: Coins,
      iconClass: 'text-amber-500',
      bgClass: 'bg-amber-50',
      value: formatINR(assignment.amount),
      label: 'Amount',
    },
    {
      icon: CalendarDays,
      iconClass: 'text-primary',
      bgClass: 'bg-accent/50',
      value: formatDate(assignment.deliveryDate),
      label: 'Delivery date',
    },
    {
      icon: MapPin,
      iconClass: 'text-blue-500',
      bgClass: 'bg-blue-50',
      value: assignment.deliveryAddress || 'Not specified',
      label: 'Delivery address',
    },
  ];

  return (
    <div
      ref={rootRef}
      className='min-h-full px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10'
    >
      <Toast message={toast} />

      <div className='mx-auto max-w-5xl space-y-5'>
        {/* Top bar */}
        <div className='flex items-center justify-between'>
          <Link
            href='/Explore'
            className={`group -ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-semibold text-foreground/60 transition-colors hover:text-primary ${tap}`}
          >
            <ArrowLeft
              size={16}
              className='transition-transform group-hover:-translate-x-0.5'
            />
            Back to assignments
          </Link>

          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={toggleSaved}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from saved' : 'Save assignment'}
              className={`flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-accent/60 transition-all hover:ring-primary/40 active:scale-95 ${tap} ${
                saved ? 'text-primary' : 'text-foreground/60'
              }`}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            </button>

            <button
              type='button'
              onClick={handleShare}
              aria-label='Share assignment'
              className={`flex h-10 w-10 items-center justify-center rounded-full bg-white text-foreground/60 shadow-sm ring-1 ring-accent/60 transition-all hover:text-primary hover:ring-primary/40 active:scale-95 ${tap}`}
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* ============ Hero ============ */}
        <section
          data-reveal
          className='relative overflow-hidden rounded-[32px] bg-gradient-to-br from-accent/60 via-accent/40 to-white px-5 py-6 sm:px-8 sm:py-8'
        >
          {/* Big circle in the top-right corner */}
          <div
            aria-hidden
            className='absolute -right-20 -top-24 hidden h-[380px] w-[380px] rounded-full bg-accent/70 md:block'
          />

          {/* Lighter circle behind the illustration */}
          <div
            aria-hidden
            className='absolute -bottom-16 right-10 hidden h-[300px] w-[300px] rounded-full bg-white/60 md:block'
          />

          {/* Tilted rounded square above the illustration */}
          <div
            aria-hidden
            className='absolute right-[24%] top-6 hidden h-14 w-16 rotate-6 rounded-2xl bg-accent/80 md:block'
          />

          {/* Dotted grid, top centre */}
          <div
            aria-hidden
            className='absolute left-[46%] top-5 hidden h-24 w-28 text-primary/25 md:block'
            style={{
              backgroundImage:
                'radial-gradient(currentColor 1.5px, transparent 1.5px)',
              backgroundSize: '14px 14px',
            }}
          />

          {/* Dashed curve, bottom left */}
          <svg
            aria-hidden
            viewBox='0 0 200 60'
            className='absolute -bottom-1 left-2 hidden h-14 w-48 text-primary/25 md:block'
            fill='none'
          >
            <path
              d='M2 56 C 50 6, 120 6, 198 40'
              stroke='currentColor'
              strokeWidth='1.5'
              strokeDasharray='4 5'
              strokeLinecap='round'
            />
          </svg>

          <div className='relative grid items-center gap-6 md:grid-cols-[1fr_300px]'>
            {/* Left: text + facts */}
            <div className='min-w-0'>
              <div className='flex flex-wrap items-center gap-2 text-[11px] font-bold'>
                <span className='flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-primary shadow-sm'>
                  <CategoryIcon size={12} />
                  {categoryLabels[assignment.category]}
                </span>

                <span
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-foreground/80 ${statusChipBg[assignment.status]}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusDots[assignment.status]}`}
                  />
                  {statusLabels[assignment.status]}
                </span>
              </div>

              <h1 className='mt-4 max-w-[520px] text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-[44px]'>
                {assignment.title}
              </h1>

              <p className='mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-foreground/55'>
                <span className='flex items-center gap-1.5'>
                  <CalendarPlus size={13} />
                  Posted {formatDate(assignment.createdAt)}
                </span>
                <span className='flex items-center gap-1.5'>
                  <RefreshCw size={13} />
                  Updated {formatDate(assignment.updatedAt)}
                </span>
              </p>

              {/* Fact cards: icon on top, value, then label */}
              <div className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3'>
                {heroFacts.map(
                  ({ icon: Icon, iconClass, bgClass, value, label }) => (
                    <div
                      key={label}
                      className='flex min-w-0 flex-col items-start rounded-2xl bg-white px-4 pb-3.5 pt-4 shadow-sm'
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${bgClass}`}
                      >
                        <Icon size={17} className={iconClass} />
                      </span>

                      <p className='mt-3 w-full truncate text-lg font-extrabold leading-tight text-foreground'>
                        {value}
                      </p>
                      <p className='mt-0.5 text-[11px] font-medium text-foreground/50'>
                        {label}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Right: category illustration with floating chips (desktop) */}
            <div
              aria-hidden
              className='pointer-events-none relative mx-auto hidden h-[290px] w-full max-w-[300px] md:block'
            >
              <HeroIllustration
                key={assignment.category}
                category={assignment.category}
              />

              {/* Small orange squiggle + pink square near the illustration */}
              <span className='absolute right-10 top-16 h-8 w-1 rotate-[20deg] rounded-full bg-orange-400' />
              <span className='absolute right-4 top-28 h-3 w-3 rotate-12 rounded-[3px] bg-pink-200' />

              {/* Amount chip (top left) */}
              <div className='animate-float absolute -left-14 top-2 flex items-center gap-2.5 rounded-2xl bg-white py-2 pl-2 pr-4 text-sm font-extrabold text-foreground shadow-lg motion-reduce:animate-none'>
                <span className='flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50'>
                  <Coins size={15} className='text-amber-500' />
                </span>
                {formatINR(assignment.amount)}
              </div>

              {/* Subject chip (bottom right), icon follows the subject */}
              {firstSubject && (
                <div className='animate-float absolute -right-6 bottom-6 flex items-center gap-2 rounded-2xl bg-white py-2 pl-2 pr-4 text-xs font-bold text-foreground shadow-lg [animation-delay:-1.5s] motion-reduce:animate-none'>
                  <span className='flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50'>
                    <SubjectIcon
                      subject={firstSubject}
                      category={assignment.category}
                    />
                  </span>
                  {firstSubject}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ============ Main content ============ */}
        <div className='grid items-start gap-5 lg:grid-cols-[1fr_320px]'>
          <div className='space-y-5'>
            {/* Description */}
            <Card title='Description' icon={FileText}>
              <ExpandableText text={assignment.description} />
            </Card>

            {/* Instructions (numbered steps) */}
            {steps.length > 0 && (
              <section
                data-reveal
                className='rounded-3xl border-2 border-dashed border-purple-300 bg-purple-50/60 p-5 sm:p-6'
              >
                <h2 className='flex items-center gap-2.5 text-sm font-bold text-foreground'>
                  <span className='flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100'>
                    <ListOrdered size={15} className='text-purple-600' />
                  </span>
                  Instructions
                </h2>

                <ol className='mt-4 space-y-2.5'>
                  {steps.map((step, index) => (
                    <li
                      key={`${index}-${step}`}
                      className='flex items-start gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm'
                    >
                      <span className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/60 text-[10px] font-bold text-primary'>
                        {index + 1}
                      </span>
                      <span className='text-sm font-medium leading-6 text-foreground/75'>
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Subjects + attachments */}
            {(assignment.subject.length > 0 || attachments.length > 0) && (
              <div className='grid gap-5 md:grid-cols-2'>
                {assignment.subject.length > 0 && (
                  <Card title='Subjects' icon={Tag} tone='pink'>
                    <div className='flex flex-wrap gap-2'>
                      {assignment.subject.map((subject, index) => {
                        const tone = chipTones[index % chipTones.length];

                        return (
                          <span
                            key={subject}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${tone?.chip ?? ''}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${tone?.dot ?? ''}`}
                            />
                            {subject}
                          </span>
                        );
                      })}
                    </div>
                  </Card>
                )}

                {attachments.length > 0 && (
                  <Card title='Attachments' icon={Paperclip} tone='green'>
                    <ul className='space-y-3'>
                      {attachments.map((file) => (
                        <li key={file.title}>
                          <AttachmentRow
                            file={file}
                            onPreview={(url, title) =>
                              setOpenFile({ url, title })
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  </Card>
                )}
              </div>
            )}

            {/* Delivery */}
            <Card title='Delivery' icon={Truck}>
              <div className='grid gap-3 sm:grid-cols-[1.4fr_1fr]'>
                {/* Map placeholder: click to open the real map */}
                <a
                  href={mapsUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label='Open delivery location in maps'
                  className={`group relative block h-36 overflow-hidden rounded-2xl bg-[#f6efe8] ring-1 ring-accent/60 sm:h-auto sm:min-h-[150px] ${tap}`}
                >
                  {/* PLACEHOLDER: swap these shapes for a real map image or embed */}
                  <span className='absolute left-[6%] top-[14%] h-[28%] w-[26%] rounded-lg bg-green-100' />
                  <span className='absolute right-[8%] top-[12%] h-[26%] w-[24%] rounded-lg bg-sky-100' />
                  <span className='absolute bottom-[12%] left-[10%] h-[26%] w-[24%] rounded-lg bg-[#ece0d4]' />
                  <span className='absolute bottom-[14%] right-[14%] h-[24%] w-[22%] rounded-lg bg-green-100' />
                  <span className='absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-white/90' />
                  <span className='absolute inset-y-0 left-[42%] w-3 bg-white/90' />

                  <span className='absolute left-[42%] top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40 transition-transform duration-300 group-hover:-translate-y-[60%] group-hover:scale-110'>
                    <MapPin size={16} />
                  </span>

                  <span className='absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-primary opacity-0 shadow-sm transition-opacity group-hover:opacity-100'>
                    <ExternalLink size={10} />
                    Open map
                  </span>
                </a>

                <div className='grid gap-3'>
                  <div className='flex items-center gap-3 rounded-2xl bg-background px-4 py-3'>
                    <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white'>
                      <MapPin size={15} className='text-primary' />
                    </span>
                    <div className='min-w-0'>
                      <p className='text-[11px] font-medium text-foreground/50'>
                        Address
                      </p>
                      <p className='truncate text-sm font-extrabold text-foreground'>
                        {assignment.deliveryAddress || 'Not specified'}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-center gap-3 rounded-2xl bg-background px-4 py-3'>
                    <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white'>
                      <CalendarDays size={15} className='text-primary' />
                    </span>
                    <div className='min-w-0'>
                      <p className='text-[11px] font-medium text-foreground/50'>
                        Date
                      </p>
                      <p className='truncate text-sm font-extrabold text-foreground'>
                        {formatDate(assignment.deliveryDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* ============ Sidebar: amount, time left, apply ============ */}
          <aside className='lg:sticky lg:top-24'>
            <section
              data-reveal
              className='relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'
            >
              <span
                aria-hidden
                className='absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/40'
              />

              <div className='relative flex items-start justify-between'>
                <div>
                  <p className='text-[10px] font-bold uppercase tracking-wider text-foreground/50'>
                    Amount
                  </p>

                  <p className='mt-1 text-4xl font-extrabold tracking-tight text-foreground'>
                    {formatINR(assignment.amount)}
                  </p>
                </div>

                <span className='flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 shadow-sm'>
                  <Coins size={19} className='text-amber-500' />
                </span>
              </div>

              {/* Time to delivery */}
              {timeLeftPct !== null && assignment.status === 'OPEN' && (
                <div className='relative mt-5'>
                  <div className='flex items-center justify-between text-[11px] font-semibold'>
                    <span className='flex items-center gap-1.5 text-foreground/55'>
                      <Clock size={12} className='text-primary' />
                      Time to delivery
                    </span>
                    <span className={urgent ? 'text-red-500' : 'text-primary'}>
                      {timeLabel}
                    </span>
                  </div>
                  <div
                    role='progressbar'
                    aria-label='Time to delivery'
                    aria-valuenow={timeLeftPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className='mt-2 h-1.5 overflow-hidden rounded-full bg-accent'
                  >
                    <div
                      className='h-full rounded-full bg-primary transition-all duration-700'
                      style={{ width: `${timeLeftPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Quick facts */}
              <dl className='relative mt-5 space-y-3 border-t border-accent/50 pt-4 text-xs'>
                <div className='flex items-center justify-between gap-3'>
                  <dt className='flex items-center gap-2 text-foreground/55'>
                    <Truck size={13} className='text-primary' />
                    Delivery
                  </dt>
                  <dd className='font-bold text-foreground'>
                    {formatDate(assignment.deliveryDate)}
                  </dd>
                </div>
                <div className='flex items-center justify-between gap-3'>
                  <dt className='flex items-center gap-2 text-foreground/55'>
                    <Clock size={13} className='text-primary' />
                    Created
                  </dt>
                  <dd className='font-bold text-foreground'>
                    {formatDate(assignment.createdAt)}
                  </dd>
                </div>
                <div className='flex items-center justify-between gap-3'>
                  <dt className='flex items-center gap-2 text-foreground/55'>
                    <RefreshCw size={13} className='text-primary' />
                    Updated
                  </dt>
                  <dd className='font-bold text-foreground'>
                    {formatDate(assignment.updatedAt)}
                  </dd>
                </div>
                <div className='flex items-center justify-between gap-3'>
                  <dt className='flex items-center gap-2 text-foreground/55'>
                    <CheckCircle2 size={13} className='text-primary' />
                    Status
                  </dt>
                  <dd
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusStyles[assignment.status]}`}
                  >
                    {statusLabels[assignment.status]}
                  </dd>
                </div>
              </dl>

              {/* Primary action (desktop) */}
              <div className='relative mt-5'>{ctaButton(false)}</div>

              {cta.kind === 'apply' && (
                <p className='relative mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-foreground/50'>
                  <Clock size={11} />
                  Free to apply · takes 1 minute
                </p>
              )}

              {cta.kind === 'applied' && (
                <p className='relative mt-2.5 text-center text-[11px] text-foreground/50'>
                  The poster will notify you when they decide.
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      {/* Sticky action bar (mobile and tablet) */}
      <div className='fixed bottom-0 left-[72px] right-0 z-40 border-t border-accent/60 bg-white/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden'>
        <div className='mx-auto flex max-w-5xl items-center justify-between gap-3'>
          <div className='min-w-0'>
            <p className='text-[11px] font-medium text-foreground/50'>Amount</p>
            <p className='text-xl font-extrabold leading-tight text-foreground'>
              {formatINR(assignment.amount)}
            </p>
          </div>

          <div className='min-w-[9.5rem]'>{ctaButton(true)}</div>
        </div>
      </div>

      {/* Dialogs */}
      {applyOpen && (
        <ApplyDialog
          title={assignment.title}
          amount={assignment.amount}
          dueLabel={`Due ${formatDate(assignment.deliveryDate)}`}
          onSubmit={handleApplySubmit}
          onClose={() => setApplyOpen(false)}
        />
      )}

      {openFile && (
        <PdfViewer
          url={openFile.url}
          title={openFile.title}
          onClose={() => setOpenFile(null)}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Route page: fetch assignment using useGigDetails
------------------------------------------------------- */

export default function AssignmentDetailsPage() {
  const params = useParams<{ id: string }>();
  const gigId = params.id;

  const {
    data: assignment,
    isLoading,
    isError,
    refetch,
  } = useGigDetails(gigId);

  /*
   * TODO: replace this placeholder with your real "apply" API call,
   * for example: await applyToGig.mutateAsync({ gigId, note });
   * Throw an Error if it fails and the dialog will show the message.
   */
  const handleApply = async (note: string) => {
    console.log('Apply to gig:', { gigId, note });
    await new Promise((resolve) => setTimeout(resolve, 800));
  };

  if (isLoading) {
    return (
      <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8'>
        <div className='mx-auto max-w-5xl space-y-5' aria-busy='true'>
          <div className='h-56 animate-pulse rounded-[32px] bg-accent/40' />
          <div className='grid gap-5 lg:grid-cols-[1fr_320px]'>
            <div className='h-64 animate-pulse rounded-3xl bg-white ring-1 ring-accent/60' />
            <div className='h-64 animate-pulse rounded-3xl bg-white ring-1 ring-accent/60' />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !assignment) {
    return (
      <div className='min-h-full px-4 py-6 sm:px-6 lg:px-8'>
        <div className='mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-accent/60'>
          <p className='text-sm font-semibold text-red-500'>
            Assignment not found.
          </p>
          <button
            type='button'
            onClick={() => void refetch()}
            className='mt-4 rounded-full bg-accent/60 px-5 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-white'
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <AssignmentDetailsView
      assignment={toAssignmentView(assignment)}
      onApply={handleApply}
    />
  );
}