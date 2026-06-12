'use client';

import { useState } from 'react';
import Link from 'next/link';

const FEATURES_FREE = [
  'AI-generated website',
  'Hosted on siteforge.io/sites/[slug]',
  'Mobile responsive',
  'Claim your listing',
];

const FEATURES_PRO = [
  'Everything in Free',
  'Custom domain (yourbusiness.com)',
  'Edit site HTML directly',
  'Contact form + lead emails',
  'Remove "Powered by SiteForge"',
  'Priority support',
  'Analytics dashboard',
  'Regenerate with updated info',
];

export default function UpgradePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckout() {
    setLoading(true);
    setError('');
    const res = await fetch('/api/stripe/checkout', { method: 'POST' });
    const data = await res.json();
    setLoading(false);
    if (!res.ok || !data.url) {
      setError(data.error ?? 'Could not create checkout session');
      return;
    }
    window.location.href = data.url;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <Link href="/dashboard" className="mb-6 inline-block text-sm text-gray-500 hover:text-gray-700">
            ← Back to dashboard
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Upgrade to Pro</h1>
          <p className="mt-3 text-lg text-gray-500">
            Get a real domain, edit your site, and capture leads — starting at $29/month.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Free */}
          <div className="card flex flex-col">
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Free</span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">$0</span>
                <span className="text-gray-500">/month</span>
              </div>
              <p className="mt-2 text-sm text-gray-500">Claim your AI site and own your listing.</p>
            </div>
            <ul className="mb-8 flex-1 space-y-3">
              {FEATURES_FREE.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="btn-secondary w-full text-center">
              Current plan
            </Link>
          </div>

          {/* Pro */}
          <div className="card flex flex-col border-brand-500 ring-2 ring-brand-500">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">Pro</span>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  Most popular
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">$29</span>
                <span className="text-gray-500">/month</span>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Everything you need to turn visitors into customers.
              </p>
            </div>
            <ul className="mb-8 flex-1 space-y-3">
              {FEATURES_PRO.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="text-brand-600">✓</span> {f}
                </li>
              ))}
            </ul>

            {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Redirecting…' : 'Start free 7-day trial →'}
            </button>
            <p className="mt-2 text-center text-xs text-gray-400">
              Cancel anytime. No lock-in.
            </p>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="mb-6 text-center text-xl font-bold text-gray-900">Common questions</h2>
          <div className="space-y-4">
            {[
              {
                q: 'How does the free trial work?',
                a: '7 days free, then $29/month. You can cancel any time before the trial ends.',
              },
              {
                q: 'Can I use my own domain?',
                a: 'Yes — on Pro you connect any domain you own and we handle the DNS automatically.',
              },
              {
                q: 'What if I want to cancel?',
                a: 'Cancel any time from the billing portal. Your site reverts to free (still live, no custom domain).',
              },
              {
                q: 'Do I need a credit card for the free plan?',
                a: 'No. The free plan (claim only) needs no card — only Pro requires one.',
              },
            ].map((item) => (
              <div key={item.q} className="card">
                <h3 className="font-semibold text-gray-900">{item.q}</h3>
                <p className="mt-1 text-sm text-gray-500">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
