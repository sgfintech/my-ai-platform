import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const db = createSupabaseServiceClient();

  // Fetch sites owned by this user
  const { data: websites } = await db
    .from('websites')
    .select('*, businesses(name, city, state, category)')
    .eq('owner_id', user.id)
    .order('generated_at', { ascending: false });

  const sites = websites ?? [];
  const isPro = sites.some((s: any) => s.status === 'pro');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              SF
            </div>
            <span className="font-semibold text-gray-900">SiteForge</span>
          </div>
          <div className="flex items-center gap-4">
            {!isPro && (
              <Link href="/dashboard/upgrade" className="btn-primary text-sm">
                Upgrade to Pro
              </Link>
            )}
            <span className="text-sm text-gray-500">{user.email}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Sites</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your AI-generated business websites
          </p>
        </div>

        {/* Stats row */}
        <div className="mb-8 grid grid-cols-3 gap-4">
          {[
            { label: 'Sites', value: sites.length },
            { label: 'Status', value: isPro ? '⭐ Pro' : 'Free' },
            { label: 'Plan', value: isPro ? '$29/mo' : '$0/mo' },
          ].map((s) => (
            <div key={s.label} className="card">
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="mt-0.5 text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Site list */}
        {sites.length === 0 ? (
          <div className="card py-16 text-center">
            <p className="text-gray-500">No sites yet. Check your email for a site we built for you!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sites.map((site: any) => {
              const biz = site.businesses;
              return (
                <div key={site.id} className="card flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-gray-900">{biz?.name ?? site.slug}</h2>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        site.status === 'pro'
                          ? 'bg-amber-100 text-amber-700'
                          : site.status === 'claimed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {site.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {biz?.city}, {biz?.state} · {biz?.category}
                    </p>
                    <a
                      href={`/sites/${site.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs text-brand-600 hover:underline"
                    >
                      siteforge.io/sites/{site.slug} ↗
                    </a>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link
                      href={`/dashboard/sites/${site.slug}/edit`}
                      className="btn-secondary text-sm"
                    >
                      Edit
                    </Link>
                    {site.status !== 'pro' && (
                      <Link href="/dashboard/upgrade" className="btn-primary text-sm">
                        Upgrade
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Upgrade CTA banner */}
        {!isPro && sites.length > 0 && (
          <div className="mt-8 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
            <h3 className="font-bold">Unlock Pro — $29/month</h3>
            <p className="mt-1 text-sm text-blue-100">
              Custom domain, analytics, contact form leads, priority support.
            </p>
            <Link
              href="/dashboard/upgrade"
              className="mt-4 inline-block rounded-lg bg-white px-5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-blue-50"
            >
              Start free trial →
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
