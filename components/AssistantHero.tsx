'use client';

import { motion } from 'framer-motion';
import { AssistantConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export function AssistantHero({ config }: { config: AssistantConfig }) {
  const accentMap = {
    blue: 'bg-brand-blue/30',
    violet: 'bg-brand-violet/30',
    magenta: 'bg-brand-magenta/30',
  };

  const textAccentMap = {
    blue: 'text-brand-blue',
    violet: 'text-brand-violet',
    magenta: 'text-brand-magenta',
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full flex-shrink-0 flex flex-col items-center justify-center pt-8 pb-4 px-4 md:px-0 text-center relative z-20"
    >
      <div className={cn("absolute -top-32 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full blur-[100px] pointer-events-none", accentMap[config.themeAccent])} />
      
      <div className="mb-4 relative h-[40px] w-[140px] flex items-center justify-center">
        {/* User will place logo-dark.svg into /public */}
        {/* We use an unoptimized img tag or standard text fallback so it doesn't break if missing momentarily */}
        <img 
          src="/logo-dark.svg" 
          alt="Vici Global" 
          width={140} 
          className="opacity-90 absolute group-hover:opacity-100 object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="text-lg font-bold tracking-widest uppercase opacity-20 -z-10 absolute">VICI GLOBAL</div>
      </div>
      
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2 text-white">
        {config.name.replace('Vici ', '')}
      </h1>
      <p className={cn("text-[13px] md:text-sm font-medium tracking-wide mx-auto uppercase", textAccentMap[config.themeAccent])}>
        {config.subtitle}
      </p>
    </motion.div>
  );
}
