
'use client';

import { useEffect, useState, type ReactNode } from 'react';

import {
  User,
  UserCheck,
  BookOpen,
  Circle,
  Network,
  GraduationCap,
  Sparkles,
  Sheet,
  Database,
  Zap,
  Coffee,
  MapPin,
  Languages,
  Building2,
  Pencil,
  Plus,
  X,
  Check,
  BarChart3,
  CircleCheck,
  Star,
  Wallet,
  Briefcase,
  MessageSquareQuote,
  Trophy,
  Coins,
  Code2,
  Rocket,
  Lock,
  Eye,
  PartyPopper,
  type LucideIcon,
} from 'lucide-react';

import { useProfile } from '@/hooks/profile/useMyProfile';

import type {
  ProfileResponse,
  UpdateProfileRequest,
} from '@/types/profile.types';
import PageLoader from '../PageLoader/PageLoader';

/* ---------- Types ---------- */

type Tone = 'orange' | 'amber' | 'green' | 'purple' | 'blue' | 'pink';

type Keyword = {
  label: string;
  icon: LucideIcon;
  tone: Tone;
};

type ProfileDetails = {
  stream: string;
  campus: string;
  languages: string[];
  keywords: Keyword[];
};

type Step = {
  id: 'stream' | 'campus' | 'languages' | 'keywords';
  label: string;
  done: boolean;
  target: string;
};

/* ---------- Constants ---------- */

const toneClass: Record<Tone, string> = {
  orange: 'bg-orange-50 text-orange-500',
  amber: 'bg-amber-50 text-amber-600',
  green: 'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-500',
  blue: 'bg-blue-50 text-blue-500',
  pink: 'bg-rose-50 text-rose-500',
};

const keywordIcons: Record<string, LucideIcon> = {
  'Graph algorithms': Network,
  'Patient tutor': GraduationCap,
  'Data cleaning': Sparkles,
  'SQL schemas': Database,
  'Fast responder': Zap,
  'Java OOP': Coffee,
  'On-campus meetups': MapPin,
  'Python help': Code2,
  Spreadsheets: Sheet,
  'Notes and summaries': Pencil,
  'Exam prep': GraduationCap,
};

const streams = [
  'CSE',
  'IT',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Chemical',
  'Biotech',
  'BBA',
  'Other',
];

const languageOptions = [
  'English',
  'Hindi',
  'Marathi',
  'Bengali',
  'Tamil',
  'Telugu',
  'Gujarati',
  'Kannada',
  'Malayalam',
  'Punjabi',
  'Urdu',
];

const emptyDetails: ProfileDetails = {
  stream: '',
  campus: '',
  languages: [],
  keywords: [],
};

const keywordSuggestions: Keyword[] = [
  { label: 'Graph algorithms', icon: Network, tone: 'orange' },
  { label: 'Patient tutor', icon: GraduationCap, tone: 'amber' },
  { label: 'Data cleaning', icon: Sparkles, tone: 'green' },
  { label: 'SQL schemas', icon: Database, tone: 'purple' },
  { label: 'Fast responder', icon: Zap, tone: 'blue' },
  { label: 'Java OOP', icon: Coffee, tone: 'amber' },
  { label: 'On-campus meetups', icon: MapPin, tone: 'pink' },
  { label: 'Python help', icon: Code2, tone: 'green' },
  { label: 'Spreadsheets', icon: Sheet, tone: 'blue' },
  { label: 'Notes and summaries', icon: Pencil, tone: 'pink' },
  { label: 'Exam prep', icon: GraduationCap, tone: 'orange' },
];

const customTones: Tone[] = [
  'orange',
  'amber',
  'green',
  'purple',
  'blue',
  'pink',
];

const MAX_KEYWORDS = 12;

const confettiColors = [
  'bg-orange-400',
  'bg-amber-400',
  'bg-green-400',
  'bg-purple-400',
  'bg-blue-400',
  'bg-rose-400',
];

/* ---------- Helpers ---------- */

