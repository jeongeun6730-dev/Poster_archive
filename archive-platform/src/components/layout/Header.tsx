// src/components/layout/Header.tsx
'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useArchiveStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { signOut } from '@/lib/auth';
import type { PosterCategory } from '@/types';
import clsx from 'clsx';

const CATEGORIES: { key: PosterCategory; label: string }[] = [
  { key: 'all',   label: 'All'   },
  { key: 'form',  label: 'Form'  },
  { key: 'typo',  label: 'Typo'  },
  { key: 'image', label: 'Image' },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { activeCategory, setCategory, setUploadOpen, setAuthOpen } = useArchiveStore();
  const { user, isLoggedIn } = useAuth();

  const handleCategoryClick = (cat: PosterCategory) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === 'all') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setCategory(cat);
  };

  return (
    <header className="sticky top-0 z-40 bg-off-white border-b border-grey-100">
      <div className="swiss-container">
        <div className="flex items-center h-14">
          {/* Logo / Wordmark */}
          <div className="flex-none w-48">
            <button
              onClick={() => handleCategoryClick('all')}
              className="group flex items-baseline gap-2 focus-visible:outline-none"
            >
              <span className="text-base font-medium tracking-tight text-grey-900 group-hover:text-accent transition-colors duration-300">
                Archive
              </span>
              <span className="label-caps text-grey-300 group-hover:text-grey-400 transition-colors duration-300">
                01
              </span>
            </button>
          </div>

          {/* Category filters — centered */}
          <nav className="flex-1 flex items-center justify-center gap-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => handleCategoryClick(cat.key)}
                className={clsx(
                  'label-caps px-5 py-5 transition-colors duration-300 focus-visible:outline-none',
                  activeCategory === cat.key
                    ? 'text-grey-900'
                    : 'text-grey-400 hover:text-grey-700'
                )}
              >
                <span className="relative">
                  {cat.label}
                  {activeCategory === cat.key && (
                    <span
                      className="absolute -bottom-1 left-0 right-0 h-px bg-grey-900 fade-in"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            ))}
          </nav>

          {/* Actions — right */}
          <div className="flex-none w-48 flex items-center justify-end gap-4">
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => setUploadOpen(true)}
                  className="label-caps text-grey-900 hover:text-accent transition-colors duration-300"
                >
                  Upload
                </button>
                <button
                  onClick={() => signOut()}
                  className="label-caps text-grey-400 hover:text-grey-700 transition-colors duration-300"
                  title={user?.email ?? ''}
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="label-caps text-grey-900 border border-grey-200 px-4 py-2 hover:border-grey-400 hover:bg-grey-50 transition-all duration-300"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
