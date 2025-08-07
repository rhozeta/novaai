# AI iMessage Assistant (Vercel + Mongoose + Claude)

An AI assistant that participates in iMessage group chats via a self-hosted bridge (BlueBubbles or AirMessage). Deployed on Vercel. Stores data in MongoDB (Mongoose).

## Stack
- Vercel serverless (Node)
- MongoDB + Mongoose
- Anthropic Claude API
- iMessage bridge: BlueBubbles (preferred) or AirMessage

## Quick Start
1. Copy `.env.example` to `.env.local` and fill values.
2. Ensure your iMessage bridge is running and reachable on the internet. Configure it to POST inbound messages to:
   - `POST https://<your-vercel-domain>/api/imessage/webhook`
3. Install deps and run locally:
   ```bash
   npm install
   npx vercel dev
   ```
4. Deploy: `npx vercel` and set environment variables in Vercel dashboard.
5. Set up Vercel Cron to hit `/api/cron/reminders` (vercel.json included).

## Mentions & Commands
- Mention trigger: `@ai` or start message with `/ai`.
- Reminders: `remind me <what> at <ISO/time>` e.g. `@ai remind me standup at 2025-08-08T09:45:00`.

## Endpoints
- `POST /api/imessage/webhook` Inbound from bridge
- `POST /api/imessage/send` Send a message via bridge
- `GET  /api/health` Health check
- `GET  /api/cron/reminders` Cron target (Vercel triggers every 5 min)

## Notes
- BlueBubbles requires a Mac host with Messages.app. See docs: https://docs.bluebubbles.app
- AirMessage alternative: https://airmessage.org
- You are responsible for complying with Apple/iMessage terms; these bridges are unofficial.
