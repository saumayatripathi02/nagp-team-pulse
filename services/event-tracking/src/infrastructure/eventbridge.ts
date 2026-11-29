import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { env } from '../config';

const client = new EventBridgeClient({
  region: env.AWS_REGION,
  endpoint: env.AWS_ENDPOINT_URL || undefined,
});

export async function putEvent(detailType: string, detail: unknown): Promise<void> {
  const res = await client.send(
    new PutEventsCommand({
      Entries: [
        {
          EventBusName: env.EVENT_BUS_NAME,
          Source: 'teampulse.event-tracking',
          DetailType: detailType,
          Detail: JSON.stringify(detail),
        },
      ],
    }),
  );
  if (res.FailedEntryCount && res.FailedEntryCount > 0) {
    throw new Error(res.Entries?.[0]?.ErrorMessage ?? 'EventBridge rejected the event');
  }
}
