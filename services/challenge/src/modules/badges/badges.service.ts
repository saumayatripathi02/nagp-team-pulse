import { notFound } from '../../common/errors/AppError';
import { badgesRepository } from './badges.repository';

export const badgesService = {
  list: () => badgesRepository.list(),
  listForUser: (userId: string) => badgesRepository.listForUser(userId),

  // Service-to-service: idempotent, a user can earn each badge once.
  async award(userId: string, badgeCode: string, challengeId?: string) {
    const badge = await badgesRepository.findByCode(badgeCode);
    if (!badge) throw notFound('Badge not found');
    const awarded = await badgesRepository.award(userId, badge.id, challengeId ?? null);
    return { userId, badgeCode, awarded };
  },
};
