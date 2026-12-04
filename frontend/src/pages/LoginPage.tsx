import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    try {
      setSubmitting(true);
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <section className="mx-auto flex max-w-lg flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
        <div className="rounded-[2rem] border border-border-subtle bg-warm-white p-7 sm:p-10 shadow-(--shadow-soft)">
          <Badge variant="sage" className="mb-4">
            Customer Account
          </Badge>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-charcoal">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Sign in to view your saved addresses, profile details, and PocketPrint orders.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Email Address
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Password
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 pl-11 pr-12 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-charcoal-muted hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={submitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full"
            >
              Sign In
            </Button>
          </form>

          <p className="mt-7 border-t border-border-subtle pt-6 text-center text-sm text-charcoal-muted">
            New to PocketPrint?{' '}
            <Link to="/register" className="font-semibold text-charcoal hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}

