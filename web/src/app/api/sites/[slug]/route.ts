import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server';

interface Props {
  params: { slug: string };
}

export async function GET(_req: NextRequest, { params }: Props) {
  const db = createSupabaseServiceClient();
  const { data, error } = await db
    .from('websites')
    .select('slug, html, status, businesses(*)')
    .eq('slug', params.slug)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, { params }: Props) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { html } = await req.json();
  if (typeof html !== 'string') {
    return NextResponse.json({ error: 'html is required' }, { status: 400 });
  }

  const db = createSupabaseServiceClient();

  // Only Pro users can save custom HTML
  const { data: website } = await db
    .from('websites')
    .select('owner_id, status')
    .eq('slug', params.slug)
    .single();

  if (!website || website.owner_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  if (website.status !== 'pro') {
    return NextResponse.json({ error: 'Upgrade to Pro to save custom edits' }, { status: 402 });
  }

  const { error } = await db
    .from('websites')
    .update({ html, updated_at: new Date().toISOString() })
    .eq('slug', params.slug);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
