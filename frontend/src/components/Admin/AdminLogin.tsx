import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAdmin } from '../../contexts/AdminContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DocumentTitle } from '../ui/DocumentTitle';

function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  if (isAuthenticated) return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const message = await login(password);
    setLoading(false);
    if (message) setError(message);
    else navigate(from, { replace: true });
  };

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center p-4">
      <Card padding="lg" className="w-full max-w-md">
        <DocumentTitle title="Admin login" />
        <h1 className="font-display text-3xl font-bold">Admin login</h1>
        <p lang="ga" className="mt-1 text-muted">
          Gaeilge le Gwen
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="font-semibold">
              Password
            </label>
            <input
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'login-error' : undefined}
              className="min-h-12 rounded-xl border-2 border-line bg-surface px-4 focus-visible:border-primary"
            />
          </div>

          {error && (
            <p
              id="login-error"
              role="alert"
              className="rounded-xl bg-accent-soft px-4 py-3 font-semibold"
            >
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading || password === ''}>
            {loading ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        <Link
          to="/"
          className="mt-6 inline-block rounded font-semibold text-primary underline-offset-4 hover:underline"
        >
          ← Back to the site
        </Link>
      </Card>
    </main>
  );
}

export default AdminLogin;
