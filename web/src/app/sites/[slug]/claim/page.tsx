'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Step = 'verify' | 'profile' | 'done';

export default function ClaimPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [step, setStep] = useState<Step>('verify');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1 — email verification
  const [email, setEmail] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');

  // Step 2 — profile
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/claim/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, slug }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error ?? 'Failed to send code'); return; }
    setCodeSent(true);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/claim/verify-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, slug }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error ?? 'Invalid code'); return; }
    setStep('profile');
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/claim/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, slug, name, phone }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error ?? 'Failed to save'); return; }
    setStep('done');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-medium text-gray-500">
            <span className={step === 'verify' ? 'text-brand-600' : 'text-green-600'}>
              1. Verify email
            </span>
            <div className="h-px flex-1 bg-gray-200 mx-3" />
            <span className={step === 'profile' ? 'text-brand-600' : step === 'done' ? 'text-green-600' : 'text-gray-400'}>
              2. Your profile
            </span>
            <div className="h-px flex-1 bg-gray-200 mx-3" />
            <span className={step === 'done' ? 'text-green-600' : 'text-gray-400'}>
              3. Done!
            </span>
          </div>
        </div>

        {/* Step 1 */}
        {step === 'verify' && (
          <div className="card">
            <h1 className="mb-1 text-xl font-bold text-gray-900">Claim your free website</h1>
            <p className="mb-6 text-sm text-gray-500">
              Enter your business email to verify you own this listing.
            </p>

            {!codeSent ? (
              <form onSubmit={sendCode} className="space-y-4">
                <div>
                  <label className="label">Business email</label>
                  <input
                    type="email"
                    required
                    className="input"
                    placeholder="you@yourbusiness.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Sending…' : 'Send verification code'}
                </button>
              </form>
            ) : (
              <form onSubmit={verifyCode} className="space-y-4">
                <p className="text-sm text-gray-600">
                  We sent a 6-digit code to <strong>{email}</strong>
                </p>
                <div>
                  <label className="label">Verification code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    className="input text-center text-xl tracking-widest"
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Verifying…' : 'Verify & continue →'}
                </button>
                <button
                  type="button"
                  className="w-full text-center text-sm text-gray-500 hover:text-gray-700"
                  onClick={() => setCodeSent(false)}
                >
                  ← Try a different email
                </button>
              </form>
            )}
          </div>
        )}

        {/* Step 2 */}
        {step === 'profile' && (
          <div className="card">
            <h1 className="mb-1 text-xl font-bold text-gray-900">Complete your profile</h1>
            <p className="mb-6 text-sm text-gray-500">
              This helps us personalise your site.
            </p>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="label">Your name</label>
                <input
                  type="text"
                  required
                  className="input"
                  placeholder="Jane Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Phone (optional)</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="+1 555 000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Saving…' : 'Claim my site →'}
              </button>
            </form>
          </div>
        )}

        {/* Step 3 */}
        {step === 'done' && (
          <div className="card text-center">
            <div className="mb-4 text-5xl">🎉</div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">Site claimed!</h1>
            <p className="mb-6 text-gray-500">
              Your free website is live. Head to your dashboard to edit it or upgrade to Pro.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-primary w-full"
            >
              Go to my dashboard →
            </button>
            <a
              href={`/sites/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-sm text-brand-600 hover:underline"
            >
              View my live site ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
