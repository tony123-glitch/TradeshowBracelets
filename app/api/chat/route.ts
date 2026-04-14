import { openai } from '@ai-sdk/openai';
import { streamText, CoreMessage, generateText } from 'ai';
import { getAssistant } from '@/config/assistants';
import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { processConversationMemory } from '@/lib/memory';
import { checkRateLimit, recordUsage, getCachedResponse, setCachedResponse } from '@/lib/store';
import { trackCostAnalytics } from '@/lib/analytics';

// Explicitly use the fastest edge runtime
export const runtime = 'edge'; 
export const maxDuration = 30;

// Enforces output cost constraints
const buildBrevityPrompt = (basePrompt: string) => {
  return `${basePrompt}\n\n[SYSTEM DIRECTIVE: EFFICIENCY CONSTRAINT]\nBe extremely concise. Give the most direct, compact answer possible. Default to short responses unless the user explicitly asks for "detail". Do not use conversational filler. Strip out unnecessary markdown. Efficient operations required.`;
};

export async function POST(req: Request) {
  const startTime = Date.now();
  
  try {
    const { messages, assistantId, wristbandToken } = await req.json();

    if (!assistantId || !messages) {
      return NextResponse.json({ error: 'Missing required payload' }, { status: 400 });
    }

    // Identify user via NFC Token or Fallback IP
    const clientIdentifier = wristbandToken || req.headers.get('x-forwarded-for') || 'anonymous';
    
    // -------------------------------------------------------------
    // RATE LIMITING & COST BARRIERS
    // -------------------------------------------------------------
    const rateCheck = await checkRateLimit(clientIdentifier, env.DAILY_MESSAGE_LIMIT);
    if (!rateCheck.allowed) {
      // Soft / Hard limit triggering
      return new Response(
        `🚨 **Limit Reached**: Your Vici Global wristband has hit its daily message limit. Please connect with administration or upgrade to lift the cap.`, 
        { status: 429, headers: { 'Content-Type': 'text/plain' } }
      );
    }

    const assistantConfig = getAssistant(assistantId);
    if (!assistantConfig) {
      return NextResponse.json({ error: 'Config missing' }, { status: 404 });
    }

    // -------------------------------------------------------------
    // CACHING IDENTICAL QUERIES (COST SAVER)
    // -------------------------------------------------------------
    const lastUserMessage = messages.filter((m: CoreMessage) => m.role === 'user').pop();
    if (lastUserMessage) {
      const cached = await getCachedResponse(lastUserMessage.content);
      if (cached) {
        console.log('[Cache Hit] Avoiding model execution.');
        // Vercel AI useChat expects a specific chunk stream format on stream endpoints.
        // We will output it as a complete chunk using their protocol format `0:"text"` 
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode(`0:${JSON.stringify(cached)}\n`));
            controller.close();
          }
        });
        return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' }});
      }
    }

    // -------------------------------------------------------------
    // CONTEXT WINDOW OPTIMIZATION
    // -------------------------------------------------------------
    const optimizedMessages = await processConversationMemory(messages, assistantConfig.systemPrompt);
    
    // Choose the standard fast model, or override if specifically configured
    const activeModelTemplate = env.ENABLE_PREMIUM_MODEL ? 'gpt-5.4-premium' : env.DEFAULT_MODEL;

    // -------------------------------------------------------------
    // MODEL EXECUTION & ANALYTICS STREAM
    // -------------------------------------------------------------
    const result = streamText({
      model: openai(activeModelTemplate),
      system: buildBrevityPrompt(assistantConfig.systemPrompt),
      messages: optimizedMessages,
      temperature: 0.6, // slightly lower for tighter responses
      maxTokens: env.MAX_OUTPUT_TOKENS,
      onFinish: async ({ text, usage }) => {
        const latencyMs = Date.now() - startTime;
        
        // Log Structured Analytics Hook
        trackCostAnalytics({
          wristbandId: clientIdentifier,
          assistantId: assistantId,
          model: activeModelTemplate,
          promptTokens: usage?.promptTokens || 0,
          outputTokens: usage?.completionTokens || 0,
          totalTokens: usage?.totalTokens || 0,
          latencyMs
        });

        // Track quota usage
        await recordUsage(clientIdentifier, usage?.totalTokens || 0);
        
        // Cache this exact response for next 5 mins if someone asks identically
        if (lastUserMessage) {
          await setCachedResponse(lastUserMessage.content, text);
        }
      }
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('[API Fault]', error);
    return NextResponse.json(
      { error: 'An execution error occurred in the proxy layer.' },
      { status: 500 }
    );
  }
}
