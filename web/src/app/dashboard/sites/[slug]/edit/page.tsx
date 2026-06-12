'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface SiteData {
  slug: string;
  html: string;
  status: string;
  businesses: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    description: string;
  };
}

export default function SiteEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [site, setSite] = useState<SiteData | null>(null);
  const [html, setHtml] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

  useEffect(() => {
    fetch(`/api/sites/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        setSite(data);
        setHtml(data.html ?? '');
      });
  }, [slug]);

  async function handleSave() {
    setSaving(true);
    setError('');
    const res = await fetch(`/api/sites/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html }),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? 'Save failed');
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  if (!site) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  const isPro = site.status === 'pro';

  return (
    <div className="flex h-screen flex-col bg-gray-900">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-sm font-medium text-white">
            {site.businesses?.name ?? slug}
          </span>
          {!isPro && (
            <Link
              href="/dashboard/upgrade"
              className="ml-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white"
            >
              Upgrade to save custom edits
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-gray-600 text-sm">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 ${activeTab === 'preview' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 ${activeTab === 'code' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              HTML
            </button>
          </div>

          <a
            href={`/sites/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-400 hover:text-white"
          >
            View live ↗
          </a>

          {error && <span className="text-sm text-red-400">{error}</span>}
          {saved && <span className="text-sm text-green-400">✓ Saved</span>}

          <button
            onClick={handleSave}
            disabled={saving || !isPro}
            title={!isPro ? 'Upgrade to Pro to save custom edits' : ''}
            className="rounded-lg bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>

      {/* Editor area */}
      <div className="flex flex-1 overflow-hidden">
        {activeTab === 'preview' ? (
          <iframe
            srcDoc={html}
            title="Site preview"
            className="h-full w-full border-0 bg-white"
            sandbox="allow-same-origin allow-forms"
          />
        ) : (
          <textarea
            className="h-full w-full resize-none bg-gray-950 p-4 font-mono text-sm text-green-300 outline-none"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
}
