import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/account" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
      });
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <section className="mx-auto flex max-w-lg flex-col justify-center px-4 py-16 sm:px-6 sm:py-20">
        <div className="rounded-[2rem] border border-border-subtle bg-warm-white p-7 sm:p-10 shadow-(--shadow-soft)">
          <Badge variant="sage" className="mb-4">
            Join PocketPrint
          </Badge>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-charcoal">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-charcoal-muted">
            Save shipping addresses, manage your wishlist, and track future orders in one place.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="h-12 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Phone (Optional)
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-12 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Password (Min 8 characters)
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="h-12 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={submitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="mt-2 w-full"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-7 border-t border-border-subtle pt-6 text-center text-sm text-charcoal-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-charcoal hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}

