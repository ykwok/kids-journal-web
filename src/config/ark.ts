/**
 * 火山方舟 API 配置
 */

export const ARK_CONFIG = {
  apiKey: import.meta.env.VITE_ARK_API_KEY || '',
  endpointId: import.meta.env.VITE_ARK_ENDPOINT_ID || '',
  baseUrl: import.meta.env.VITE_ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3',
};

/**
 * Eleven Labs 语音合成 API 配置
 */
export const ELEVEN_LABS_CONFIG = {
  apiKey: import.meta.env.VITE_ELEVEN_LABS_API_KEY || '',
  baseUrl: import.meta.env.VITE_ELEVEN_LABS_BASE_URL || 'https://api.elevenlabs.io/v1',
  voiceId: import.meta.env.VITE_ELEVEN_LABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB', // 默认用 Alice
  modelId: import.meta.env.VITE_ELEVEN_LABS_MODEL_ID || 'eleven_multilingual_v2',
};

