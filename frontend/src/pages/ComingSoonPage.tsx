import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

interface ComingSoonPageProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export function ComingSoonPage({ title, phaseLabel, description }: ComingSoonPageProps) {
  return (
    <Layout>
      <section className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
        <Badge variant="sage" className="mb-5">
          <Layers className="h-3.5 w-3.5" />
          {phaseLabel}
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
          {title}
        </h1>
        <p className="mt-4 max-w-xl text-sm sm:text-base text-charcoal-muted leading-relaxed">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Homepage
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}

