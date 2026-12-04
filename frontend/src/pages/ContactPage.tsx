import { useState, type FormEvent } from 'react';
import { Check, Info, Mail, MapPin, Send } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { apiFetch } from '../services/api';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    try {
      setSubmitting(true);
      await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <Badge variant="sage" className="mb-3">
            Support &amp; Inquiries
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-charcoal">
            Contact Us
          </h1>
          <p className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed">
            Questions about orders, compatible thermal paper rolls, or bulk studio kits? Send us a
            note below.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-border-subtle bg-soft-beige/45 p-6 space-y-5">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-sage-dark shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-charcoal">Customer Support</h2>
                  <p className="mt-1 text-xs sm:text-sm text-charcoal-muted">
                    [Replace with verified support email before launch]
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-sage-dark shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-charcoal">Studio Address</h2>
                  <p className="mt-1 text-xs sm:text-sm text-charcoal-muted">
                    [Replace with verified registered business address before launch]
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-border-subtle bg-warm-white p-4 text-xs text-charcoal-muted">
              <Info className="h-4 w-4 shrink-0 text-sage-dark mt-0.5" />
              <span>
                Submitted inquiries are validated with Zod and persisted to MongoDB via{' '}
                <code className="font-mono">POST /api/contact</code>.
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8 space-y-5 shadow-(--shadow-card)"
            >
              {submitted && (
                <div className="flex items-center gap-2 rounded-2xl bg-sage-green/45 px-4 py-3 text-sm text-charcoal">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Thank you! Your message has been saved.</span>
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry or product question"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="mt-1.5 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 p-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>

              <Button type="submit" size="lg" isLoading={submitting} leftIcon={<Send className="h-4 w-4" />}>
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}

