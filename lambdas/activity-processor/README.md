# activity-processor (Lambda)

Consumes `ActivityCompleted` events from the `teampulse-bus` EventBridge bus and calls the internal endpoints:

1. `POST /internal/insights/ingest` — analytics roll-up (DynamoDB)
2. `POST /internal/challenges/:id/scores` — challenge progress (if `challengeId`)
3. `POST /internal/badges/award` + `POST /internal/notifications` — on 7/30-day streaks

## Config (env vars)
| Name | Purpose |
|---|---|
| `BASE_URL` | Base URL of the ALB (later the CloudFront URL) |
| `API_KEY_SECRET_ID` | Secrets Manager id of the internal API key (default `teampulse/internal-api-key`) |

## Behaviour
- 4xx from a service: logged and skipped. 5xx or network error: throws, so Lambda retries.
- Delivery is at-least-once, so a retry can double-count an insight or score.
- `TOTAL_10K` and `CHALLENGE_FINISHER` badges are not handled yet.

## Runtime
Node.js 20, no dependencies (AWS SDK v3 is provided by the runtime).
