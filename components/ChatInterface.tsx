'use client';

import { useChat } from '@ai-sdk/react';
import { AssistantConfig } from '@/lib/types';
import { ChatBubble } from './ChatBubble';
import { Send, Trash2, StopCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatInterface({ config, wristbandToken }: { config: AssistantConfig, wristbandToken?: string }) {
  const { messages, input, handleInputChange, handleSubmit, setMessages, isLoading, append, stop, error } = useChat({
    api: '/api/chat',
    body: { assistantId: config.id, wristbandToken },
    initialMessages: [
      { id: 'welcome', role: 'assistant', content: config.welcomeMessage }
    ]
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const handleStarterPrompt = (prompt: string) => {
    append({ role: 'user', content: prompt });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const event = new Event('submit', { bubbles: true, cancelable: true }) as unknown as React.FormEvent<HTMLFormElement>;
      handleSubmit(event);
    }
  };

  const buttonAccentMap = {
    blue: 'bg-brand-blue hover:bg-brand-blue/80',
    violet: 'bg-brand-violet hover:bg-brand-violet/80',
    magenta: 'bg-brand-magenta hover:bg-brand-magenta/80',
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto relative">
      {/* Header bar / Utilities */}
      <div className="absolute top-0 right-0 p-4 z-10 flex gap-2">
        <button
          onClick={() => setMessages([{ id: 'welcome', role: 'assistant', content: config.welcomeMessage }])}
          className="p-2 rounded-full glass text-white/50 hover:text-white/90 transition-colors"
          title="Clear chat"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-0 pt-16 pb-32 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChatBubble role={message.role} content={message.content} config={config} />
            </motion.div>
          ))}
          
          {isLoading && messages[messages.length - 1]?.role === 'user' && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 mb-6 ml-1"
            >
              <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce delay-150" />
              <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce delay-300" />
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 mb-6 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
            >
              ⚠️ {error.message || 'An error occurred connecting to the service.'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black to-transparent pt-12 pb-4 px-4 md:px-0">
        <div className="max-w-3xl mx-auto">
          {/* Starter Prompts */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {config.starterPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleStarterPrompt(prompt)}
                  className="text-xs bg-zinc-900 border border-white/10 hover:border-white/30 text-white/80 py-1.5 px-3 rounded-full transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Form */}
          <form 
            onSubmit={handleSubmit}
            className="glass flex items-end gap-2 p-2 rounded-3xl border border-white/10 shadow-2xl overflow-hidden focus-within:border-white/30 transition-colors"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              className="w-full max-h-32 min-h-[44px] bg-transparent text-white placeholder-white/30 resize-none outline-none py-3 px-4 text-[15px] leading-relaxed"
              rows={1}
            />
            {isLoading ? (
               <button
                 type="button"
                 onClick={stop}
                 className="p-3.5 mb-0.5 rounded-full bg-zinc-800 text-white hover:bg-zinc-700 transition flex-shrink-0"
               >
                 <StopCircle className="w-4 h-4" />
               </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className={cn(
                  "p-3.5 mb-0.5 rounded-full text-white transition-all flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed",
                  buttonAccentMap[config.themeAccent]
                )}
              >
                <Send className="w-4 h-4 translate-x-[-1px] translate-y-[1px]" />
              </button>
            )}
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-white/30 uppercase tracking-widest font-semibold flex flex-row items-center justify-center gap-1">
              Powered by <span className="text-white/60">Vici Global</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
