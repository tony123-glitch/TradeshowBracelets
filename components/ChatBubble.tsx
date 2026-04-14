import ReactMarkdown from 'react-markdown';
import { Bot, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AssistantConfig } from '@/lib/types';

export function ChatBubble({
  role,
  content,
  config
}: {
  role: 'user' | 'assistant' | 'system' | 'data';
  content: string;
  config: AssistantConfig;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = role === 'user';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const borderAccentMap = {
    blue: 'border-brand-blue/30',
    violet: 'border-brand-violet/30',
    magenta: 'border-brand-magenta/30',
  };

  const bgAccentMap = {
    blue: 'bg-brand-blue/10 text-brand-blue',
    violet: 'bg-brand-violet/10 text-brand-violet',
    magenta: 'bg-brand-magenta/10 text-brand-magenta',
  };

  return (
    <div className={cn('flex w-full mb-6', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('flex flex-col max-w-[88%] md:max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
        <div className="flex items-center gap-2 mb-1.5 px-1">
          {!isUser && (
            <div className={cn("w-6 h-6 rounded-full flex items-center justify-center", bgAccentMap[config.themeAccent])}>
              <Bot className="w-3.5 h-3.5" />
            </div>
          )}
          <span className="text-xs text-white/50 font-medium">
            {isUser ? 'You' : config.name}
          </span>
        </div>
        
        <div
          className={cn(
            'px-4 py-3 rounded-2xl text-[15px] leading-relaxed relative group',
            isUser
              ? 'bg-zinc-800 text-white rounded-tr-sm'
              : `glass border ${borderAccentMap[config.themeAccent]} rounded-tl-sm text-zinc-200`
          )}
        >
          {!isUser && (
            <button
              onClick={copyToClipboard}
              className="absolute -right-10 top-2 p-1.5 text-white/40 hover:text-white/80 transition-colors opacity-0 group-hover:opacity-100 md:block hidden bg-zinc-900 rounded-md border border-white/5 focus:opacity-100"
              title="Copy message"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          )}
          
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 prose-a:text-brand-blue hover:prose-a:text-brand-violet prose-a:transition-colors max-w-none text-sm md:text-[15px]">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
