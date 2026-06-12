import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  const { email, slug } = await req.json();
  if (!email || !slug) {
    return NextResponse.json({ error: 'email and slug are required' }, { status: 400 });
  }

  const db = createSupabaseServiceClient();

  // Verify the site exists
  const { data: website } = await db
    .from('websites')
    .select('id, status')
    .eq('slug', slug)
    .single();

  if (!website) {
    return NextResponse.json({ error: 'Site not found' }, { status: 404 });
  }
  if (website.status === 'claimed' || website.status === 'pro') {
    return NextResponse.json({ error: 'This site has already been claimed' }, { status: 409 });
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 min

  // Store OTP
  await db.from('claim_otps').upsert({
    email,
    site_slug: slug,
    code,
    expires_at: expiresAt,
    created_at: new Date().toISOString(),
  });

  // Send via Supabase Auth (magic link) or your email provider.
  // Here we use the Supabase auth OTP which sends via the configured SMTP.
  const { error } = await db.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { data: { claim_code: code, site_slug: slug } },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
