import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const { email, code, slug } = await req.json();
  if (!email || !code || !slug) {
    return NextResponse.json({ error: 'email, code, and slug are required' }, { status: 400 });
  }

  const db = createSupabaseServiceClient();

  const { data: otp } = await db
    .from('claim_otps')
    .select('*')
    .eq('email', email)
    .eq('site_slug', slug)
    .eq('code', code)
    .single();

  if (!otp) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 401 });
  }

  if (new Date(otp.expires_at) < new Date()) {
    return NextResponse.json({ error: 'Code expired — request a new one' }, { status: 410 });
  }

  // Mark OTP as used
  await db.from('claim_otps').delete().eq('id', otp.id);

  return NextResponse.json({ ok: true, verified: true });
}
