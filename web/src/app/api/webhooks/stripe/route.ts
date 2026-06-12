import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  const db = createSupabaseServiceClient();

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.supabase_user_id;
      if (!userId) break;

      const status = sub.status === 'active' || sub.status === 'trialing' ? 'pro' : 'claimed';

      await db
        .from('websites')
        .update({ status, stripe_subscription_id: sub.id })
        .eq('owner_id', userId);

      await db
        .from('profiles')
        .upsert({
          id: userId,
          stripe_customer_id: sub.customer as string,
          stripe_subscription_id: sub.id,
          plan: status === 'pro' ? 'pro' : 'free',
          subscription_status: sub.status,
          updated_at: new Date().toISOString(),
        });
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.supabase_user_id;
      if (!userId) break;

      await db
        .from('websites')
        .update({ status: 'claimed' })
        .eq('owner_id', userId)
        .eq('status', 'pro');

      await db
        .from('profiles')
        .update({ plan: 'free', subscription_status: 'canceled', updated_at: new Date().toISOString() })
        .eq('id', userId);
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}

export const config = { api: { bodyParser: false } };