const completionSteps = (details: ProfileDetails): Step[] => [
  {
    id: 'stream',
    label: 'Stream',
    done: details.stream !== '',
    target: '#stream',
  },
  {
    id: 'campus',
    label: 'Campus',
    done: details.campus.trim() !== '',
    target: '#campus',
  },
  {
    id: 'languages',
    label: 'Languages',
    done: details.languages.length > 0,
    target: '#field-languages button',
  },
  {
    id: 'keywords',
    label: 'Keywords',
    done: details.keywords.length > 0,
    target: '#custom-keyword',
  },
];

const percentOf = (details: ProfileDetails) => {
  const steps = completionSteps(details);
  return Math.round(
    (steps.filter((step) => step.done).length / steps.length) * 100
  );
};

const levelLabel = (percent: number) => {
  if (percent >= 100) return 'Gig-ready';
  if (percent >= 75) return 'Almost gig-ready';
  if (percent >= 50) return 'Halfway there';
  if (percent >= 25) return 'Warming up';
  return 'Just getting started';
};

const formatRupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const focusTarget = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;

  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'center',
  });
  el.focus({ preventScroll: true });
};

const toKeyword = (keyword: ProfileResponse['keywords'][number]): Keyword => ({
  label: keyword.label,
  tone: keyword.tone ?? 'orange',
  icon: keywordIcons[keyword.label] ?? Sparkles,
});

const toProfileDetails = (profile: ProfileResponse): ProfileDetails => ({
  stream: profile.stream ?? '',
  campus: profile.campus ?? '',
  languages: profile.languages ?? [],
  keywords: (profile.keywords ?? []).map(toKeyword),
});

const toProfileRequest = (details: ProfileDetails): UpdateProfileRequest => ({
  stream: details.stream.trim() || null,
  campus: details.campus.trim() || null,
  languages: details.languages,
  keywords: details.keywords.map(({ label, tone }) => ({ label, tone })),
});

const signature = (details: ProfileDetails) =>
  JSON.stringify([
    details.stream,
    details.campus.trim(),
    details.languages,
    details.keywords.map((keyword) => [keyword.label, keyword.tone]),
  ]);

/* ---------- Small components ---------- */

function Chip({ item }: { item: Keyword }) {
  const Icon = item.icon;

  return (
    <li
      className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${toneClass[item.tone]}`}
    >
      <Icon size={12} />
      {item.label}
    </li>
  );
}

function TermStat({
  icon: Icon,
  iconClass,
  tileClass,
  title,
  sub,
}: {
  icon: LucideIcon;
  iconClass: string;
  tileClass: string;
  title: string;
  sub: string;
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-background px-3.5 py-3.5">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tileClass}`}
      >
        <Icon size={18} className={iconClass} />
      </span>

      <div className="min-w-0">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <p className="text-xs text-foreground/70">{sub}</p>
      </div>
    </li>
  );
}

