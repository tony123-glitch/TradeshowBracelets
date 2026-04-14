// Type-safe environment access with secure defaults mapping

export const env = {
  // Required core
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  
  // Model routing strategies
  DEFAULT_MODEL: process.env.DEFAULT_MODEL || 'gpt-5.4-mini',
  CHEAP_MODEL: process.env.CHEAP_MODEL || 'gpt-5.4-nano',
  ENABLE_PREMIUM_MODEL: process.env.ENABLE_PREMIUM_MODEL === 'true',
  
  // Hard UX/Cost constraints
  MAX_OUTPUT_TOKENS: parseInt(process.env.MAX_OUTPUT_TOKENS || '500', 10),
  
  // Memory management
  MEMORY_SUMMARY_THRESHOLD: parseInt(process.env.MEMORY_SUMMARY_THRESHOLD || '6', 10),
  
  // Limits
  DAILY_MESSAGE_LIMIT: parseInt(process.env.DAILY_MESSAGE_LIMIT || '20', 10),
  MONTHLY_TOKEN_BUDGET: parseInt(process.env.MONTHLY_TOKEN_BUDGET || '20000', 10),
};
