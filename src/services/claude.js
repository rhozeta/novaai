import Anthropic from 'anthropic';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function chatWithClaude({ messages, system, maxTokens = 300, model = process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20240620' }) {
  const resp = await client.messages.create({
    model,
    max_tokens: maxTokens,
    system: system || 'You are a concise, helpful assistant for a group chat over iMessage. Keep replies SMS-length when possible.',
    messages
  });

  const text = resp.content?.map((c) => (c.type === 'text' ? c.text : '')).join('').trim() || '';
  return text;
}
