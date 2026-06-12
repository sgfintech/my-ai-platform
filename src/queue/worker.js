/**
 * BullMQ worker — consumes from the `siteforge:generate` queue.
 *
 * Each job payload:
 *   { businessId: string }
 *
 * The worker fetches the full business record from Supabase, generates the
 * HTML site via Claude, persists it, and enqueues the outreach job.
 */

import 'dotenv/config';
import { Worker, MetricsTime } from 'bullmq';
import { fetchBusiness } from '../db/client.js';
import { generateSite } from '../generator/siteGenerator.js';
import { logger } from '../utils/logger.js';

const QUEUE_NAME = 'siteforge:generate';
const CONCURRENCY = Number(process.env.WORKER_CONCURRENCY ?? 5);

const redisConnection = {
  host: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').hostname,
  port: Number(new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').port || 6379),
  password: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').password || undefined,
};

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    const { businessId } = job.data;

    if (!businessId) {
      throw new Error('Job missing businessId');
    }

    logger.info('Processing job', { jobId: job.id, businessId });

    const business = await fetchBusiness(businessId);
    if (!business) {
      throw new Error(`Business not found: ${businessId}`);
    }

    if (business.site_generated) {
      logger.warn('Business already has a site — skipping', { businessId });
      return { skipped: true };
    }

    const result = await generateSite(business);

    logger.info('Job complete', {
      jobId: job.id,
      businessId,
      slug: result.slug,
      category: result.category,
      tokensIn: result.tokensUsed.input,
      tokensOut: result.tokensUsed.output,
    });

    return result;
  },
  {
    connection: redisConnection,
    concurrency: CONCURRENCY,
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 200 },
    metrics: {
      maxDataPoints: MetricsTime.ONE_WEEK,
    },
  },
);

worker.on('failed', (job, err) => {
  logger.error('Job failed', {
    jobId: job?.id,
    businessId: job?.data?.businessId,
    attempt: job?.attemptsMade,
    error: err.message,
  });
});

worker.on('error', (err) => {
  logger.error('Worker error', { error: err.message });
});

logger.info('SiteForge generate worker started', {
  queue: QUEUE_NAME,
  concurrency: CONCURRENCY,
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — closing worker');
  await worker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received — closing worker');
  await worker.close();
  process.exit(0);
});
