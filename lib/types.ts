export interface AssistantConfig {
  id: string;
  name: string;
  subtitle: string;
  systemPrompt: string;
  welcomeMessage: string;
  starterPrompts: string[];
  themeAccent: 'blue' | 'violet' | 'magenta';
  suggestedUseCases?: string[];
  ctaText?: string;
  ctaUrl?: string;
}
