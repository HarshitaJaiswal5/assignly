'use client';

import { useState } from 'react';

import {
  Check,
  Puzzle,
  Wallet,
  CalendarDays,
  Rocket,
  FileText,
  Heading,
  AlignLeft,
  Lightbulb,
  Coins,
  Users,
  Eye,
  Clock,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Paperclip,
  Upload,
  X,
  Pencil,
  ListChecks,
  Code,
  AppWindow,
  Coffee,
  Terminal,
  Database,
  Palette,
  PenTool,
  IndianRupee,
  type LucideIcon,
} from 'lucide-react';
import type {
  CreateAssignmentPayload,
  UploadAssignmentFiles,
} from '@/types/uploadAssignments.types';

/* ---------- Types ---------- */

type Step = 0 | 1 | 2 | 3 | 4;

type GigForm = {
  title: string;
  category: string;
  description: string;
  amount: number;
  dueDate: string;
  dueTime: string;
  location: string;
  instructions: string; // optional
  questionsFile: File | null; // optional, PDF
  referenceFile: File | null; // optional, to copy / take ideas from
};

type Errors = Partial<Record<keyof GigForm, string>>;

type FileKey = 'questionsFile' | 'referenceFile';

const INITIAL_FORM: GigForm = {
  title: '',
  category: '',
  description: '',
  amount: 0,
  dueDate: '',
  dueTime: '',
  location: '',
  instructions: '',
  questionsFile: null,
  referenceFile: null,
};

const MAX_FILE_MB = 10;

/* ---------- Config ---------- */

type StepMeta = { label: string; icon: LucideIcon; heading: string };

const STEP_META: readonly [StepMeta, StepMeta, StepMeta, StepMeta, StepMeta] = [
  { label: 'Details', icon: FileText, heading: 'Describe your task' },
  { label: 'Skills', icon: Puzzle, heading: 'What skills does it need?' },
  { label: 'Reward', icon: Wallet, heading: 'Set the reward' },
  { label: 'Deadline', icon: CalendarDays, heading: 'When and where?' },
  { label: 'Publish', icon: Rocket, heading: 'Review and publish' },
];

const LAST_STEP: Step = 4;

const CATEGORIES: { label: string; icon: LucideIcon; iconClass: string }[] = [
  { label: 'DSA', icon: Code, iconClass: 'text-primary' },
  { label: 'Web', icon: AppWindow, iconClass: 'text-blue-500' },
  { label: 'Java', icon: Coffee, iconClass: 'text-amber-600' },
  { label: 'Python', icon: Terminal, iconClass: 'text-green-600' },
  { label: 'Database', icon: Database, iconClass: 'text-purple-500' },
  { label: 'Design', icon: Palette, iconClass: 'text-pink-500' },
  { label: 'Writing', icon: PenTool, iconClass: 'text-primary' },
];

/* ---------- Helpers ---------- */

const pad = (n: number) => String(n).padStart(2, '0');

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const nowHHMM = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDate = (iso: string) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      })
    : '';

const formatTime = (hhmm: string) =>
  hhmm
    ? new Date(`1970-01-01T${hhmm}:00`).toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const joinList = (items: string[]) =>
  items.length <= 1
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/* ---------- Validation (per step) ---------- */

const validate = (step: Step, f: GigForm): Errors => {
  const e: Errors = {};

  if (step === 0) {
    if (f.title.trim().length < 3) {
      e.title = 'Add a title with at least 3 characters';
    }
    if (f.description.trim().length < 10) {
      e.description = 'Describe the task in at least 10 characters';
    }
  }

  if (step === 1 && !f.category) {
    e.category = 'Pick the skill this task needs';
  }

  if (step === 2 && !(f.amount > 0)) {
    e.amount = 'Enter a reward above ₹0';
  }

  if (step === 3) {
    if (!f.dueDate) {
      e.dueDate = 'Pick a due date';
    } else if (f.dueDate < todayISO()) {
      e.dueDate = 'This date has already passed';
    }

    if (!f.dueTime) {
      e.dueTime = 'Pick a due time';
    } else if (f.dueDate === todayISO() && f.dueTime <= nowHHMM()) {
      e.dueTime = 'This time has already passed';
    }

    if (!f.location.trim()) {
      e.location = 'Add where this happens, or say Online';
    }
  }

  return e;
};

