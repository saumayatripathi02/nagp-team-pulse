import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const BASE_URL = (process.env.BASE_URL || '').replace(/\/$/, '');
const SECRET_ID = process.env.API_KEY_SECRET_ID || 'teampulse/internal-api-key';
const sm = new SecretsManagerClient({});

let apiKey;
async function getApiKey() {
  if (!apiKey) {
    const res = await sm.send(new GetSecretValueCommand({ SecretId: SECRET_ID }));
    apiKey = res.SecretString;
  }
  return apiKey;
}

// 4xx = bad/unknown data -> log and skip (retrying cannot help). 5xx/network -> throw so Lambda retries.
async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-api-key': await getApiKey() },
    body: JSON.stringify(body),
  });
  if (res.ok) return true;
  const text = await res.text();
  if (res.status >= 400 && res.status < 500 && res.status !== 429) {
    console.warn(JSON.stringify({ msg: 'skipped (client error)', path, status: res.status, text }));
    return false;
  }
  throw new Error(`${path} failed with ${res.status}: ${text}`);
}

const STREAK_BADGES = { 7: 'STREAK_7', 30: 'STREAK_30' };

export const handler = async (event) => {
  const d = event.detail;
  if (!d || !d.userId) {
    console.warn(JSON.stringify({ msg: 'ignored event without detail.userId' }));
    return;
  }

  // 1. Analytics roll-up (DynamoDB via Insight Service)
  await post('/internal/insights/ingest', {
    userId: d.userId,
    teamId: d.teamId ?? null,
    activityType: d.activityType,
    value: d.value,
    occurredOn: d.occurredOn,
  });

  // 2. Challenge progress
  if (d.challengeId) {
    await post(`/internal/challenges/${d.challengeId}/scores`, { userId: d.userId, delta: d.value });
  }

  // 3. Streak badge + milestone notification
  const badgeCode = STREAK_BADGES[d.currentStreak];
  if (badgeCode) {
    const awarded = await post('/internal/badges/award', { userId: d.userId, badgeCode });
    if (awarded) {
      await post('/internal/notifications', {
        userId: d.userId,
        type: 'milestone',
        title: `${d.currentStreak}-day streak!`,
        message: `You reached a ${d.currentStreak}-day streak and earned the ${badgeCode} badge.`,
        metadata: { badgeCode, streak: d.currentStreak },
      });
    }
  }

  console.log(JSON.stringify({ msg: 'processed', eventId: d.eventId, userId: d.userId }));
};