function ProgressRing({
  percent,
  size = 88,
  stroke = 8,
  children,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Profile completion"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          className="fill-none stroke-accent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className={`fill-none transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none ${
            percent === 100 ? 'stroke-green-500' : 'stroke-primary'
          }`}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

function Confetti() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden"
    >
      <style>{`
        @keyframes gig-confetti-fall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift), 105vh, 0) rotate(720deg); opacity: 0.9; }
        }
      `}</style>

      {Array.from({ length: 36 }).map((_, index) => (
        <span
          key={index}
          className={`absolute top-0 block h-3 w-2 rounded-[2px] ${
            confettiColors[index % confettiColors.length]
          }`}
          style={
            {
              left: `${(index * 29) % 100}%`,
              '--drift': `${((index % 7) - 3) * 40}px`,
              animation: `gig-confetti-fall ${2.6 + (index % 5) * 0.5}s ease-in ${
                (index % 9) * 0.12
              }s forwards`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ---------- Live preview ---------- */

function PosterPreview({
  name,
  draft,
}: {
  name: string;
  draft: ProfileDetails;
}) {
  const placeholder =
    'rounded-full border border-dashed border-foreground/25 px-3 py-1.5 text-[11px] font-medium text-foreground/50';

  return (
    <aside
      aria-label="Preview of how posters see your profile"
      className="rounded-3xl bg-background p-4 ring-1 ring-accent/60"
    >
      <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-foreground/70">
        <Eye size={13} className="text-primary" />
        How posters see you
      </p>

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-200 text-lg font-bold text-foreground"
          >
            {name.charAt(0).toUpperCase()}
          </span>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">{name}</p>
            <p
              className={`truncate text-xs ${
                draft.stream ? 'text-foreground/70' : 'text-foreground/40'
              }`}
            >
              {draft.stream || 'Add your stream'}
            </p>
          </div>
        </div>

        <p
          className={`mt-3 flex items-center gap-1.5 text-xs ${
            draft.campus.trim() ? 'text-foreground/80' : 'text-foreground/40'
          }`}
        >
          <Building2 size={12} />
          {draft.campus.trim() || 'Add your campus'}
        </p>

        <p
          className={`mt-1.5 flex items-center gap-1.5 text-xs ${
            draft.languages.length ? 'text-foreground/80' : 'text-foreground/40'
          }`}
        >
          <Languages size={12} />
          {draft.languages.length
            ? draft.languages.join(', ')
            : 'Pick the languages you work in'}
        </p>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {draft.keywords.length > 0 ? (
            draft.keywords.slice(0, 6).map((item) => (
              <li
                key={item.label}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${toneClass[item.tone]}`}
              >
                {item.label}
              </li>
            ))
          ) : (
            <li className={placeholder}>Add keywords posters can search</li>
          )}

          {draft.keywords.length > 6 && (
            <li className="rounded-full bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground/60">
              +{draft.keywords.length - 6} more
            </li>
          )}
        </ul>
      </div>
    </aside>
  );
}

/* ---------- Keyword picker ---------- */

function KeywordPicker({
  value,
  onChange,
}: {
  value: Keyword[];
  onChange: (next: Keyword[]) => void;
}) {
  const [custom, setCustom] = useState('');

  const has = (label: string) =>
    value.some((keyword) => keyword.label.toLowerCase() === label.toLowerCase());

  const full = value.length >= MAX_KEYWORDS;

  const add = (item: Keyword) => {
    if (has(item.label) || full) return;
    onChange([...value, item]);
  };

  const addCustom = () => {
    const label = custom.trim();
    if (!label || full || has(label)) return;

    add({
      label,
      icon: Sparkles,
      tone: customTones[value.length % customTones.length] ?? 'orange',
    });

    setCustom('');
  };

  const suggestions = keywordSuggestions.filter(
    (keyword) => !has(keyword.label)
  );

  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Selected keywords">
          {value.map((item) => {
            const Icon = item.icon;

            return (
              <li
                key={item.label}
                className={`flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 text-xs font-semibold ${toneClass[item.tone]}`}
              >
                <Icon size={12} />
                {item.label}

                <button
                  type="button"
                  onClick={() =>
                    onChange(value.filter((k) => k.label !== item.label))
                  }
                  aria-label={`Remove ${item.label}`}
                  className="flex h-5 w-5 items-center justify-center rounded-full transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-current"
                >
                  <X size={12} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {suggestions.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-medium text-foreground/60">
            {value.length === 0
              ? 'Tap a few that fit you'
              : 'More you can add'}
          </p>

          <ul className="flex flex-wrap gap-2">
            {suggestions.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => add(item)}
                    disabled={full}
                    className="flex items-center gap-1.5 rounded-full border border-dashed border-accent bg-white px-3 py-1.5 text-xs font-semibold text-foreground/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Plus size={12} />
                    <Icon size={12} />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex gap-2">
        <label htmlFor="custom-keyword" className="sr-only">
          Add your own keyword
        </label>

        <input
          id="custom-keyword"
          type="text"
          value={custom}
          maxLength={24}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addCustom();
            }
          }}
          placeholder="Or type your own skill"
          className="min-w-0 flex-1 rounded-full border border-accent bg-white px-4 py-2 text-xs text-foreground placeholder:text-foreground/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        <button
          type="button"
          onClick={addCustom}
          disabled={!custom.trim() || full || has(custom.trim())}
          className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus size={12} />
          Add
        </button>
      </div>
    </div>
  );
}

/* ---------- Profile completion ---------- */

function ProfileCompletion({
  name,
  draft,
  onChange,
  onSave,
  onCancel,
  canCancel,
  dirty,
  saving,
}: {
  name: string;
  draft: ProfileDetails;
  onChange: (next: ProfileDetails) => void;
  onSave: () => void;
  onCancel: () => void;
  canCancel: boolean;
  dirty: boolean;
  saving: boolean;
}) {
  const steps = completionSteps(draft);
  const doneCount = steps.filter((step) => step.done).length;
  const percent = percentOf(draft);
  const nextStep = steps.find((step) => !step.done);
  const complete = !nextStep;

  const toggleLanguage = (language: string) =>
    onChange({
      ...draft,
      languages: draft.languages.includes(language)
        ? draft.languages.filter((item) => item !== language)
        : [...draft.languages, language],
    });

  const fieldBox = (done: boolean) =>
    `rounded-2xl px-4 py-4 transition-colors ${
      done ? 'bg-green-50/60' : 'bg-background'
    }`;

  const fieldLabel =
    'flex items-center gap-1.5 text-xs font-semibold text-foreground';

  const inputClass =
    'mt-2.5 w-full rounded-xl border border-accent bg-white px-3 py-2.5 text-sm font-semibold text-foreground placeholder:font-normal placeholder:text-foreground/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  const DoneMark = ({ done }: { done: boolean }) =>
    done ? (
      <CircleCheck
        size={14}
        className="ml-auto text-green-600"
        aria-label="Done"
      />
    ) : null;

  return (
    <section
      id="profile-completion"
      aria-labelledby="completion-heading"
      className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6"
    >
      {/* Header with ring + next step */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <ProgressRing percent={percent}>
          <span className="text-lg font-extrabold text-foreground">
            {percent}%
          </span>
        </ProgressRing>

        <div className="min-w-0 flex-1">
          <h2
            id="completion-heading"
            className="flex items-center gap-2 text-base font-bold text-foreground"
          >
            {complete ? (
              <UserCheck size={17} className="text-green-600" />
            ) : (
              <Rocket size={17} className="text-primary" />
            )}
            {complete ? 'Your profile is gig-ready' : 'Get gig-ready'}
          </h2>

          <p className="mt-1 text-xs text-foreground/70">
            {complete
              ? 'Posters can now find you by stream, language and skill.'
              : `${levelLabel(percent)}. Posters search by stream, language and skill, so each detail makes you easier to find.`}
          </p>

          <ul
            aria-label="Profile steps"
            className="mt-3 flex flex-wrap gap-2"
          >
            {steps.map((step) => (
              <li key={step.id}>
                {step.done ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                    <CircleCheck size={13} />
                    {step.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => focusTarget(step.target)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      step.id === nextStep?.id
                        ? 'bg-primary text-white shadow-sm shadow-primary/30'
                        : 'bg-background text-foreground/70 hover:text-primary'
                    }`}
                  >
                    <Circle size={13} />
                    {step.label}
                    <span className="opacity-80">+25%</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <span className="self-start rounded-full bg-accent/50 px-3 py-1.5 text-xs font-semibold text-primary">
          {doneCount} of {steps.length} done
        </span>
      </div>

      {/* Form + live preview */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className={fieldBox(draft.stream !== '')}>
            <label htmlFor="stream" className={fieldLabel}>
              <BookOpen size={13} className="text-primary" />
              Stream
              <DoneMark done={draft.stream !== ''} />
            </label>

            <select
              id="stream"
              value={draft.stream}
              onChange={(event) =>
                onChange({ ...draft, stream: event.target.value })
              }
              className={inputClass}
            >
              <option value="">Select your stream</option>
              {streams.map((stream) => (
                <option key={stream} value={stream}>
                  {stream}
                </option>
              ))}
            </select>
          </div>

          <div className={fieldBox(draft.campus.trim() !== '')}>
            <label htmlFor="campus" className={fieldLabel}>
              <Building2 size={13} className="text-primary" />
              Campus
              <DoneMark done={draft.campus.trim() !== ''} />
            </label>

            <input
              id="campus"
              type="text"
              value={draft.campus}
              maxLength={100}
              onChange={(event) =>
                onChange({ ...draft, campus: event.target.value })
              }
              placeholder="For example, Main block"
              className={inputClass}
            />
          </div>

          <div
            className={`${fieldBox(draft.languages.length > 0)} sm:col-span-2`}
          >
            <p id="languages-label" className={fieldLabel}>
              <Languages size={13} className="text-primary" />
              Languages you can work in
              <DoneMark done={draft.languages.length > 0} />
            </p>

            <ul
              id="field-languages"
              aria-labelledby="languages-label"
              className="mt-3 flex flex-wrap gap-2"
            >
              {languageOptions.map((language) => {
                const selected = draft.languages.includes(language);

                return (
                  <li key={language}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleLanguage(language)}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        selected
                          ? 'bg-primary text-white shadow-sm shadow-primary/30'
                          : 'bg-white text-foreground/70 ring-1 ring-accent hover:text-primary hover:ring-primary'
                      }`}
                    >
                      {selected && <Check size={12} />}
                      {language}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            className={`${fieldBox(draft.keywords.length > 0)} sm:col-span-2`}
          >
            <p className={`${fieldLabel} mb-3`}>
              <Sparkles size={13} className="text-primary" />
              Keywords
              <span className="font-medium text-foreground/50">
                {draft.keywords.length} / {MAX_KEYWORDS}
              </span>
              <DoneMark done={draft.keywords.length > 0} />
            </p>

            <KeywordPicker
              value={draft.keywords}
              onChange={(keywords) => onChange({ ...draft, keywords })}
            />
          </div>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <PosterPreview name={name} draft={draft} />
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="sticky bottom-3 z-10 mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 py-2.5 shadow-md ring-1 ring-accent/60 backdrop-blur">
        <p className="px-1 text-xs font-medium text-foreground/70" aria-live="polite">
          {saving
            ? 'Saving your profile'
            : dirty
              ? 'You have unsaved changes'
              : complete
                ? 'All changes saved'
                : nextStep
                  ? `Next: add your ${nextStep.label.toLowerCase()}`
                  : ''}
        </p>

        <div className="flex items-center gap-2">
          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-full px-4 py-2.5 text-xs font-bold text-foreground/70 transition-colors hover:bg-background disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={onSave}
            disabled={saving || !dirty}
            className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-primary/30 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Check size={13} />
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */

export default function GigsProfilePage() {
  const { data: profile, isLoading, isError, refetch } = useProfile.get();

  const updateProfile = useProfile.update();

  const [saved, setSaved] = useState<ProfileDetails>(emptyDetails);
  const [draft, setDraft] = useState<ProfileDetails>(emptyDetails);
  const [formOpen, setFormOpen] = useState(true);
  const [tab, setTab] = useState<'gigs' | 'reviews'>('gigs');
  const [toast, setToast] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!profile) return;

    const details = toProfileDetails(profile);

    setSaved(details);
    setDraft(details);
    setFormOpen(!completionSteps(details).every((step) => step.done));
  }, [profile]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!celebrate) return;
    const timer = window.setTimeout(() => setCelebrate(false), 6000);
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  const savedPercent = percentOf(saved);
  const savedComplete = savedPercent === 100;
  const dirty = signature(draft) !== signature(saved);

  useEffect(() => {
    if (!formOpen || !dirty) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [formOpen, dirty]);

  const openForm = (target?: string) => {
    setDraft(saved);
    setFormOpen(true);

    requestAnimationFrame(() => {
      if (target) {
        focusTarget(target);
        return;
      }

      document.getElementById('profile-completion')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  };

  const saveForm = async () => {
    const wasComplete = savedComplete;

    try {
      const updatedProfile = await updateProfile.mutateAsync(
        toProfileRequest(draft)
      );
      const updatedDetails = toProfileDetails(updatedProfile);
      const nowComplete = percentOf(updatedDetails) === 100;

      setSaved(updatedDetails);
      setDraft(updatedDetails);
      setFormOpen(!nowComplete);

      if (nowComplete && !wasComplete) {
        setCelebrate(true);
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      } else {
        setToast('Profile saved');
      }
    } catch {
      // Mutation error is displayed below the form.
    }
  };

  const cancelForm = () => {
    setDraft(saved);
    setFormOpen(false);
  };

  /* ---------- Loading and error states ---------- */

  if (isLoading) {
    return <PageLoader />;
  }

  if (isError || !profile) {
    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-background/95 px-4"
      >
        <p className="text-sm font-semibold text-foreground">
          Unable to load your profile.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Try again
        </button>
      </div>
    );
  }

  const name = profile.user.name ?? 'Student';
  const averageRating = profile.averageRating ?? 0;
  const gigsCompleted = profile.gigsCompleted ?? 0;
  const earnedTotal = profile.earnedTotal ?? 0;
  const onTimePercent = profile.onTimePercent ?? 100;
  const ratedByCount = profile.ratedByCount ?? 0;

  const missingSteps = completionSteps(saved).filter((step) => !step.done);

  const skillColors = [
    'bg-red-50 text-red-500',
    'bg-green-50 text-green-600',
    'bg-purple-50 text-purple-500',
    'bg-blue-50 text-blue-500',
    'bg-amber-50 text-amber-600',
  ];

  const addPrompt = (step: Step | undefined, label: string) =>
    step && !step.done ? (
      <button
        type="button"
        onClick={() => openForm(step.target)}
        className="flex items-center gap-1 text-sm font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Plus size={13} />
        {label}
      </button>
    ) : null;

  const stepById = (id: Step['id']) =>
    completionSteps(saved).find((step) => step.id === id);

  return (
    <div className="min-h-full bg-background/95 px-4 py-6 sm:px-6 lg:px-8">
      {celebrate && <Confetti />}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <CircleCheck size={14} className="text-green-400" />
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-5xl space-y-5">
        {/* Heading */}

        <div className="space-y-1 pb-1">
          <div className="mb-2 flex items-center gap-2 text-primary">
            <User size={16} />
            <span className="text-xs font-semibold">{name}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Gig profile
          </h1>

          <p className="text-sm text-foreground/70">
            What I do, how I work and what I have delivered this term.
          </p>
        </div>

        {/* Celebration banner */}

        {celebrate && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-[28px] bg-green-50 px-5 py-4 ring-1 ring-green-200"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100">
              <PartyPopper size={20} className="text-green-600" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-green-800">
                You are gig-ready
              </p>
              <p className="mt-0.5 text-xs text-green-700">
                Your profile is complete. Posters can now find you by stream,
                language and skill.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCelebrate(false)}
              aria-label="Dismiss"
              className="flex h-7 w-7 items-center justify-center rounded-full text-green-700 hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-green-700"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Profile banner */}

        <section
          aria-label="Profile summary"
          className="relative overflow-hidden rounded-[28px] bg-white shadow-sm ring-1 ring-accent/60"
        >
          <div className="relative h-44 overflow-hidden bg-gradient-to-br from-primary to-primary-dark">
            <div
              aria-hidden
              className="absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10"
            />
            <div
              aria-hidden
              className="absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-white/10"
            />
            <div
              aria-hidden
              className="absolute right-10 top-5 hidden h-20 w-20 bg-[radial-gradient(circle,rgba(255,255,255,0.45)_1.4px,transparent_1.8px)] bg-[size:12px_12px] md:block"
            />
            <div
              aria-hidden
              className="absolute left-8 top-7 h-12 w-12 rotate-12 rounded-xl bg-white/20"
            />
            <div
              aria-hidden
              className="absolute left-1/4 top-10 h-0 w-0 border-x-[10px] border-b-[16px] border-x-transparent border-b-white/20"
            />

            {!savedComplete && (
              <button
                type="button"
                onClick={() => openForm()}
                className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-3.5 text-xs font-bold text-primary shadow-sm transition-transform hover:scale-[1.03] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ProgressRing percent={savedPercent} size={28} stroke={4} />
                Profile {savedPercent}% · Finish setup
              </button>
            )}
          </div>

          <div className="relative flex flex-col gap-5 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
            <div className="flex min-w-0 items-start gap-5">
              <span
                aria-hidden
                className="-mt-5 flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-rose-200 text-3xl font-bold text-foreground ring-4 ring-white"
              >
                {name.charAt(0).toUpperCase()}
              </span>

              <div className="min-w-0 pt-5">
                <h2 className="truncate text-xl font-bold text-foreground">
                  {name}
                </h2>

                <p className="mt-1 flex items-center gap-1.5 text-sm text-foreground/70">
                  <GraduationCap size={15} className="text-primary" />
                  {saved.stream ? (
                    saved.stream
                  ) : (
                    <button
                      type="button"
                      onClick={() => openForm('#stream')}
                      className="ml-1 text-xs font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      Add stream
                    </button>
                  )}
                </p>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <li
                      key={skill}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${
                        skillColors[index % skillColors.length]
                      }`}
                    >
                      <Code2 size={12} />
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <dl className="flex flex-wrap gap-2 sm:pb-1">
              {[
                {
                  label: 'Rating',
                  value: gigsCompleted > 0 ? averageRating.toFixed(1) : 'New',
                  icon: Star,
                  iconClass: 'fill-amber-400 text-amber-400',
                },
                {
                  label: 'Gigs',
                  value: String(gigsCompleted),
                  icon: Trophy,
                  iconClass: 'text-primary',
                },
                {
                  label: 'Earned',
                  value: formatRupees(earnedTotal),
                  icon: Coins,
                  iconClass: 'text-amber-500',
                },
              ].map(({ label, value, icon: StatIcon, iconClass }) => (
                <div
                  key={label}
                  className="flex min-w-[94px] flex-col items-center rounded-2xl bg-background px-4 py-3"
                >
                  <dd className="text-xl font-extrabold leading-tight text-foreground">
                    {value}
                  </dd>

                  <dt className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground/70">
                    <StatIcon size={12} className={iconClass} />
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Profile completion form */}

        {formOpen && (
          <ProfileCompletion
            name={name}
            draft={draft}
            onChange={setDraft}
            onSave={saveForm}
            onCancel={cancelForm}
            canCancel={savedComplete}
            dirty={dirty}
            saving={updateProfile.isPending}
          />
        )}

        {updateProfile.isError && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-600"
          >
            {updateProfile.error.message ||
              'Unable to update your profile. Please try again.'}
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left column */}

          <div className="space-y-5">
            {/* About me */}

            <section
              aria-labelledby="about-heading"
              className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2
                  id="about-heading"
                  className="flex items-center gap-2 text-sm font-bold text-foreground"
                >
                  <User size={16} className="text-primary" />
                  About me
                </h2>

                {!formOpen && (
                  <button
                    type="button"
                    onClick={() => openForm()}
                    className="flex items-center gap-1.5 rounded-full bg-accent/50 px-3 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Pencil size={11} />
                    Edit
                  </button>
                )}
              </div>

              <h3 className="mb-3 text-xs font-semibold text-foreground/70">
                Keywords
              </h3>

              {saved.keywords.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {saved.keywords.map((item) => (
                    <Chip key={item.label} item={item} />
                  ))}
                </ul>
              ) : (
                <button
                  type="button"
                  onClick={() => openForm('#custom-keyword')}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-accent bg-background px-4 py-5 text-xs font-semibold text-foreground/70 transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Sparkles size={14} />
                  Add keywords so posters can find you
                </button>
              )}

              <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-background px-4 py-3.5">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/70">
                    <Languages size={12} className="text-primary" />
                    Languages
                  </dt>

                  <dd className="mt-1.5 text-sm font-bold text-foreground">
                    {saved.languages.length > 0
                      ? saved.languages.join(', ')
                      : addPrompt(stepById('languages'), 'Add languages')}
                  </dd>
                </div>

                <div className="rounded-2xl bg-background px-4 py-3.5">
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/70">
                    <Building2 size={12} className="text-primary" />
                    Campus
                  </dt>

                  <dd className="mt-1.5 text-sm font-bold text-foreground">
                    {saved.campus || addPrompt(stepById('campus'), 'Add campus')}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Work history */}

            <section
              aria-labelledby="work-heading"
              className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="work-heading"
                  className="flex items-center gap-2 text-sm font-bold text-foreground"
                >
                  <Briefcase size={16} className="text-primary" />
                  Work history
                </h2>

                <div
                  role="tablist"
                  aria-label="Work history"
                  className="flex rounded-full bg-background p-1"
                >
                  {(
                    [
                      ['gigs', 'Completed gigs'],
                      ['reviews', 'Reviews'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      role="tab"
                      type="button"
                      aria-selected={tab === id}
                      onClick={() => setTab(id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                        tab === id
                          ? 'bg-primary text-white shadow-sm shadow-primary/30'
                          : 'text-foreground/70 hover:text-foreground'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {!savedComplete ? (
                <div
                  role="tabpanel"
                  className="rounded-2xl border border-dashed border-accent bg-background px-4 py-8 text-center"
                >
                  <Lock size={24} className="mx-auto text-primary" />

                  <p className="mt-3 text-sm font-semibold text-foreground">
                    Finish your profile to start building a track record
                  </p>

                  <p className="mt-1 text-xs text-foreground/70">
                    {missingSteps.length === 1
                      ? `One detail left: ${missingSteps[0]?.label.toLowerCase() ?? 'detail'}.`
                      : `${missingSteps.length} details left: ${missingSteps
                          .map((step) => step.label.toLowerCase())
                          .join(', ')}.`}
                  </p>

                  <button
                    type="button"
                    onClick={() => openForm(missingSteps[0]?.target)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm shadow-primary/30 hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Rocket size={13} />
                    Continue setup
                  </button>
                </div>
              ) : tab === 'gigs' ? (
                <div
                  role="tabpanel"
                  className="rounded-2xl border border-dashed border-accent bg-background px-4 py-8 text-center"
                >
                  <Briefcase size={24} className="mx-auto text-foreground/40" />

                  <p className="mt-3 text-sm font-semibold text-foreground">
                    No completed gigs to display
                  </p>

                  <p className="mt-1 text-xs text-foreground/60">
                    Your completed work will appear here.
                  </p>
                </div>
              ) : (
                <div
                  role="tabpanel"
                  className="rounded-2xl border border-dashed border-accent bg-background px-4 py-8 text-center"
                >
                  <MessageSquareQuote
                    size={24}
                    className="mx-auto text-foreground/40"
                  />

                  <p className="mt-3 text-sm font-semibold text-foreground">
                    No reviews yet
                  </p>

                  <p className="mt-1 text-xs text-foreground/60">
                    Reviews from people you work with will appear here.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Right column */}

          <aside
            aria-labelledby="term-heading"
            className="lg:sticky lg:top-6 lg:self-start"
          >
            <section className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-accent/60 sm:p-6">
              <h2
                id="term-heading"
                className="mb-4 flex items-center gap-2 text-sm font-bold text-foreground"
              >
                <BarChart3 size={16} className="text-primary" />
                This term
              </h2>

              <ul className="space-y-3">
                <TermStat
                  icon={CircleCheck}
                  iconClass="text-orange-500"
                  tileClass="bg-orange-50"
                  title={`${gigsCompleted} gigs completed`}
                  sub={
                    gigsCompleted > 0
                      ? `${onTimePercent}% approved on time`
                      : 'Your first gig starts the count'
                  }
                />

                <TermStat
                  icon={Star}
                  iconClass="fill-amber-400 text-amber-400"
                  tileClass="bg-amber-50"
                  title={
                    ratedByCount > 0
                      ? `${averageRating.toFixed(1)} average rating`
                      : 'No ratings yet'
                  }
                  sub={
                    ratedByCount > 0
                      ? `From ${ratedByCount} posters`
                      : 'Ratings appear after your first gig'
                  }
                />

                <TermStat
                  icon={Wallet}
                  iconClass="text-green-600"
                  tileClass="bg-green-50"
                  title={`${formatRupees(earnedTotal)} earned`}
                  sub="Total earnings"
                />
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
