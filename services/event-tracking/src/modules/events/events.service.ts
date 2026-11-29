import { badRequest, notFound } from '../../common/errors/AppError';
import { AuthUser } from '../../common/types';
import { putEvent } from '../../infrastructure/eventbridge';
import { logger } from '../../infrastructure/logger';
import { dayNumber } from '../streaks/streak.calc';
import { ActivityEvent, eventsRepository, StreakSnapshot } from './events.repository';
import { BACKDATE_DAYS, CreateEventInput, ListEventsQuery } from './events.schema';

export async function publishActivityCompleted(event: ActivityEvent, streak: StreakSnapshot): Promise<boolean> {
  try {
    await putEvent('ActivityCompleted', {
      eventId: event.id,
      userId: event.userId,
      teamId: event.teamId,
      habitId: event.habitId,
      challengeId: event.challengeId,
      activityType: event.activityType,
      value: event.value,
      occurredOn: event.occurredOn,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
    });
    await eventsRepository.markPublished(event.id);
    return true;
  } catch (err) {
    // The event is already saved; the retry job will publish it later.
    logger.warn({ err, eventId: event.id }, 'EventBridge publish failed, will retry');
    return false;
  }
}

export const eventsService = {
  async log(user: AuthUser, d: CreateEventInput) {
    const today = await eventsRepository.today();
    const occurredOn = d.occurredOn ?? today;
    const age = dayNumber(today) - dayNumber(occurredOn);
    if (age < 0) throw badRequest('occurredOn cannot be in the future');
    if (age > BACKDATE_DAYS) throw badRequest(`occurredOn cannot be more than ${BACKDATE_DAYS} days in the past`);

    const { event, duplicate, streak } = await eventsRepository.log(user, d, occurredOn);
    if (!duplicate) event.publishedAt = (await publishActivityCompleted(event, streak)) ? new Date() : null;
    return { duplicate, body: { ...event, ...streak } };
  },

  list: (user: AuthUser, q: ListEventsQuery) => eventsRepository.list(user.id, q),

  async remove(user: AuthUser, id: string) {
    const event = await eventsRepository.findById(id);
    // Same response for missing and other users' events.
    if (!event || event.userId !== user.id) throw notFound('Event not found');
    await eventsRepository.delete(event);
  },
};
