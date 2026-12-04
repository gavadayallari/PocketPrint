import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Layout } from '../layout/Layout';
import { EmptyState } from '../ui/EmptyState';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4 py-16">
          <Loader2 className="h-6 w-6 animate-spin text-charcoal" />
          <p className="text-sm text-charcoal-muted">Verifying your session...</p>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Layout>
        <section className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
          <EmptyState
            title="Access restricted"
            description="Your account does not have permission to view this section."
            actionLabel="Return to Homepage"
            onAction={() => {
              window.location.href = '/';
            }}
          />
        </section>
      </Layout>
    );
  }

  return <>{children}</>;
}
