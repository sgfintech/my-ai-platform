import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const { email, slug, name, phone } = await req.json();
  if (!email || !slug) {
    return NextResponse.json({ error: 'email and slug are required' }, { status: 400 });
  }

  const db = createSupabaseServiceClient();

  // Create or retrieve the Supabase user for this email
  const { data: userData, error: userError } =
    await db.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: name, phone },
    });

  // If user already exists, look them up instead
  let userId: string;
  if (userError && userError.message.includes('already exists')) {
    const { data: existing } = await db
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single();
    if (!existing) {
      return NextResponse.json({ error: 'Could not resolve user' }, { status: 500 });
    }
    userId = existing.id;
  } else if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  } else {
    userId = userData.user.id;
  }

  // Upsert profile
  await db.from('profiles').upsert({
    id: userId,
    email,
    full_name: name ?? null,
    phone: phone ?? null,
    plan: 'free',
    updated_at: new Date().toISOString(),
  });

  // Claim the website
  const { error: claimError } = await db
    .from('websites')
    .update({
      owner_id: userId,
      status: 'claimed',
      claimed_at: new Date().toISOString(),
    })
    .eq('slug', slug)
    .in('status', ['live', 'unclaimed']);

  if (claimError) {
    return NextResponse.json({ error: claimError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, userId });
}
