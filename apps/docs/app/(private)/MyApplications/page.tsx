
'use client';

import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock3,
  Coffee,
  Code2,
  Database,
  ExternalLink,
  FileText,
  Palette,
  Sparkles,
  XCircle,
  RotateCcw,
  AppWindow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type ApplicationStatus =
  | 'Pending'
  | 'Accepted'
  | 'Submitted'
  | 'Rejected'
  | 'Withdrawn';

type Application = {
  id: string;
  title: string;
  category: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  poster: string;
  initials: string;
  amount: number;
  status: ApplicationStatus;
  stage: number;
};

const initialApplications: Application[] = [
  {
    id: '1',
    title: 'Pandas data cleaning',
    category: 'Python',
    icon: Code2,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-50',
    poster: 'Meera J.',
    initials: 'MJ',
    amount: 450,
    status: 'Submitted',
    stage: 3,
  },
  {
    id: '2',
    title: 'SQL schema review',
    category: 'Database',
    icon: Database,
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-50',
    poster: 'Karan P.',
    initials: 'KP',
    amount: 700,
    status: 'Pending',
    stage: 1,
  },
  {
    id: '3',
    title: 'Java OOP assignment',
    category: 'Java',
    icon: Coffee,
    iconColor: 'text-stone-500',
    iconBg: 'bg-stone-100',
    poster: 'Rahul D.',
    initials: 'RD',
    amount: 650,
    status: 'Rejected',
    stage: 0,
  },
  {
    id: '4',
    title: 'Landing page build',
    category: 'Web',
    icon: AppWindow,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-50',
    poster: 'Arjun M.',
    initials: 'AM',
    amount: 1200,
    status: 'Withdrawn',
    stage: 0,
  },
  {
    id: '5',
    title: 'Poster design',
    category: 'Design',
    icon: Palette,
    iconColor: 'text-pink-500',
    iconBg: 'bg-pink-50',
    poster: 'Aditi S.',
    initials: 'AS',
    amount: 500,
    status: 'Pending',
    stage: 1,
  },
];

const statusStyles: Record<ApplicationStatus, string> = {
  Pending: 'bg-amber-50 text-amber-600',
  Accepted: 'bg-green-50 text-green-600',
  Submitted: 'bg-blue-50 text-blue-600',
  Rejected: 'bg-stone-100 text-stone-500',
  Withdrawn: 'bg-blue-50 text-blue-500',
};

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const icons: Record<ApplicationStatus, LucideIcon> = {
    Pending: Clock3,
    Accepted: CheckCircle2,
    Submitted: CheckCircle2,
    Rejected: XCircle,
    Withdrawn: ExternalLink,
  };

  const Icon = icons[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      <Icon size={11} />
      {status}
    </span>
  );
}

