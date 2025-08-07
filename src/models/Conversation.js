import mongoose from 'mongoose';

const ConversationSchema = new mongoose.Schema(
  {
    threadId: { type: String, index: true },
    participants: [{ type: String }],
    lastMessageAt: { type: Date, default: Date.now },
    meta: { type: Object, default: {} }
  },
  { timestamps: true }
);

export default mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
