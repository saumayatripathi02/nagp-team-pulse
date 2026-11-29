import { badRequest, conflict, forbidden, notFound } from '../../common/errors/AppError';
import { AuthUser } from '../../common/types';
import { Challenge, challengesRepository } from './challenges.repository';
import { CreateChallengeInput, ListChallengesQuery, UpdateChallengeInput } from './challenges.schema';

function canView(c: Challenge, u: AuthUser) {
  return u.role === 'admin' || c.scope === 'company' || (c.teamId !== null && c.teamId === u.teamId);
}

export const challengesService = {
  async create(user: AuthUser, d: CreateChallengeInput) {
    let teamId: string | null = null;
    if (d.scope === 'team') {
      teamId = d.teamId ?? user.teamId;
      if (!teamId) throw badRequest('teamId is required for team challenges');
      if (user.role !== 'admin' && teamId !== user.teamId) {
        throw forbidden('Managers can only create challenges for their own team');
      }
    } else if (user.role !== 'admin') {
      throw forbidden('Only admins can create company-wide challenges');
    }
    const id = await challengesRepository.create(user.id, teamId, d);
    return this.get(user, id);
  },

  list(user: AuthUser, q: ListChallengesQuery) {
    return challengesRepository.list(user.id, user.teamId, user.role === 'admin', q);
  },

  async get(user: AuthUser, id: string) {
    const c = await challengesRepository.findById(id, user.id);
    if (!c || !canView(c, user)) throw notFound('Challenge not found');
    return c;
  },

  async update(user: AuthUser, id: string, d: UpdateChallengeInput) {
    const c = await this.get(user, id);
    if (c.createdBy !== user.id && user.role !== 'admin') throw forbidden('Only the creator or an admin can edit');
    const start = d.startDate ?? c.startDate;
    const end = d.endDate ?? c.endDate;
    if (end < start) throw badRequest('endDate must be on or after startDate');
    await challengesRepository.update(id, d);
    return this.get(user, id);
  },

  async join(user: AuthUser, id: string) {
    const c = await this.get(user, id);
    if (c.status === 'completed' || c.status === 'cancelled') throw conflict(`Challenge is ${c.status}`);
    const joined = await challengesRepository.join(id, user.id, user.teamId, user.name || 'Anonymous');
    if (!joined) throw conflict('Already joined');
    return this.get(user, id);
  },

  async leave(user: AuthUser, id: string) {
    const c = await this.get(user, id);
    if (c.status === 'completed') throw conflict('Challenge is completed');
    if (!(await challengesRepository.leave(id, user.id))) throw conflict('You have not joined this challenge');
  },

  async leaderboard(user: AuthUser, id: string) {
    await this.get(user, id);
    return challengesRepository.leaderboard(id);
  },

  // Service-to-service: called by Event Tracking / Lambda.
  async addScore(challengeId: string, userId: string, delta: number) {
    const c = await challengesRepository.findById(challengeId, userId);
    if (!c) throw notFound('Challenge not found');
    if (c.status !== 'active') throw conflict(`Challenge is ${c.status}`);
    const score = await challengesRepository.addScore(challengeId, userId, delta);
    if (score === null) throw notFound('User is not a participant');
    return { challengeId, userId, score };
  },
};
