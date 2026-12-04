
'use client';

import {
  Calendar,
  ChevronDown,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

import type {
  GigFilters as GigFiltersType,
  GigFiltersProps,
} from '@/types/gigFilters.types';

import { locationService } from '../../services/locationService';

import {
  reverseGeocodeMutation,
  useLocationSuggestions,
} from '../../hooks/location/useLocationSuggestions';

import type { Location } from '@/types/location.types';

const radiusOptions = [
  { label: '1 km', value: 1 },
  { label: '2 km', value: 2 },
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
  { label: '25 km', value: 25 },
];

const TOP_RATIO = 0.14;

const fieldClass =
  'h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#F04E23]/60 focus:ring-2 focus:ring-[#FDE8DF]';

const selectClass = `${fieldClass} appearance-none pr-9`;

const labelClass = 'mb-1.5 block text-xs font-medium text-gray-500';

type Props = GigFiltersProps & {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: RefObject<HTMLElement | null>;
};

type ActiveFilter = {
  key: string;
  label: string;
  onRemove: () => void;
};

export function getActiveFilterCount(filters: GigFiltersType) {
  return [
    Boolean(filters.subject),
    filters.radius !== null,
    Boolean(filters.college),
    Boolean(filters.address),
    Boolean(filters.startDate || filters.endDate),
  ].filter(Boolean).length;
}

export function GigFilters({
  filters,
  onChange,
  isOpen,
  onClose,
  anchorRef,
}: Props) {
  const [shouldRender, setShouldRender] = useState(false);
  const [visible, setVisible] = useState(false);

  const [anchor, setAnchor] = useState({
    top: 120,
    fromY: 0,
  });

  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const [addressInput, setAddressInput] = useState(
    filters.address ?? ''
  );

  const [debouncedAddress, setDebouncedAddress] = useState(
    filters.address ?? ''
  );

  const [isSelectingLocation, setIsSelectingLocation] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);

  const reverseGeocode = reverseGeocodeMutation();

  const {
    data: locationSuggestions = [],
    isFetching: isLoadingSuggestions,
  } = useLocationSuggestions(debouncedAddress);

  const isGettingCurrentLocation =
    isGettingLocation || reverseGeocode.isPending;

  /* ---------- Update filters ---------- */

  const updateFilter = <K extends keyof GigFiltersType>(
    key: K,
    value: GigFiltersType[K]
  ) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  /* ---------- Sync address with external changes ---------- */

  useEffect(() => {
    setAddressInput(filters.address ?? '');
  }, [filters.address]);

  /* ---------- Debounce location search ---------- */

  useEffect(() => {
    if (isSelectingLocation) return;

    const timeout = setTimeout(() => {
      setDebouncedAddress(addressInput.trim());
    }, 500);

    return () => clearTimeout(timeout);
  }, [addressInput, isSelectingLocation]);

  /* ---------- Modal animation ---------- */

  useEffect(() => {
    let frame1 = 0;
    let frame2 = 0;
    let closeTimeout: ReturnType<typeof setTimeout> | undefined;

    if (isOpen) {
      setShouldRender(true);

      const rect = anchorRef?.current?.getBoundingClientRect();
      const top = Math.round(window.innerHeight * TOP_RATIO);

      setAnchor({
        top,
        fromY: rect ? rect.top - top : -16,
      });

      frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);

      closeTimeout = setTimeout(() => {
        setShouldRender(false);
      }, 300);
    }

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);

      if (closeTimeout) {
        clearTimeout(closeTimeout);
      }
    };
  }, [isOpen, anchorRef]);

  /* ---------- Close modal ---------- */

  const close = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    onClose();
  }, [onClose]);

  /* ---------- Escape and body scroll ---------- */

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, close]);

  /* ---------- Reset filters ---------- */

  const clearFilters = () => {
    onChange({
      ...filters,
      subject: '',
      radius: null,
      college: '',
      address: '',
      coordinates: null,
      startDate: null,
      endDate: null,
    });

    setAddressInput('');
    setDebouncedAddress('');
    setIsSelectingLocation(false);
  };

  /* ---------- Remove individual filter ---------- */

  const removeFilter = (key: keyof GigFiltersType) => {
    const defaults: Partial<GigFiltersType> = {
      subject: '',
      radius: null,
      college: '',
      address: '',
      coordinates: null,
      startDate: null,
      endDate: null,
    };

    if (key === 'address') {
      setAddressInput('');
      setDebouncedAddress('');
      setIsSelectingLocation(false);
    }

    updateFilter(key, defaults[key] as GigFiltersType[typeof key]);

    if (key === 'address') {
      onChange({
        ...filters,
        address: '',
        coordinates: null,
        radius: null,
      });
    }
  };

  /* ---------- Date formatting ---------- */

  const formatDate = (date: string | null) => {
    if (!date) return '';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const hasDate = Boolean(filters.startDate || filters.endDate);

  const dateLabel =
    filters.startDate && filters.endDate
      ? `${formatDate(filters.startDate)} – ${formatDate(filters.endDate)}`
      : filters.startDate
        ? `From ${formatDate(filters.startDate)}`
        : filters.endDate
          ? `Until ${formatDate(filters.endDate)}`
          : '';

  /* ---------- Active filter chips ---------- */

  const activeFilters: ActiveFilter[] = [
    filters.subject
      ? {
          key: 'subject',
          label: filters.subject,
          onRemove: () => removeFilter('subject'),
        }
      : null,

    filters.radius !== null
      ? {
          key: 'radius',
          label: `${filters.radius} km`,
          onRemove: () => removeFilter('radius'),
        }
      : null,

    filters.college
      ? {
          key: 'college',
          label: filters.college,
          onRemove: () => removeFilter('college'),
        }
      : null,

    filters.address
      ? {
          key: 'address',
          label: filters.address,
          onRemove: () => removeFilter('address'),
        }
      : null,

    hasDate
      ? {
          key: 'date',
          label: dateLabel,
          onRemove: () => {
            onChange({
              ...filters,
              startDate: null,
              endDate: null,
            });
          },
        }
      : null,
  ].filter((filter): filter is ActiveFilter => filter !== null);

  /* ---------- Current location ---------- */

  const handleCurrentLocation = async () => {
    try {
      setIsGettingLocation(true);

      const coordinates =
        await locationService.getCurrentCoordinates();

      const response = await reverseGeocode.mutateAsync(coordinates);

      onChange({
        ...filters,
        address: response.address,
        coordinates: {
          latitude: response.latitude,
          longitude: response.longitude,
        },
      });

      setAddressInput(response.address);
      setDebouncedAddress('');
      setIsSelectingLocation(true);
    } catch (error) {
      console.error('Failed to get current location:', error);
    } finally {
      setIsGettingLocation(false);
    }
  };

  /* ---------- Manual address input ---------- */

  const handleAddressChange = (value: string) => {
    setAddressInput(value);
    setIsSelectingLocation(false);

    onChange({
      ...filters,
      address: value,
      coordinates: null,
      radius: null,
    });
  };

  /* ---------- Select location suggestion ---------- */

  const handleLocationSelect = (suggestion: Location.UserLocation) => {
    onChange({
      ...filters,
      address: suggestion.address,
      coordinates: {
        latitude: suggestion.latitude,
        longitude: suggestion.longitude,
      },
    });

    setAddressInput(suggestion.address);
    setDebouncedAddress('');
    setIsSelectingLocation(true);
  };

  /* ---------- Clear location ---------- */

  const handleClearLocation = () => {
    onChange({
      ...filters,
      address: '',
      coordinates: null,
      radius: null,
    });

    setAddressInput('');
    setDebouncedAddress('');
    setIsSelectingLocation(false);
  };

  return (
    <>
      {/* ---------- Active filter chips ---------- */}

      {activeFilters.length > 0 && (
        <div className='mt-3 flex flex-wrap items-center gap-1.5'>
          {activeFilters.map((filter) => (
            <div
              key={filter.key}
              className='inline-flex items-center gap-1 rounded-full border border-[#F9D5C6] bg-[#FFF3EA] px-2.5 py-1 text-xs font-medium text-[#C93E14]'
            >
              <span>{filter.label}</span>

              <button
                type='button'
                onClick={filter.onRemove}
                aria-label={`Remove ${filter.label} filter`}
                className='rounded-full p-0.5 text-[#F04E23]/60 transition hover:bg-[#FBDDCF] hover:text-[#F04E23]'
              >
                <X className='h-3 w-3' />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Modal backdrop ---------- */}

      <div
        aria-hidden
        onMouseDown={close}
        className={`fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
          visible
            ? 'opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* ---------- Filter modal ---------- */}

      {shouldRender && (
        <div
          ref={modalRef}
          role='dialog'
          aria-modal='true'
          aria-label='Filter gigs'
          aria-hidden={!visible}
          style={{
            top: anchor.top,
            transform: visible
              ? 'translate(-50%, 0) scale(1)'
              : `translate(-50%, ${anchor.fromY}px) scale(0.97)`,
          }}
          className={`fixed left-1/2 z-50 w-[min(900px,calc(100vw-2rem))] origin-top rounded-2xl border border-[#F9D5C6] bg-white shadow-[0_24px_60px_-12px_rgba(240,78,35,0.25)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            visible
              ? 'visible opacity-100'
              : 'pointer-events-none invisible opacity-0'
          }`}
        >
          <div
            style={{
              maxHeight: `calc(100vh - ${anchor.top}px - 32px)`,
            }}
            className='overflow-y-auto px-4 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-5'
          >
            {/* Header */}

            <div className='mb-5 flex items-start justify-between border-b border-[#FBE6DC] pb-4'>
              <div>
                <h3 className='text-sm font-semibold text-gray-900'>
                  Filter gigs
                </h3>

                <p className='mt-0.5 text-xs text-gray-500'>
                  Refine results by subject, date and location
                </p>
              </div>

              <button
                type='button'
                onClick={close}
                aria-label='Close filters'
                className='rounded-lg p-1.5 text-gray-400 transition hover:bg-[#FFF3EA] hover:text-[#F04E23]'
              >
                <X className='h-4 w-4' />
              </button>
            </div>

            {/* Filter fields */}

            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>

              {/* Subject */}

              <div>
                <label className={labelClass}>Subject</label>

                <input
                  type='text'
                  value={filters.subject ?? ''}
                  onChange={(event) =>
                    updateFilter('subject', event.target.value)
                  }
                  placeholder='e.g. DSA, Web Development'
                  className={fieldClass}
                />
              </div>

              {/* Distance */}

              <div>
                <label className={labelClass}>Distance</label>

                <div className='relative'>
                  <select
                    value={filters.radius ?? ''}
                    onChange={(event) => {
                      const value = event.target.value;

                      updateFilter(
                        'radius',
                        value ? Number(value) : null
                      );
                    }}
                    className={selectClass}
                    disabled={!filters.coordinates}
                  >
                    <option value=''>Any distance</option>

                    {radiusOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        Within {option.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F04E23]/70' />
                </div>

                {!filters.coordinates && (
                  <p className='mt-1.5 text-[11px] text-gray-400'>
                    Select a location to filter gigs by distance.
                  </p>
                )}
              </div>

              {/* College */}

              <div>
                <label className={labelClass}>College</label>

                <input
                  value={filters.college}
                  onChange={(event) =>
                    updateFilter('college', event.target.value)
                  }
                  placeholder='Any college'
                  className={fieldClass}
                />
              </div>

              {/* Location */}

              <div className='sm:col-span-2 lg:col-span-1'>
                <label className={labelClass}>Location</label>

                <div className='relative'>
                  <MapPin
                    strokeWidth={2.4}
                    className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F04E23]/70'
                  />

                  <input
                    value={addressInput}
                    onChange={(event) =>
                      handleAddressChange(event.target.value)
                    }
                    placeholder='City or area'
                    className={`${fieldClass} pl-9 pr-10`}
                  />

                  {addressInput ? (
                    <button
                      type='button'
                      onClick={handleClearLocation}
                      title='Clear location'
                      className='absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-500 transition hover:bg-[#FFF3EA] hover:text-[#F04E23]'
                    >
                      <X className='h-4 w-4' />
                    </button>
                  ) : (
                    <button
                      type='button'
                      onClick={handleCurrentLocation}
                      disabled={isGettingCurrentLocation}
                      title='Use current location'
                      className='absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-500 transition hover:bg-[#FFF3EA] hover:text-[#F04E23] disabled:opacity-50'
                    >
                      {isGettingCurrentLocation ? (
                        <span className='block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#F04E23]' />
                      ) : (
                        <Navigation
                          strokeWidth={2.5}
                          className='h-4 w-4'
                        />
                      )}
                    </button>
                  )}

                  {/* Location suggestions */}

                  {addressInput.trim().length >= 2 &&
                    !isSelectingLocation &&
                    (locationSuggestions.length > 0 ||
                      isLoadingSuggestions) && (
                      <div className='absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg'>
                        {isLoadingSuggestions ? (
                          <div className='px-3 py-3 text-sm text-gray-500'>
                            Searching locations...
                          </div>
                        ) : (
                          locationSuggestions.map((suggestion) => (
                            <button
                              key={`${suggestion.latitude}-${suggestion.longitude}`}
                              type='button'
                              onClick={() =>
                                handleLocationSelect(suggestion)
                              }
                              className='flex w-full items-start gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-[#FFF3EA]'
                            >
                              <MapPin className='mt-0.5 h-4 w-4 shrink-0 text-[#F04E23]' />

                              <span className='text-gray-700'>
                                {suggestion.address}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                </div>
              </div>

              {/* Date range */}

              <div className='sm:col-span-2'>
                <div className='grid grid-cols-2 gap-2'>
                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <Calendar className='h-3.5 w-3.5 text-[#F04E23]/70' />
                      Start Date
                    </label>

                    <input
                      type='date'
                      value={filters.startDate ?? ''}
                      onChange={(event) =>
                        updateFilter(
                          'startDate',
                          event.target.value || null
                        )
                      }
                      className={fieldClass}
                    />
                  </div>

                  <div>
                    <label className={`${labelClass} flex items-center gap-1.5`}>
                      <Calendar className='h-3.5 w-3.5 text-[#F04E23]/70' />
                      End Date
                    </label>

                    <input
                      type='date'
                      value={filters.endDate ?? ''}
                      min={filters.startDate || undefined}
                      onChange={(event) =>
                        updateFilter(
                          'endDate',
                          event.target.value || null
                        )
                      }
                      className={fieldClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}

            <div className='mt-6 flex justify-between gap-3'>
              <button
                type='button'
                onClick={clearFilters}
                className='h-9 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-500 transition hover:border-[#F9D5C6] hover:bg-[#FFF3EA] hover:text-[#F04E23]'
              >
                Reset Filters
              </button>

              <button
                type='button'
                onClick={close}
                className='h-9 rounded-lg bg-[#F04E23] px-5 text-sm font-medium text-white shadow-sm shadow-[#F04E23]/25 transition hover:bg-[#D9411A] active:scale-[0.98]'
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
