import { createOpenAI } from '@ai-sdk/openai';
import { generateText, generateObject } from 'ai';
import { z } from 'zod';

// OpenRouter-compatible client using the AI SDK's OpenAI provider
// OpenRouter is OpenAI API-compatible, so we just override the base URL
export const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY ?? '',
  headers: {
    'HTTP-Referer': 'https://moomi.app',
    'X-Title': 'Moomi - Food Business Decision System',
  },
});

// Default model — fast and cost-effective for food business Q&A tasks
export const DEFAULT_MODEL = 'google/gemini-flash-1.5';
// Richer analysis tasks
export const ANALYSIS_MODEL = 'google/gemini-flash-1.5';

export { generateText, generateObject, z };
