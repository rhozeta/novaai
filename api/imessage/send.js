import { sendMessage } from '../../src/services/imessageBridge.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { threadId, to, text } = req.body || {};
    if (!text || (!threadId && !to)) return res.status(400).json({ error: 'missing_params' });

    const result = await sendMessage({ threadId, to, text });
    return res.status(200).json({ ok: true, result });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'send_failed', message: e.message });
  }
}
