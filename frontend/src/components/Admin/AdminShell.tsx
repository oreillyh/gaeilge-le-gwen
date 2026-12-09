import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAdmin } from '../../contexts/AdminContext';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';
import { ThemeToggle } from '../../theme/ThemeToggle';

const links = [
  {
    to: '/admin',
    label: 'Topics',
    match: (path: string) => path === '/admin' || path.startsWith('/admin/topics'),
  },
  { to: '/admin/ai', label: 'AI assistant', match: (path: string) => path === '/admin/ai' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAdmin();

  return (
    <div className="flex min-h-screen min-w-0 flex-1 flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-2 sm:px-6 lg:px-10">
          <Link to="/admin" className="flex items-center gap-2.5 rounded-lg">
            <span lang="ga" className="font-display text-xl font-bold">
              Gaeilge le Gwen
            </span>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-sm font-semibold text-accent-strong">
              Admin
            </span>
          </Link>
          <nav aria-label="Admin">
            <ul className="flex gap-1.5">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    aria-current={link.match(pathname) ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors',
                      link.match(pathname) ? 'bg-primary-soft text-primary-strong' : 'hover:bg-bg',
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/"
              className="rounded px-2 font-semibold text-primary underline-offset-4 hover:underline"
            >
              View site
            </Link>
            <Button
              variant="ghost"
              onClick={() => {
                logout();
                navigate('/admin/login');
              }}
            >
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
        {children}
      </main>
    </div>
  );
}
