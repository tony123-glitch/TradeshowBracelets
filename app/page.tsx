import Link from 'next/link';
import { assistants } from '@/config/assistants';

export const runtime = 'edge';

export default function Home() {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-black text-white selection:bg-brand-blue/30 relative flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand-violet/10 blur-[130px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-brand-blue/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-magenta/5 blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center justify-center py-20">
        <div className="mb-6 relative h-[60px] w-[200px] flex items-center justify-center">
           <img 
             src="/logo-dark.svg" 
             alt="Vici Global" 
             className="opacity-90 absolute group-hover:opacity-100 object-contain w-full h-full"
             onError={(e) => {
               (e.target as HTMLImageElement).style.display = 'none';
             }}
           />
           {/* Fallback if logo not yet added */}
           <h2 className="text-2xl tracking-[0.2em] font-semibold text-white/50 uppercase absolute -z-10">Vici Global</h2>
        </div>
        
        <div className="inline-block px-4 py-1.5 rounded-full border border-white/10 glass text-xs font-semibold tracking-widest text-brand-blue mb-8 uppercase animate-pulse">
          NFC TAP ENABLED
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 text-balance">
          Premium AI <span className="text-gradient">Assistants</span>
        </h1>
        
        <p className="text-zinc-400 text-lg md:text-xl max-w-lg mx-auto mb-16 leading-relaxed text-balance">
          Tap your NFC wristband to instantly connect with your personalized suite of elite digital coaches.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {assistants.map((ast) => (
            <Link 
              key={ast.id} 
              href={`/${ast.id}`}
              className="glass p-6 md:p-8 rounded-2xl flex flex-col text-left hover:border-white/20 hover:bg-white/[0.03] hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
            >
              <h3 className="text-xl md:text-2xl font-bold mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/50 transition-colors text-white/90">{ast.name}</h3>
              <p className="text-sm text-zinc-500 flex-1 leading-relaxed">{ast.subtitle}</p>
              
              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between font-semibold tracking-wider transition-opacity text-brand-blue/80 group-hover:text-brand-blue text-xs uppercase">
                <span>Connect</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