const hasErrors = (e: Errors) => Object.keys(e).length > 0;

/* ---------- Small shared pieces ---------- */

const fieldClass = (error?: string) =>
  `w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs font-medium text-foreground outline-none transition placeholder:text-foreground/40 focus:ring-2 ${
    error
      ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
      : 'border-accent/70 focus:border-primary/50 focus:ring-primary/20'
  }`;

function SectionTitle({
  icon: Icon,
  title,
  bg,
  color,
}: {
  icon: LucideIcon;
  title: string;
  bg: string;
  color: string;
}) {
  return (
    <div className='flex items-center gap-2.5'>
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}
      >
        <Icon size={15} className={color} />
      </span>
      <h2 className='text-xs font-bold text-foreground'>{title}</h2>
    </div>
  );
}

function FieldLabel({
  htmlFor,
  icon: Icon,
  children,
  optional,
}: {
  htmlFor?: string;
  icon: LucideIcon;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className='mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-foreground'
    >
      <Icon size={12} className='text-primary' />
      {children}
      {optional && (
        <span className='font-medium text-foreground/40'>(optional)</span>
      )}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role='alert' className='mt-1.5 text-[11px] font-medium text-red-500'>
      {message}
    </p>
  );
}

function FileField({
  id,
  label,
  hint,
  accept,
  file,
  error,
  onPick,
  onClear,
}: {
  id: string;
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  error?: string;
  onPick: (file: File | undefined) => void;
  onClear: () => void;
}) {
  return (
    <div>
      <FieldLabel icon={Paperclip} optional>
        {label}
      </FieldLabel>

      {file ? (
        <div className='flex items-center gap-3 rounded-xl border border-accent/70 bg-accent/20 px-3.5 py-2.5'>
          <FileText size={16} className='shrink-0 text-primary' />

          <div className='min-w-0 flex-1'>
            <p className='truncate text-xs font-semibold text-foreground'>
              {file.name}
            </p>
            <p className='text-[10px] text-foreground/50'>
              {formatSize(file.size)}
            </p>
          </div>

          <button
            type='button'
            onClick={onClear}
            aria-label={`Remove ${label}`}
            className='rounded-full p-1 text-foreground/50 transition hover:bg-white hover:text-primary'
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed bg-white px-3.5 py-3 transition focus-within:ring-2 focus-within:ring-primary/20 hover:border-primary/50 ${
            error ? 'border-red-400' : 'border-accent/70'
          }`}
        >
          <Upload size={15} className='shrink-0 text-primary' />

          <span className='text-xs font-medium text-foreground/60'>{hint}</span>

          <input
            id={id}
            type='file'
            accept={accept}
            className='sr-only'
            onChange={(e) => {
              const picked = e.target.files?.[0];
              e.target.value = '';
              onPick(picked);
            }}
          />
        </label>
      )}

      <FieldError message={error} />
    </div>
  );
}

function ReviewRow({
  label,
  value,
  onEdit,
}: {
  label: string;
  value: string;
  onEdit: () => void;
}) {
  return (
    <div className='flex items-start justify-between gap-4 py-3'>
      <div className='min-w-0'>
        <dt className='text-[10px] font-bold text-foreground/50'>{label}</dt>
        <dd className='mt-0.5 break-words text-xs font-semibold text-foreground'>
          {value}
        </dd>
      </div>

      <button
        type='button'
        onClick={onEdit}
        aria-label={`Edit ${label}`}
        className='mt-1 shrink-0 rounded-full p-1.5 text-primary transition hover:bg-accent/60'
      >
        <Pencil size={12} />
      </button>
    </div>
  );
}

export interface UploadAssignmentFormProps {
  onSubmit: (
    data: CreateAssignmentPayload,
    files: UploadAssignmentFiles
  ) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

/* ---------- Page ---------- */

export default function UploadGigForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: UploadAssignmentFormProps) {
  const [form, setForm] = useState<GigForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<Step>(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const category = CATEGORIES.find((c) => c.label === form.category) ?? null;
  const PreviewIcon = category?.icon ?? FileText;

  const update = <K extends keyof GigForm>(key: K, value: GigForm[K]) => {
    setSubmitError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const pickFile = (key: FileKey, file: File | undefined) => {
    if (!file) return;

    const referenceExtensions = [
      '.pdf',
      '.png',
      '.jpg',
      '.jpeg',
      '.webp',
      '.doc',
      '.docx',
      '.zip',
    ];
    const fileName = file.name.toLowerCase();
    const validReferenceType =
      file.type.startsWith('image/') ||
      file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed' ||
      referenceExtensions.some((extension) => fileName.endsWith(extension));

    if (key === 'questionsFile' && file.type !== 'application/pdf') {
      setErrors((prev) => ({
        ...prev,
        [key]: 'Upload the questions as a PDF',
      }));
      return;
    }

    if (key === 'referenceFile' && !validReferenceType) {
      setErrors((prev) => ({
        ...prev,
        [key]: 'Upload a PDF, image, Word document or ZIP file',
      }));
      return;
    }

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [key]: `File is larger than ${MAX_FILE_MB} MB`,
      }));
      return;
    }

    update(key, file);
  };

  /* ---------- Step navigation ---------- */

  const goNext = () => {
    if (isSubmitting) return;
    const found = validate(step, form);

    if (hasErrors(found)) {
      setErrors(found);
      return;
    }

    setErrors({});

    if (step < LAST_STEP) {
      setStep((step + 1) as Step);
    }
  };

  const goBack = () => {
    if (isSubmitting) return;
    setErrors({});

    if (step === 0) {
      onCancel();
      return;
    }

    setStep((prev) => (prev - 1) as Step);
  };

  const jumpTo = (target: Step) => {
    if (isSubmitting || target >= step) return;
    setErrors({});
    setStep(target);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Revalidate every step before publishing, even if the user edited data
    // after visiting a previous step.
    const allErrors: Errors = {};
    const stepsToValidate: Step[] = [0, 1, 2, 3];

    for (const currentStep of stepsToValidate) {
      Object.assign(allErrors, validate(currentStep, form));
    }

    if (hasErrors(allErrors)) {
      setErrors(allErrors);
      const firstInvalidStep = stepsToValidate.find((currentStep) =>
        hasErrors(validate(currentStep, form))
      );

      if (firstInvalidStep !== undefined) setStep(firstInvalidStep);
      return;
    }

    const deliveryDate = new Date(`${form.dueDate}T${form.dueTime}`);

    if (Number.isNaN(deliveryDate.getTime())) {
      setErrors({ dueDate: 'Please enter a valid delivery date and time' });
      setStep(3);
      return;
    }

    const payload: CreateAssignmentPayload = {
      title: form.title.trim(),
      description: form.description.trim(),
      subject: [form.category],
      amount: Number(form.amount),
      deliveryDate: deliveryDate.toISOString(),
      deliveryAddress: form.location.trim(),
      ...(form.instructions.trim() && {
        instructions: form.instructions.trim(),
      }),
    };

    setSubmitError(null);

    try {
      await onSubmit(payload, {
        questionsFile: form.questionsFile,
        referenceFile: form.referenceFile,
      });
    } catch (error) {
      console.error('Failed to create assignment:', error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while publishing your gig. Please try again.'
      );
    }
  };

  const missingSteps = ([0, 1, 2, 3] as const)
    .filter((s) => hasErrors(validate(s, form)))
    .map((s) => STEP_META[s].label);

  const connectorClass = (i: number) => {
    if (i < step) return 'bg-green-500';
    if (i === step) {
      return 'bg-[linear-gradient(to_right,var(--color-primary,#f45124)_50%,rgba(244,81,36,0.18)_50%)]';
    }
    return 'bg-primary/15';
  };

  const dueText = [formatDate(form.dueDate), formatTime(form.dueTime)]
    .filter(Boolean)
    .join(', ');

  const heading = STEP_META[step].heading;

  return (
    <div className='min-h-full bg-background/95 px-4 py-6 sm:px-6 lg:px-8'>
      <form onSubmit={handleSubmit} noValidate className='mx-auto max-w-5xl'>
        {/* ============ Stepper ============ */}

        <nav
          aria-label='Progress'
          className='rounded-3xl bg-white px-4 py-4 shadow-sm ring-1 ring-accent/60 sm:px-8'
        >
          <ol className='flex items-start'>
            {STEP_META.map(({ label, icon: Icon }, i) => {
              const done = i < step;
              const current = i === step;

              return (
                <li
                  key={label}
                  aria-current={current ? 'step' : undefined}
                  className={`flex items-start ${
                    i < STEP_META.length - 1 ? 'flex-1' : ''
                  }`}
                >
                  <button
                    type='button'
                    disabled={!done || isSubmitting}
                    onClick={() => jumpTo(i as Step)}
                    className='flex w-12 flex-col items-center gap-1.5 disabled:cursor-default'
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        done
                          ? 'bg-green-500 text-white'
                          : current
                            ? 'bg-primary text-white ring-4 ring-primary/20'
                            : 'bg-accent/60 text-primary'
                      }`}
                    >
                      {done ? (
                        <Check size={16} strokeWidth={3} />
                      ) : (
                        <Icon size={15} />
                      )}
                    </span>

                    <span
                      className={`text-[10px] ${
                        current
                          ? 'font-bold text-primary'
                          : 'font-semibold text-foreground/60'
                      }`}
                    >
                      {label}
                    </span>
                  </button>

                  {i < STEP_META.length - 1 && (
                    <span
                      aria-hidden
                      className={`mx-2 mt-[17px] h-[3px] flex-1 rounded-full ${connectorClass(
                        i
                      )}`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className='mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.9fr_1fr]'>
          {/* ================= Left column ================= */}

          <div className='space-y-4'>
            {/* Hero */}

            <section className='relative overflow-hidden rounded-3xl bg-accent/40 px-6 py-6'>
              <div
                aria-hidden
                className='absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/70'
              />

              <div className='relative flex items-center gap-4'>
                <span className='flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm'>
                  <svg
                    viewBox='0 0 64 64'
                    className='h-full w-full'
                    aria-hidden
                  >
                    <circle cx='32' cy='24' r='11' fill='#7a4a32' />
                    <path
                      d='M21 22c1-9 21-9 22 0-4-4-18-4-22 0z'
                      fill='#2a1a14'
                    />
                    <path
                      d='M12 64c0-14 9-24 20-24s20 10 20 24z'
                      fill='#f45124'
                    />
                    <rect
                      x='40'
                      y='38'
                      width='14'
                      height='17'
                      rx='2'
                      fill='#fff'
                      stroke='#2a1a14'
                      strokeWidth='1.5'
                    />
                  </svg>
                </span>

                <div>
                  <h1 className='text-lg font-extrabold tracking-tight text-foreground'>
                    {heading}
                  </h1>

                  <p className='mt-1 flex items-center gap-1.5 text-[11px] font-medium text-foreground/60'>
                    <Clock size={11} className='text-primary' />
                    Step {step + 1} of {STEP_META.length}
                  </p>
                </div>
              </div>
            </section>

            {/* ---------- Step 0: Details ---------- */}

            {step === 0 && (
              <>
                <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                  <SectionTitle
                    icon={FileText}
                    title='Basics'
                    bg='bg-accent/60'
                    color='text-primary'
                  />

                  <div className='mt-5 space-y-4'>
                    <div>
                      <FieldLabel htmlFor='title' icon={Heading}>
                        Title
                      </FieldLabel>

                      <input
                        id='title'
                        type='text'
                        value={form.title}
                        onChange={(e) => update('title', e.target.value)}
                        placeholder='e.g. Graph problems tutoring'
                        maxLength={80}
                        aria-invalid={!!errors.title}
                        className={fieldClass(errors.title)}
                      />
                      <FieldError message={errors.title} />
                    </div>

                    <div>
                      <FieldLabel htmlFor='description' icon={AlignLeft}>
                        Description
                      </FieldLabel>

                      <textarea
                        id='description'
                        value={form.description}
                        onChange={(e) => update('description', e.target.value)}
                        placeholder='What needs to be done?'
                        rows={4}
                        aria-invalid={!!errors.description}
                        className={`${fieldClass(errors.description)} resize-y`}
                      />
                      <FieldError message={errors.description} />

                      <p className='mt-2 flex items-center gap-1.5 text-[10px] font-medium text-foreground/50'>
                        <Lightbulb size={11} className='text-amber-500' />
                        Clear tasks get 3x more applicants
                      </p>
                    </div>
                  </div>
                </section>

                <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                  <SectionTitle
                    icon={Paperclip}
                    title='Instructions and files'
                    bg='bg-blue-50'
                    color='text-blue-500'
                  />

                  <div className='mt-5 space-y-4'>
                    <div>
                      <FieldLabel
                        htmlFor='instructions'
                        icon={ListChecks}
                        optional
                      >
                        Instructions
                      </FieldLabel>

                      <textarea
                        id='instructions'
                        value={form.instructions}
                        onChange={(e) => update('instructions', e.target.value)}
                        placeholder='Format, tools to use, or anything else the applicant should know'
                        rows={3}
                        className={`${fieldClass()} resize-y`}
                      />
                    </div>

                    <FileField
                      id='questionsFile'
                      label='Questions (PDF)'
                      hint='Upload the questions as a PDF'
                      accept='application/pdf'
                      file={form.questionsFile}
                      error={errors.questionsFile}
                      onPick={(f) => pickFile('questionsFile', f)}
                      onClear={() => update('questionsFile', null)}
                    />

                    <FileField
                      id='referenceFile'
                      label='Reference'
                      hint='Upload something to copy or take ideas from'
                      accept='application/pdf,image/*,.doc,.docx,.zip'
                      file={form.referenceFile}
                      error={errors.referenceFile}
                      onPick={(f) => pickFile('referenceFile', f)}
                      onClear={() => update('referenceFile', null)}
                    />

                    <p className='text-[10px] font-medium text-foreground/50'>
                      Files can be up to {MAX_FILE_MB} MB each.
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* ---------- Step 1: Skills ---------- */}

            {step === 1 && (
              <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                <SectionTitle
                  icon={Puzzle}
                  title='Skills needed'
                  bg='bg-purple-50'
                  color='text-purple-500'
                />

                <div
                  role='radiogroup'
                  aria-label='Skills needed'
                  className='mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-7'
                >
                  {CATEGORIES.map(({ label, icon: Icon, iconClass }) => {
                    const selected = form.category === label;

                    return (
                      <button
                        key={label}
                        type='button'
                        role='radio'
                        aria-checked={selected}
                        onClick={() => update('category', label)}
                        className={`flex flex-col items-center gap-2 rounded-xl border-2 bg-white px-1 py-3 text-[10px] font-bold text-foreground transition-all hover:-translate-y-0.5 ${
                          selected
                            ? 'border-primary bg-accent/30 shadow-sm shadow-primary/20'
                            : 'border-accent/60 hover:border-primary/40'
                        }`}
                      >
                        <Icon size={16} className={iconClass} />
                        {label}
                      </button>
                    );
                  })}
                </div>

                <FieldError message={errors.category} />
              </section>
            )}

            {/* ---------- Step 2: Reward ---------- */}

            {step === 2 && (
              <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                <SectionTitle
                  icon={Coins}
                  title='Reward'
                  bg='bg-amber-50'
                  color='text-amber-600'
                />

                <div className='mt-5 max-w-xs'>
                  <FieldLabel htmlFor='amount' icon={Coins}>
                    Amount
                  </FieldLabel>

                  <div className='relative'>
                    <IndianRupee
                      size={13}
                      className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary'
                    />

                    <input
                      id='amount'
                      type='number'
                      inputMode='numeric'
                      min={0}
                      value={form.amount > 0 ? form.amount : ''}
                      onChange={(e) => update('amount', Number(e.target.value))}
                      placeholder='500'
                      aria-invalid={!!errors.amount}
                      className={`${fieldClass(errors.amount)} pl-9`}
                    />
                  </div>

                  <FieldError message={errors.amount} />

                  <p className='mt-2 text-[10px] font-medium text-foreground/50'>
                    Paid to the student who completes the task.
                  </p>
                </div>
              </section>
            )}

            {/* ---------- Step 3: Deadline + location ---------- */}

            {step === 3 && (
              <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                <SectionTitle
                  icon={CalendarDays}
                  title='Deadline and location'
                  bg='bg-accent/60'
                  color='text-primary'
                />

                <div className='mt-5 space-y-4'>
                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div>
                      <FieldLabel htmlFor='dueDate' icon={CalendarDays}>
                        Due date
                      </FieldLabel>

                      <input
                        id='dueDate'
                        type='date'
                        min={todayISO()}
                        value={form.dueDate}
                        onChange={(e) => update('dueDate', e.target.value)}
                        aria-invalid={!!errors.dueDate}
                        className={fieldClass(errors.dueDate)}
                      />
                      <FieldError message={errors.dueDate} />
                    </div>

                    <div>
                      <FieldLabel htmlFor='dueTime' icon={Clock}>
                        Due time
                      </FieldLabel>

                      <input
                        id='dueTime'
                        type='time'
                        value={form.dueTime}
                        onChange={(e) => update('dueTime', e.target.value)}
                        aria-invalid={!!errors.dueTime}
                        className={fieldClass(errors.dueTime)}
                      />
                      <FieldError message={errors.dueTime} />
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor='location' icon={MapPin}>
                      Location
                    </FieldLabel>

                    <input
                      id='location'
                      type='text'
                      value={form.location}
                      onChange={(e) => update('location', e.target.value)}
                      placeholder='e.g. Library, Block B, or Online'
                      aria-invalid={!!errors.location}
                      className={fieldClass(errors.location)}
                    />
                    <FieldError message={errors.location} />
                  </div>
                </div>
              </section>
            )}

            {/* ---------- Step 4: Review ---------- */}

            {step === 4 && (
              <section className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
                <SectionTitle
                  icon={ListChecks}
                  title='Check your gig'
                  bg='bg-green-50'
                  color='text-green-600'
                />

                <dl className='mt-3 divide-y divide-accent/50'>
                  <ReviewRow
                    label='Title'
                    value={form.title.trim()}
                    onEdit={() => jumpTo(0)}
                  />
                  <ReviewRow
                    label='Description'
                    value={form.description.trim()}
                    onEdit={() => jumpTo(0)}
                  />
                  {form.instructions.trim() && (
                    <ReviewRow
                      label='Instructions'
                      value={form.instructions.trim()}
                      onEdit={() => jumpTo(0)}
                    />
                  )}
                  {form.questionsFile && (
                    <ReviewRow
                      label='Questions (PDF)'
                      value={form.questionsFile.name}
                      onEdit={() => jumpTo(0)}
                    />
                  )}
                  {form.referenceFile && (
                    <ReviewRow
                      label='Reference'
                      value={form.referenceFile.name}
                      onEdit={() => jumpTo(0)}
                    />
                  )}
                  <ReviewRow
                    label='Skill'
                    value={form.category}
                    onEdit={() => jumpTo(1)}
                  />
                  <ReviewRow
                    label='Reward'
                    value={`₹${form.amount.toLocaleString('en-IN')}`}
                    onEdit={() => jumpTo(2)}
                  />
                  <ReviewRow
                    label='Due'
                    value={dueText}
                    onEdit={() => jumpTo(3)}
                  />
                  <ReviewRow
                    label='Location'
                    value={form.location.trim()}
                    onEdit={() => jumpTo(3)}
                  />
                </dl>
              </section>
            )}

            {/* Actions */}

            {submitError && (
              <p
                role='alert'
                className='rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-600'
              >
                {submitError}
              </p>
            )}

            <div className='flex items-center justify-between pt-1'>
              <button
                type='button'
                onClick={goBack}
                disabled={isSubmitting}
                className='flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-foreground shadow-sm ring-1 ring-accent/70 transition hover:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50'
              >
                <ArrowLeft size={13} />
                Back
              </button>

              {step === LAST_STEP ? (
                <button
                  key='publish'
                  type='submit'
                  disabled={isSubmitting}
                  className='flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60'
                >
                  <Rocket size={13} />
                  {isSubmitting ? 'Publishing...' : 'Publish gig'}
                </button>
              ) : (
                <button
                  key='next'
                  type='button'
                  onClick={goNext}
                  disabled={isSubmitting}
                  className='flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60'
                >
                  Next
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>

          {/* ================= Right column ================= */}

          <aside className='space-y-3 lg:sticky lg:top-6 lg:self-start'>
            <p className='flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-foreground/50'>
              <Eye size={12} />
              LIVE PREVIEW
            </p>

            <article className='rounded-3xl bg-white p-5 shadow-sm ring-1 ring-accent/60'>
              <div className='flex items-start justify-between'>
                <span className='flex h-11 w-11 items-center justify-center rounded-xl bg-accent/50'>
                  <PreviewIcon
                    size={20}
                    className={category?.iconClass ?? 'text-primary'}
                  />
                </span>

                <span className='flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm'>
                  <Coins size={12} />₹{form.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <h3 className='mt-5 min-h-[20px] break-words text-sm font-bold text-foreground'>
                {form.title.trim() || 'Untitled gig'}
              </h3>

              <div className='mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground/50'>
                {dueText && (
                  <span className='flex items-center gap-1.5'>
                    <CalendarDays size={12} className='text-primary' />
                    {dueText}
                  </span>
                )}

                {form.location.trim() && (
                  <span className='flex items-center gap-1.5'>
                    <MapPin size={12} className='text-primary' />
                    {form.location.trim()}
                  </span>
                )}

                <span className='flex items-center gap-1.5'>
                  <Users size={12} className='text-primary' />0
                </span>
              </div>

              <div className='mt-4 flex items-center gap-2.5 border-t border-accent/50 pt-4'>
                <span className='flex h-8 w-8 items-center justify-center rounded-full bg-stone-300 text-[11px] font-bold text-foreground'>
                  Y
                </span>

                <span className='text-xs font-semibold text-foreground'>
                  You
                </span>
              </div>
            </article>

            {/* Liftoff card */}

            <div className='relative overflow-hidden rounded-2xl bg-[#2a1a14] px-4 py-4 text-white'>
              <div
                aria-hidden
                className='absolute -bottom-8 -right-6 h-24 w-24 rounded-full bg-primary/40'
              />

              <div className='relative flex items-center gap-3'>
                <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary'>
                  <Rocket size={15} />
                </span>

                <p className='max-w-[150px] text-[11px] font-bold leading-snug'>
                  {missingSteps.length > 0
                    ? `Ready for liftoff after ${joinList(missingSteps)}`
                    : 'Ready for liftoff'}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
