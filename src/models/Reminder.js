import mongoose from 'mongoose';

const ReminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    threadId: { type: String },
    message: { type: String, required: true },
    scheduledTime: { type: Date, required: true },
    isRecurring: { type: Boolean, default: false },
    recurringRule: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    sent: { type: Boolean, default: false }
  },
  { timestamps: true }
);

ReminderSchema.index({ scheduledTime: 1, isActive: 1, sent: 1 });

export default mongoose.models.Reminder || mongoose.model('Reminder', ReminderSchema);
