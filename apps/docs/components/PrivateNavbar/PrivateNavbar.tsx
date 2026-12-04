'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CirclePlus,
  ClipboardList,
  Compass,
  LayoutDashboard,
  Search,
  User,
  UserRound,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';


const pageConfig: Record<
  string,
  { title: string; icon: React.ElementType; showSearch: boolean }
> = {
  '/Dashboard': {
    title: 'Dashboard',
    icon: LayoutDashboard,
    showSearch: true,
  },
  '/Explore': {
    title: 'Find Gigs',
    icon: Compass,
    showSearch: false,
  },
  '/Upload': {
    title: 'Post a Gig',
    icon: CirclePlus,
    showSearch: false,
  },
  '/MyAssignments': {
    title: 'MyAssignments',
    icon: ClipboardList,
    showSearch: false,
  },
  '/MyApplications': {
    title: 'My Applications',
    icon: ClipboardList,
    showSearch: false,
  },
  '/MyProfile': {
    title: 'My Profile',
    icon: UserRound,
    showSearch: false,
  },
  '/Notifications': {
    title: 'Notifications',
    icon: Bell,
    showSearch: false,
  },
};

export default function PrivateNavbar() {
  const pathname = usePathname();
  const currentPage = pageConfig[pathname] ?? {
    title: 'Dashboard',
    icon: LayoutDashboard,
    showSearch: true,
  };
  const PageIcon = currentPage.icon;

  const { data: session, status } = useSession();
  const router = useRouter();

  const [isVisible, setIsVisible] = useState(true);
  const [query, setQuery] = useState('');
  const lastScrollY = useRef(0);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;

      if (current <= 10) {
        setIsVisible(true);
      } else if (current > lastScrollY.current) {
        setIsVisible(false);
      } else if (current < lastScrollY.current) {
        setIsVisible(true);
      }

      lastScrollY.current = current;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (status === 'loading') {
    return null;
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // Adjust to your explore route
    router.push(`/Explore?q=${encodeURIComponent(q)}`);
  };

  return (
    <header
      className={`sticky top-0 z-50 h-15 bg-background/95 px-6 backdrop-blur-md transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className='flex h-full items-center justify-between gap-4'>
        {/* Dynamic heading / Search */}
        <div className='flex items-center gap-5'>
          {currentPage.showSearch ? (
            <form
              onSubmit={handleSearch}
              role='search'
              className='flex h-9 w-full max-w-[400px] items-center gap-3 rounded-full bg-white px-5 shadow-sm ring-1 ring-black/5 transition-shadow focus-within:ring-2 focus-within:ring-primary/40'
            >
              <Search size={15} className='shrink-0 text-foreground/60' />

              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search gigs'
                aria-label='Search gigs'
                className='w-full bg-transparent text-xs font-medium text-foreground outline-none placeholder:text-foreground/40'
              />
            </form>
          ) : (
            <div className='flex items-center gap-1'>
              <div className='flex h-9 w-9 items-center justify-center rounded-xl text-primary'>
                <PageIcon size={18} strokeWidth={2} />
              </div>

              <h1 className='text-md font-extrabold tracking-tight text-foreground'>
                {currentPage.title}
              </h1>
            </div>
          )}
        </div>
        {/* Right section */}
        <div className='flex items-center gap-3'>
          {/* Notifications */}
          {/* Notifications */}
          <Link
            href='/Notifications'
            aria-label='Notifications'
            className='relative flex h-8 w-8 items-center justify-center rounded-full bg-white text-foreground shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-0.5 hover:shadow-md'
          >
            <Bell size={13} strokeWidth={2} />
            <span className='absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-primary' />
          </Link>

          {/* Profile */}
          <Link
            href='/Profile'
            aria-label='Profile'
            className='relative block h-8 w-8 overflow-hidden rounded-full bg-foreground shadow-sm ring-2 ring-white transition-transform hover:scale-105'
          >
            {session?.user?.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name ?? 'Profile'}
                fill
                sizes='32px'
                className='object-cover'
              />
            ) : (
              <span className='flex h-full w-full items-center justify-center text-white'>
                <User size={15} />
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
