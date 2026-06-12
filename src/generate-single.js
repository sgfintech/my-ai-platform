#!/usr/bin/env node
/**
 * CLI for testing site generation without a queue.
 *
 * Usage:
 *   node src/generate-single.js --demo              # uses built-in demo business
 *   node src/generate-single.js --id <uuid>         # fetches from Supabase
 *   node src/generate-single.js --dry-run --demo    # no DB writes
 */

import 'dotenv/config';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { fetchBusiness } from './db/client.js';
import { generateSite } from './generator/siteGenerator.js';
import { logger } from './utils/logger.js';

// ── Demo business (no DB required) ──────────────────────────────────────────
const DEMO_BUSINESS = {
  id: 'demo-0000-0000-0000-000000000001',
  name: "Tony's Brooklyn Pizza",
  category: 'restaurant',
  subcategory: 'pizza',
  address: '142 Atlantic Ave',
  city: 'Brooklyn',
  state: 'NY',
  zip: '11201',
  phone: '(718) 555-0192',
  email: 'info@tonyspizza.example.com',
  website: null,
  rating: 4.7,
  review_count: 312,
  description:
    'Family-owned Brooklyn pizzeria serving hand-tossed pies, calzones, and fresh pasta since 1987. Dine-in, takeout, and delivery.',
  services: ['Pizza', 'Pasta', 'Calzones', 'Salads', 'Catering', 'Delivery'],
  hours: {
    mon: '11am – 10pm',
    tue: '11am – 10pm',
    wed: '11am – 10pm',
    thu: '11am – 10pm',
    fri: '11am – 11pm',
    sat: '12pm – 11pm',
    sun: '12pm – 9pm',
  },
  reviews: [
    {
      author: 'Maria G.',
      rating: 5,
      text: 'Best pizza in Brooklyn, no contest. The sauce is unreal.',
    },
    {
      author: 'James T.',
      rating: 5,
      text: 'Tony himself took our order. Authentic, fast, and delicious.',
    },
    {
      author: 'Priya S.',
      rating: 4,
      text: 'Loved the garlic knots. Definitely coming back on Friday night.',
    },
  ],
};

// ── CLI arg parsing ──────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const useDemo = args.includes('--demo');
const dryRun = args.includes('--dry-run');
const idFlag = args.indexOf('--id');
const businessId = idFlag !== -1 ? args[idFlag + 1] : null;

if (!useDemo && !businessId) {
  console.error('Usage: node src/generate-single.js --demo | --id <uuid> [--dry-run]');
  process.exit(1);
}

// ── Main ─────────────────────────────────────────────────────────────────────
(async () => {
  try {
    let business;

    if (useDemo) {
      logger.info('Using demo business');
      business = DEMO_BUSINESS;
    } else {
      logger.info('Fetching business from Supabase', { id: businessId });
      business = await fetchBusiness(businessId);
      if (!business) {
        logger.error('Business not found', { id: businessId });
        process.exit(1);
      }
    }

    logger.info('Starting generation', { name: business.name, dryRun });

    const result = await generateSite(business, { dryRun: dryRun || useDemo });

    // Write output file
    const outDir = resolve(process.cwd(), 'output');
    mkdirSync(outDir, { recursive: true });
    const outPath = resolve(outDir, `${result.slug}.html`);
    writeFileSync(outPath, result.html, 'utf8');

    console.log('\n✅  Site generated successfully');
    console.log(`   Slug:     ${result.slug}`);
    console.log(`   Category: ${result.category}`);
    console.log(`   Tokens:   ${result.tokensUsed.input} in / ${result.tokensUsed.output} out`);
    console.log(`   File:     ${outPath}`);
    console.log('\nOpen the file in a browser to preview.\n');
  } catch (err) {
    logger.error('Generation failed', { error: err.message, stack: err.stack });
    process.exit(1);
  }
})();
