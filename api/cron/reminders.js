import { checkAndSendDueReminders } from '../../src/services/reminders.js';

export default async function handler(req, res) {
  try {
    await checkAndSendDueReminders();
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'cron_failed', message: e.message });
  }
}
