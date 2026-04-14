import { CoreMessage, generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { env } from './env';

export async function processConversationMemory(
  messages: CoreMessage[],
  systemPromptToEnforce: string
): Promise<CoreMessage[]> {
  // Always keep the recent X messages intact (e.g. the last 4)
  const KEEP_RECENT = 4;
  
  if (messages.length <= env.MEMORY_SUMMARY_THRESHOLD) {
    return messages;
  }

  // Split messages: 
  // - Old messages to be summarized
  // - Recent messages to be kept exactly as they are
  const messagesToSummarize = messages.slice(0, messages.length - KEEP_RECENT);
  const recentMessages = messages.slice(messages.length - KEEP_RECENT);
  
  try {
    // Background task using cheap nano model for summarization
    const { text: summary } = await generateText({
      model: openai(env.CHEAP_MODEL), // specifically optimized cheap usage
      system: 'You are an internal system task. Summarize the following chat history briefly so an AI assistant understands context. Do not output anything other than the summary.',
      messages: messagesToSummarize,
      maxTokens: 200, // strict limit on summary size
    });

    console.log('[Memory Optimized] Summarized', messagesToSummarize.length, 'old messages.');

    return [
      {
        role: 'system',
        content: `[Previous Conversation Context Summary]\n${summary}`
      },
      ...recentMessages
    ];
  } catch (err) {
    console.error('Failed to summarize conversation. Reverting to basic slicing.', err);
    // If the cheap model fails, fallback to hard deletion of old context to save tokens.
    return recentMessages;
  }
}
