import { connectToDB } from '../../src/db/mongoose.js';
import Conversation from '../../src/models/Conversation.js';
import User from '../../src/models/User.js';
import Reminder from '../../src/models/Reminder.js';
import { normalizeInbound, sendMessage } from '../../src/services/imessageBridge.js';
import { chatWithClaude } from '../../src/services/claude.js';

const MENTION = (process.env.ASSISTANT_MENTION || '@ai').toLowerCase();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await connectToDB();

    const inbound = normalizeInbound(req.body || {});
    if (!inbound.text) return res.status(200).end();

    // Upsert conversation
    const convo = await Conversation.findOneAndUpdate(
      { threadId: inbound.threadId },
      { $set: { lastMessageAt: new Date(), participants: inbound.participants } },
      { upsert: true, new: true }
    );

    // Upsert user
    const user = await User.findOneAndUpdate(
      { phone: inbound.from },
      { $setOnInsert: { platform: 'imessage' } },
      { upsert: true, new: true }
    );

    // Only respond when mentioned or DM style trigger
    const lower = inbound.text.toLowerCase();
    const mentioned = lower.includes(MENTION) || lower.startsWith('/ai');
    if (!mentioned) return res.status(200).end();

    const cleaned = inbound.text
      .replace(new RegExp(MENTION, 'ig'), '')
      .replace(/^\/ai\s*/i, '')
      .trim();

    // Very light reminder parse: /remind me <text> at <iso|time>
    // For robust parsing, add a dedicated parser later.
    const remindMatch = cleaned.match(/^remind\s+me\s+(.+)\s+at\s+(.+)$/i);
    if (remindMatch) {
      const message = remindMatch[1].trim();
      const when = new Date(remindMatch[2].trim());
      if (isNaN(when.getTime())) {
        await sendMessage({ threadId: inbound.threadId, text: 'Could not parse time. Try ISO datetime like 2025-08-07T17:00:00.' });
        return res.status(200).end();
      }
      const r = await Reminder.create({
        userId: user._id,
        threadId: inbound.threadId,
        message,
        scheduledTime: when
      });
      await sendMessage({ threadId: inbound.threadId, text: `Reminder set for ${when.toLocaleString()}: ${message}` });
      return res.status(200).json({ ok: true, reminderId: r._id });
    }

    // Otherwise ask Claude
    const reply = await chatWithClaude({
      messages: [
        { role: 'user', content: cleaned }
      ],
      maxTokens: 200,
      system: 'You are an AI assistant in a group iMessage chat. Be concise (<= 200 chars when possible). You can set reminders when asked with format: "remind me <what> at <time>".'
    });

    if (reply) await sendMessage({ threadId: inbound.threadId, text: reply });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server_error', message: e.message });
  }
}
