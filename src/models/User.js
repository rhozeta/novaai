import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    phone: { type: String, index: true },
    name: { type: String },
    platform: { type: String, enum: ['imessage', 'sms', 'unknown'], default: 'imessage' },
    preferences: {
      timezone: { type: String, default: process.env.DEFAULT_TIMEZONE || 'America/New_York' },
      language: { type: String, default: 'en' }
    }
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);
