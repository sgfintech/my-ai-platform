import { createClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger.js';

let _client = null;

export function getSupabase() {
  if (_client) return _client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;

  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in environment');
  }

  _client = createClient(url, key, {
    auth: { persistSession: false },
  });

  return _client;
}

/**
 * Fetch a single business by ID with its related data.
 * @param {string} id UUID
 * @returns {object|null}
 */
export async function fetchBusiness(id) {
  const db = getSupabase();
  const { data, error } = await db
    .from('businesses')
    .select('*, reviews(*)')
    .eq('id', id)
    .single();

  if (error) {
    logger.error('fetchBusiness failed', { id, error: error.message });
    return null;
  }
  return data;
}

/**
 * Insert a generated website record.
 * @param {object} payload
 */
export async function insertWebsite(payload) {
  const db = getSupabase();
  const { data, error } = await db
    .from('websites')
    .insert(payload)
    .select('id')
    .single();

  if (error) {
    logger.error('insertWebsite failed', { slug: payload.slug, error: error.message });
    throw error;
  }
  return data;
}

/**
 * Mark a business as having a generated site.
 * @param {string} businessId
 * @param {string} websiteId
 * @param {string} slug
 */
export async function markBusinessSiteGenerated(businessId, websiteId, slug) {
  const db = getSupabase();
  const { error } = await db
    .from('businesses')
    .update({
      site_generated: true,
      website_id: websiteId,
      site_slug: slug,
      site_generated_at: new Date().toISOString(),
    })
    .eq('id', businessId);

  if (error) {
    logger.error('markBusinessSiteGenerated failed', { businessId, error: error.message });
    throw error;
  }
}

/**
 * Enqueue an outreach job for this business.
 * Uses a simple insert into outreach_queue — the outreach worker picks it up.
 * @param {string} businessId
 * @param {string} siteSlug
 */
export async function enqueueOutreach(businessId, siteSlug) {
  const db = getSupabase();
  const { error } = await db
    .from('outreach_queue')
    .insert({
      business_id: businessId,
      site_slug: siteSlug,
      status: 'pending',
      created_at: new Date().toISOString(),
    });

  if (error) {
    logger.warn('enqueueOutreach failed (non-fatal)', { businessId, error: error.message });
  }
}