function ApplicationTimeline({
  stage,
  status,
}: {
  stage: number;
  status: ApplicationStatus;
}) {
  const steps = [
    'Applied',
    status === 'Pending' ? 'Under Review' : 'Accepted',
    'Working',
    'Submission',
  ];

  const rawStage =
    status === 'Submitted'
      ? 3
      : status === 'Accepted'
        ? 2
        : stage;

  const currentStage = Math.min(Math.max(rawStage, 0), 3);
  const progress = (currentStage / 3) * 100;

  const isUnderReview = status === 'Pending';
  const isWorking = status === 'Accepted';

  return (
    <div className='w-full border-t border-accent/50 pt-5'>
      <div className='relative px-3'>
        <div className='absolute left-[12.5%] right-[12.5%] top-[9px] h-[2px] rounded-full bg-stone-200' />

        <div
          className={`absolute left-[12.5%] top-[9px] h-[2px] rounded-full transition-all duration-500 ${
            isUnderReview ? 'bg-amber-400' : 'bg-green-500'
          }`}
          style={{
            width: `${(progress * 75) / 100}%`,
          }}
        />

        <div className='relative grid grid-cols-4'>
          {steps.map((step, index) => {
            const isReviewStep = index === 1 && isUnderReview;
            const isWorkingStep = index === 2 && isWorking;
            const isActive = isReviewStep || isWorkingStep;
            const completed = index <= currentStage && !isActive;

            return (
              <div key={step} className='flex min-w-0 flex-col items-center'>
                <div
                  className={`z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isReviewStep
                      ? 'border-amber-400 bg-amber-400 text-white'
                      : isWorkingStep
                        ? 'border-primary bg-white'
                        : completed
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-stone-300 bg-white'
                  }`}
                >
                  {completed && <Check size={11} strokeWidth={3} />}

                  {isReviewStep && (
                    <span className='h-1.5 w-1.5 rounded-full bg-white' />
                  )}

                  {isWorkingStep && (
                    <span className='h-2 w-2 animate-pulse rounded-full bg-primary' />
                  )}
                </div>

                <span
                  className={`mt-2 whitespace-nowrap text-[9px] sm:text-[10px] ${
                    isReviewStep
                      ? 'font-semibold text-amber-600'
                      : isWorkingStep
                        ? 'font-semibold text-primary'
                        : completed
                          ? 'font-semibold text-foreground'
                          : 'text-stone-400'
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState(initialApplications);

  const counts = {
    Pending: applications.filter((app) => app.status === 'Pending').length,
    Accepted: applications.filter((app) => app.status === 'Accepted').length,
    Submitted: applications.filter((app) => app.status === 'Submitted').length,
    Rejected: applications.filter((app) => app.status === 'Rejected').length,
    Withdrawn: applications.filter((app) => app.status === 'Withdrawn').length,
  };

  const submitWork = (id: string) => {
    setApplications((prev) =>
      prev.map((application) =>
        application.id === id && application.status === 'Accepted'
          ? { ...application, status: 'Submitted', stage: 3 }
          : application
      )
    );
  };

  const withdrawApplication = (id: string) => {
    setApplications((prev) =>
      prev.map((application) =>
        application.id === id && application.status === 'Pending'
          ? {
              ...application,
              status: 'Withdrawn',
              stage: 0,
            }
          : application
      )
    );
  };

  const summary = [
    {
      label: 'Pending',
      count: counts.Pending,
      icon: Clock3,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
      border: 'border-amber-300',
    },
    {
      label: 'Accepted',
      count: counts.Accepted,
      icon: CheckCircle2,
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-200',
    },
    {
      label: 'Submitted',
      count: counts.Submitted,
      icon: FileText,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
    },
    {
      label: 'Rejected',
      count: counts.Rejected,
      icon: XCircle,
      color: 'text-stone-500',
      bg: 'bg-stone-100',
      border: 'border-stone-200',
    },
    {
      label: 'Withdrawn',
      count: counts.Withdrawn,
      icon: ExternalLink,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
      border: 'border-blue-100',
    },
  ];

  return (
    <div className='min-h-full bg-background/95 px-4 py-6 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-6xl space-y-6'>
        <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-end'>
          <div>
            <div className='mb-2 flex items-center gap-2 text-primary'>
              <Sparkles size={16} />
              <span className='text-xs font-semibold uppercase tracking-[0.18em]'>
                Your activity
              </span>
            </div>

            <h1 className='text-2xl font-bold tracking-tight text-foreground sm:text-3xl'>
              My Applications
            </h1>

            <p className='mt-1 text-sm text-stone-500'>
              Keep track of the gigs you have applied for.
            </p>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5'>
          {summary.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className={`rounded-2xl border ${item.border} bg-white p-3 sm:p-4`}
              >
                <div
                  className={`mb-2 flex h-7 w-7 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                >
                  <Icon size={14} />
                </div>

                <p className='text-xl font-bold text-foreground'>
                  {item.count}
                </p>

                <p className='text-[11px] text-stone-500'>{item.label}</p>
              </div>
            );
          })}
        </div>

        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm font-bold text-foreground'>
              Your applications
            </h2>

            <span className='text-xs text-stone-400'>
              {applications.length} shown
            </span>
          </div>

          {applications.map((application) => {
            const Icon = application.icon;
            const isSubmitted = application.status === 'Submitted';

            return (
              <div
                key={application.id}
                className='group rounded-2xl border border-accent/60 bg-white p-3.5 transition-all duration-300 hover:border-accent hover:shadow-sm sm:p-4'
              >
                <div className='flex items-start justify-between gap-3'>
                  <div className='flex min-w-0 items-center gap-3'>
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${application.iconBg} ${application.iconColor}`}
                    >
                      <Icon size={18} />
                    </div>

                    <div className='min-w-0'>
                      <h3 className='truncate text-sm font-bold text-foreground'>
                        {application.title}
                      </h3>

                      <div className='mt-1 flex flex-wrap items-center gap-2 text-[10px] text-stone-400'>
                        <span className='flex items-center gap-1'>
                          <span className='flex h-4 w-4 items-center justify-center rounded-full bg-accent/50 text-[8px] font-bold text-primary'>
                            {application.initials}
                          </span>
                          {application.poster}
                        </span>

                        <span>·</span>

                        <span className='font-semibold text-primary'>
                          ₹{application.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className='flex shrink-0 flex-col items-end gap-2'>
                    <StatusBadge status={application.status} />

                    {application.status === 'Accepted' && (
                      <button
                        type='button'
                        onClick={() => submitWork(application.id)}
                        className='inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[10px] font-semibold text-white transition hover:bg-primary/90'
                      >
                        <FileText size={12} />
                        Submit Work
                      </button>
                    )}

                    {isSubmitted && (
                      <span className='inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-semibold text-green-600'>
                        <CheckCircle2 size={12} />
                        Work Submitted
                      </span>
                    )}

                    {application.status === 'Pending' && (
                      <button
                        type='button'
                        onClick={() => withdrawApplication(application.id)}
                        className='inline-flex items-center gap-1 rounded-full border border-accent/70 px-3 py-1.5 text-[10px] font-medium text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500'
                      >
                        <RotateCcw size={10} />
                        Withdraw
                      </button>
                    )}

                    {application.status === 'Rejected' && (
                      <button
                        type='button'
                        className='rounded-full bg-accent/40 px-3 py-1.5 text-[10px] font-semibold text-primary transition hover:bg-accent/60'
                      >
                        Find similar
                      </button>
                    )}

                    {application.status === 'Withdrawn' && (
                      <span className='text-[10px] font-medium text-stone-400'>
                        Application withdrawn
                      </span>
                    )}
                  </div>
                </div>

                {(application.status === 'Accepted' ||
                  application.status === 'Pending' ||
                  isSubmitted) && (
                  <div
                    className={`
                      grid transition-all duration-300 ease-in-out
                      ${
                        isSubmitted
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100'
                      }
                    `}
                  >
                    <div className='overflow-hidden'>
                      <div className='pt-1'>
                        <ApplicationTimeline
                          stage={application.stage}
                          status={application.status}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
