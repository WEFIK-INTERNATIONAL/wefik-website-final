// Which AI providers have keys configured. Server-only (reads secret env
// vars) but imports nothing secret, so it is safe in server components.

export const PROVIDER_KEYS = {
  bazaarlink: "BAZAARLINK_API_KEY",
  inception: "INCEPTION_API_KEY",
  groq: "GROQ_API_KEY",
  gemini: "GEMINI_API_KEY",
  deepseek: "DEEPSEEK_API_KEY",
  openrouter: "OPENROUTER_API_KEY",
};

export function isProviderConfigured(name) {
  return Boolean(process.env[PROVIDER_KEYS[name]]?.trim());
}

export function configuredProviders() {
  return Object.keys(PROVIDER_KEYS).filter(isProviderConfigured);
}

// The chatbot is shown when at least one AI key is set, unless it is
// switched off with NEXT_PUBLIC_CHATBOT_ENABLED=false or CHATBOT_KILL_SWITCH=true.
export function isChatbotAvailable() {
  if (process.env.NEXT_PUBLIC_CHATBOT_ENABLED?.trim() === "false") return false;
  if (process.env.CHATBOT_KILL_SWITCH?.trim() === "true") return false;
  return configuredProviders().length > 0;
}
