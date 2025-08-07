import axios from 'axios';

// Choose provider by env presence. Prefer BlueBubbles when configured.
const provider = process.env.BLUEBUBBLES_URL ? 'bluebubbles' : process.env.AIRMESSAGE_URL ? 'airmessage' : null;

function requireProvider() {
  if (!provider) throw new Error('No iMessage bridge configured. Set BLUEBUBBLES_URL or AIRMESSAGE_URL.');
}

export async function sendMessage({ threadId, to, text }) {
  requireProvider();

  if (provider === 'bluebubbles') {
    const url = `${process.env.BLUEBUBBLES_URL.replace(/\/$/, '')}/api/v1/message`;
    const headers = { Authorization: `Bearer ${process.env.BLUEBUBBLES_API_KEY}` };
    // BlueBubbles can send to existing thread (chatGuid) or to recipients array
    const payload = threadId
      ? { chatGuid: threadId, message: text }
      : { addresses: Array.isArray(to) ? to : [to], message: text };

    const { data } = await axios.post(url, payload, { headers });
    return data;
  }

  if (provider === 'airmessage') {
    const url = `${process.env.AIRMESSAGE_URL.replace(/\/$/, '')}/api/sendMessage`;
    const headers = { Authorization: `Bearer ${process.env.AIRMESSAGE_TOKEN}` };
    const payload = threadId
      ? { thread: threadId, message: { type: 'text', text } }
      : { addresses: Array.isArray(to) ? to : [to], message: { type: 'text', text } };

    const { data } = await axios.post(url, payload, { headers });
    return data;
  }
}

// For inbound webhooks, configure your bridge to POST to /api/imessage/webhook
// We normalize inbound payloads to a minimal shape
export function normalizeInbound(body) {
  // Try BlueBubbles format first
  if (body?.chat && (body?.message || body?.text)) {
    return {
      threadId: body.chat.guid || body.chatGuid,
      from: body.message?.sender ?? body.handle ?? body.from,
      text: body.message?.text ?? body.text ?? '',
      timestamp: body.message?.date ?? Date.now(),
      participants: body.chat?.participants || []
    };
  }

  // Try AirMessage-like
  if (body?.thread || body?.conversation) {
    return {
      threadId: body.thread?.id || body.conversation?.id,
      from: body.sender || body.from,
      text: body.text || body.message?.text || '',
      timestamp: body.timestamp || Date.now(),
      participants: body.participants || []
    };
  }

  // Fallback minimal
  return {
    threadId: body.threadId || body.chatGuid || null,
    from: body.from || body.sender || 'unknown',
    text: body.text || '',
    timestamp: body.timestamp || Date.now(),
    participants: body.participants || []
  };
}
