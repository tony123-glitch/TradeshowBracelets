import { getAssistant } from '@/config/assistants';
import { notFound } from 'next/navigation';
import { ChatInterface } from '@/components/ChatInterface';
import { AssistantHero } from '@/components/AssistantHero';

export const runtime = 'edge';

export default async function AssistantPage({ 
  params,
  searchParams
}: { 
  params: Promise<{ assistantId: string }>,
  searchParams: Promise<{ token?: string }>
}) {
  const { assistantId } = await params;
  const { token } = await searchParams;
  const config = getAssistant(assistantId);
  
  if (!config) {
    notFound();
  }

  return (
    <main className="flex flex-col h-screen h-[100dvh] w-full bg-black overflow-hidden relative selection:bg-brand-blue/30">
      <AssistantHero config={config} />
      <div className="flex-1 overflow-hidden relative z-10 w-full lg:max-w-4xl mx-auto flex flex-col">
        <ChatInterface config={config} wristbandToken={token} />
      </div>
    </main>
  );
}
