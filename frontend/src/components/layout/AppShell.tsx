import { Suspense, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { cn } from '../../lib/cn';
import { useOrderedTopics } from '../../content/useCourse';
import { useProgress } from '../../progress/useProgress';
import { ProgressBar } from '../ui/ProgressBar';
import { ErrorBoundary } from './ErrorBoundary';
import { navItems, type NavItem } from './navItems';
import { ThemeToggle } from '../../theme/ThemeToggle';

function useIsActive() {
  const { pathname } = useLocation();
  return (item: NavItem) =>
    pathname === item.to ||
    pathname.startsWith(`${item.to}/`) ||
    (item.alsoActiveOn ?? []).includes(pathname);
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg">
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-[10px] bg-primary font-display font-bold text-on-primary"
      >
        G
      </span>
      <span lang="ga" className="font-display text-xl font-bold">
        Gaeilge le Gwen
      </span>
    </Link>
  );
}

function HeaderProgress() {
  const topics = useOrderedTopics();
  const { isLearned } = useProgress();
  const learned = topics.filter((topic) => isLearned(topic.topic_id)).length;
  return (
    <div className="hidden items-center gap-3 text-sm text-muted lg:flex">
      <span>
        {learned} of {topics.length} topics learned
      </span>
      <ProgressBar value={learned} max={topics.length} label="Topics learned" className="w-36" />
    </div>
  );
}

function TopBar() {
  const isActive = useIsActive();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-10 px-4 sm:px-6 lg:px-10">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-1.5">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  lang="ga"
                  title={item.english}
                  aria-current={isActive(item) ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors',
                    isActive(item) ? 'bg-primary-soft text-primary-strong' : 'hover:bg-bg',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <Suspense fallback={null}>
            <HeaderProgress />
          </Suspense>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function MobileTabBar() {
  const isActive = useIsActive();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {navItems.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              aria-current={isActive(item) ? 'page' : undefined}
              className={cn(
                'flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold',
                isActive(item) ? 'text-primary' : 'text-muted',
              )}
            >
              {item.icon}
              <span lang="ga">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen min-w-0 flex-1 flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <ErrorBoundary>
          <Suspense fallback={<p className="text-muted">Loading...</p>}>{children}</Suspense>
        </ErrorBoundary>
      </main>
      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-4 pb-24 text-sm text-muted sm:px-6 md:pb-8 lg:px-10">
        <span lang="ga">Go n-éirí an t-ádh leat!</span>
        {__ADMIN_ENABLED__ && (
          <Link to="/admin" className="rounded px-1 underline-offset-4 hover:underline">
            Admin
          </Link>
        )}
      </footer>
      <MobileTabBar />
    </div>
  );
}
