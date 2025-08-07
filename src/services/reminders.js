import Reminder from '../models/Reminder.js';
import { connectToDB } from '../db/mongoose.js';
import { sendMessage } from './imessageBridge.js';

export async function checkAndSendDueReminders() {
  await connectToDB();
  const now = new Date();

  const due = await Reminder.find({
    scheduledTime: { $lte: now },
    isActive: true,
    sent: false
  }).limit(50);

  for (const r of due) {
    try {
      // Send to the same thread if available; otherwise skip
      if (!r.threadId) {
        console.warn('Reminder has no threadId, skipping', r._id.toString());
        continue;
      }
      await sendMessage({ threadId: r.threadId, text: `🔔 Reminder: ${r.message}` });
      r.sent = true;
      await r.save();
    } catch (e) {
      console.error('Failed to send reminder', r._id.toString(), e.message);
    }
  }
}
