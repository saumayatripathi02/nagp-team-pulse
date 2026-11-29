import { QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { env } from '../../config';
import { docClient } from '../../infrastructure/dynamodb/client';
import { IngestEventInput } from './insights.schema';

export interface AggregateRow {
  date: string;
  activityType: string;
  count: number;
  totalValue: number;
  activeUsers: Set<string>;
  activeTeams: Set<string>;
}

const TABLE = env.DYNAMODB_TABLE_ANALYTICS;

function toSet(v: unknown): Set<string> {
  if (v instanceof Set) return v as Set<string>;
  if (Array.isArray(v)) return new Set(v.map(String));
  return new Set();
}

export const insightsRepository = {
  async ingest(d: IngestEventInput): Promise<void> {
    const sk = `DAY#${d.occurredOn}#${d.activityType}`;
    const now = new Date().toISOString();

    const updates: Promise<unknown>[] = [
      // 1. Individual daily roll-up
      docClient.send(
        new UpdateCommand({
          TableName: TABLE,
          Key: { pk: `USER#${d.userId}`, sk },
          UpdateExpression: 'ADD #c :one, totalValue :val SET updatedAt = :now',
          ExpressionAttributeNames: { '#c': 'count' },
          ExpressionAttributeValues: { ':one': 1, ':val': d.value, ':now': now },
        }),
      ),
      // 2. Org-wide daily roll-up
      docClient.send(
        new UpdateCommand({
          TableName: TABLE,
          Key: { pk: 'ORG#ALL', sk },
          UpdateExpression: d.teamId
            ? 'ADD #c :one, totalValue :val, activeUsers :uSet, activeTeams :tSet SET updatedAt = :now'
            : 'ADD #c :one, totalValue :val, activeUsers :uSet SET updatedAt = :now',
          ExpressionAttributeNames: { '#c': 'count' },
          ExpressionAttributeValues: {
            ':one': 1,
            ':val': d.value,
            ':uSet': new Set([d.userId]),
            ...(d.teamId ? { ':tSet': new Set([d.teamId]) } : {}),
            ':now': now,
          },
        }),
      ),
    ];

    // 3. Team daily roll-up (if user belongs to a team)
    if (d.teamId) {
      updates.push(
        docClient.send(
          new UpdateCommand({
            TableName: TABLE,
            Key: { pk: `TEAM#${d.teamId}`, sk },
            UpdateExpression: 'ADD #c :one, totalValue :val, activeUsers :uSet SET updatedAt = :now',
            ExpressionAttributeNames: { '#c': 'count' },
            ExpressionAttributeValues: {
              ':one': 1,
              ':val': d.value,
              ':uSet': new Set([d.userId]),
              ':now': now,
            },
          }),
        ),
      );
    }

    await Promise.all(updates);
  },

  async queryRange(pk: string, from: string, to: string, activityType?: string): Promise<AggregateRow[]> {
    const res = await docClient.send(
      new QueryCommand({
        TableName: TABLE,
        KeyConditionExpression: 'pk = :pk AND sk BETWEEN :from AND :to',
        ExpressionAttributeValues: {
          ':pk': pk,
          ':from': `DAY#${from}#`,
          ':to': `DAY#${to}#~`,
        },
      }),
    );

    const rows: AggregateRow[] = [];
    for (const item of res.Items ?? []) {
      const [, date, type] = String(item.sk).split('#');
      if (activityType && type !== activityType) continue;
      rows.push({
        date,
        activityType: type,
        count: Number(item.count ?? 0),
        totalValue: Number(item.totalValue ?? 0),
        activeUsers: toSet(item.activeUsers),
        activeTeams: toSet(item.activeTeams),
      });
    }
    return rows;
  },
};
