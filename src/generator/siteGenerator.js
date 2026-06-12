import Anthropic from '@anthropic-ai/sdk';
import slugify from 'slugify';
import { resolveCategory } from '../templates/categories.js';
import { buildSystemPrompt, buildUserPrompt } from './prompts.js';
import { insertWebsite, markBusinessSiteGenerated, enqueueOutreach } from '../db/client.js';
import { logger } from '../utils/logger.js';

const MODEL = 'claude-sonnet-4-6';
const MAX_TOKENS = 8192;
const SITE_BASE_URL = process.env.SITE_BASE_URL ?? 'https://siteforge.io/sites';

let _anthropic = null;

function getAnthropicClient() {
  if (_anthropic) return _anthropic;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY must be set');
  _anthropic = new Anthropic({ apiKey });
  return _anthropic;
}

/**
 * Generate a complete HTML site for a business, persist to DB, and enqueue outreach.
 *
 * @param {object} business  — row from businesses table (with .reviews array)
 * @param {{ dryRun?: boolean }} options
 * @returns {{ slug: string, html: string, tokensUsed: number, category: string }}
 */
export async function generateSite(business, options = {}) {
  const startMs = Date.now();

  const category = resolveCategory(business);
  logger.info('Generating site', {
    businessId: business.id,
    name: business.name,
    category: category.key,
  });

  const slug = makeSlug(business);
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(business, category, slug, SITE_BASE_URL);

  const client = getAnthropicClient();

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const rawHtml = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const tokensUsed = {
    input: message.usage?.input_tokens ?? 0,
    output: message.usage?.output_tokens ?? 0,
  };

  const html = cleanHtml(rawHtml, slug);
  validateHtml(html, business.name);

  logger.info('Site generated', {
    businessId: business.id,
    slug,
    tokensIn: tokensUsed.input,
    tokensOut: tokensUsed.output,
    ms: Date.now() - startMs,
  });

  if (!options.dryRun) {
    const website = await insertWebsite({
      business_id: business.id,
      slug,
      html,
      category: category.key,
      status: 'live',
      tokens_input: tokensUsed.input,
      tokens_output: tokensUsed.output,
      generated_at: new Date().toISOString(),
    });

    await markBusinessSiteGenerated(business.id, website.id, slug);
    await enqueueOutreach(business.id, slug);
  }

  return {
    slug,
    html,
    tokensUsed,
    category: category.key,
  };
}

// ── HTML post-processing ─────────────────────────────────────────────────────

/**
 * Strip markdown fences, inject canonical <link>, fix the claim URL.
 */
function cleanHtml(raw, slug) {
  let html = raw.trim();

  // Strip possible markdown code fences
  html = html.replace(/^```html\s*/i, '').replace(/^```\s*/i, '');
  html = html.replace(/\s*```\s*$/i, '');

  // Ensure canonical <link> is present
  const canonicalUrl = `${SITE_BASE_URL}/${slug}`;
  if (!html.includes('rel="canonical"')) {
    html = html.replace(
      '</head>',
      `  <link rel="canonical" href="${canonicalUrl}" />\n</head>`,
    );
  }

  // Ensure viewport meta is present (Claude occasionally omits it)
  if (!html.includes('name="viewport"')) {
    html = html.replace(
      '</head>',
      `  <meta name="viewport" content="width=device-width, initial-scale=1" />\n</head>`,
    );
  }

  return html;
}

/**
 * Basic structural validation — throws if the HTML looks broken.
 */
function validateHtml(html, businessName) {
  const checks = [
    ['<!DOCTYPE html>', 'Missing DOCTYPE'],
    ['<html', 'Missing <html> tag'],
    ['</html>', 'Missing closing </html>'],
    ['<head', 'Missing <head>'],
    ['<body', 'Missing <body>'],
    ['</body>', 'Missing closing </body>'],
    ['/claim', 'Missing claim link in output'],
  ];

  for (const [needle, message] of checks) {
    if (!html.toLowerCase().includes(needle.toLowerCase())) {
      throw new Error(`HTML validation failed for "${businessName}": ${message}`);
    }
  }

  if (html.length < 3000) {
    throw new Error(
      `HTML validation failed for "${businessName}": output too short (${html.length} chars)`,
    );
  }
}

// ── Slug helper ──────────────────────────────────────────────────────────────

function makeSlug(business) {
  const cityPart = business.city
    ? slugify(business.city, { lower: true, strict: true })
    : 'local';
  const namePart = slugify(business.name ?? 'business', { lower: true, strict: true });
  const suffix = business.id ? business.id.slice(0, 8) : Date.now().toString(36);
  return `${cityPart}-${namePart}-${suffix}`;
}
