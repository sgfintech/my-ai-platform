import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500">
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        {/* Logo */}
        <div className="mb-8 inline-flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl font-bold text-white">
            SF
          </div>
          <span className="text-2xl font-bold text-white">SiteForge</span>
        </div>

        <h1 className="mb-6 text-5xl font-bold leading-tight text-white">
          Your business deserves<br />
          <span className="text-blue-200">a free website</span>
        </h1>

        <p className="mx-auto mb-10 max-w-xl text-lg text-blue-100">
          We built a website for your business — for free. Powered by AI, live in seconds.
          Claim it and make it yours.
        </p>

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-brand-700 shadow-lg transition hover:bg-blue-50"
          >
            View my site →
          </Link>
          <Link
            href="/dashboard/upgrade"
            className="rounded-xl border border-white/30 px-8 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
          >
            See Pro features
          </Link>
        </div>

        {/* Social proof */}
        <div className="mt-16 grid grid-cols-3 gap-6 text-center">
          {[
            { value: '5,872', label: 'Sites generated' },
            { value: '34%', label: 'Email open rate' },
            { value: '4.3%', label: 'Free → Pro rate' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-white/10 p-5">
              <div className="text-3xl font-bold text-white">{stat.value}</div>
              <div className="mt-1 text-sm text-blue-200">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
