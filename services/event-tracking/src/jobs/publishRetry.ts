import { env } from '../config';
import { logger } from '../infrastructure/logger';
import { eventsRepository } from '../modules/events/events.repository';
import { publishActivityCompleted } from '../modules/events/events.service';

let running = false;

async function runOnce() {
  if (running) return;
  running = true;
  try {
    const pending = await eventsRepository.listUnpublished();
    for (const { event, streak } of pending) {
      const ok = await publishActivityCompleted(event, streak);
      if (!ok) break; // EventBridge is likely down; try again next tick
    }
    if (pending.length) logger.info(`Publish retry processed ${pending.length} event(s)`);
  } catch (err) {
    logger.error({ err }, 'Publish retry job failed');
  } finally {
    running = false;
  }
}

export function startPublishRetryJob() {
  const timer = setInterval(runOnce, env.PUBLISH_RETRY_INTERVAL_MS);
  timer.unref();
  return () => clearInterval(timer);
}
