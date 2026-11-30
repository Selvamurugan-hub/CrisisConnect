import { getGenerativeModel, InferenceMode } from 'firebase/ai';
import { ai } from './firebase';
import type { AiSuggestion, Category } from '../types/report';

export type AiStatus =
  | 'on-device-available' | 'on-device-loading' | 'cloud-available' | 'offline' | 'unavailable';

/** Chrome Prompt API availability (the on-device path the SDK uses). */
async function onDeviceState(): Promise<'available' | 'downloadable' | 'downloading' | 'unavailable'> {
  const LM = (globalThis as any).LanguageModel;
  if (!LM?.availability) return 'unavailable';
  try { return await LM.availability(); } catch { return 'unavailable'; }
}

export async function getAiStatus(): Promise<AiStatus> {
  const s = await onDeviceState();
  if (s === 'available') return 'on-device-available';
  if (s === 'downloading') return 'on-device-loading';
  if (navigator.onLine) return 'cloud-available';
  return s === 'unavailable' ? 'offline' : 'unavailable';
}

const CATEGORIES: Category[] = ['medical', 'food', 'water', 'shelter', 'rescue', 'other'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

function parseSuggestion(text: string, source: AiSuggestion['source']): AiSuggestion {
  const json = JSON.parse(text.replace(/```json|```/g, '').trim());
  if (!CATEGORIES.includes(json.category) || !PRIORITIES.includes(json.priority))
    throw new Error('Model returned an invalid classification');
  return {
    category: json.category, priority: json.priority,
    summary: String(json.summary ?? '').slice(0, 280), source,
    disclaimer: 'AI suggestion only. Not a verified rescue decision.',
  };
}

/**
 * Privacy-first: report text stays on-device (ONLY_ON_DEVICE) unless the user
 * opted in to cloud fallback AND is online.
 */
export async function classifyReport(description: string, allowCloud: boolean): Promise<AiSuggestion> {
  const prompt =
    `Classify this disaster-relief request. Reply with JSON only: ` +
    `{"category":"medical|food|water|shelter|rescue|other","priority":"low|medium|high|critical","summary":"max 30 words"}.\n` +
    `Request: ${description}`;
  const mode = allowCloud && navigator.onLine ? InferenceMode.PREFER_ON_DEVICE : InferenceMode.ONLY_ON_DEVICE;
  const model = getGenerativeModel(ai, { mode }); // call after a user gesture (model download)
  const result = await model.generateContent(prompt);
  // inferenceSource: 'ON_DEVICE' | 'IN_CLOUD' (JS SDK >= 12.5.0)
  const source = (result.response as any).inferenceSource === 'ON_DEVICE' ? 'ON_DEVICE' : 'IN_CLOUD';
  return parseSuggestion(result.response.text(), source);
}

/** Coordinator-only aggregate analysis: cloud required. */
export async function summarizeRegion(reports: { category: string; description: string }[]) {
  if (!navigator.onLine) throw new Error('Cloud AI needs a connection');
  const model = getGenerativeModel(ai, { mode: InferenceMode.ONLY_IN_CLOUD });
  const lines = reports.slice(0, 50).map((r, i) => `${i + 1}. [${r.category}] ${r.description}`).join('\n');
  const result = await model.generateContent(
    `Summarize recurring needs, shortages and patterns in these reports for a coordinator. Do not invent facts.\n${lines}`);
  return { text: result.response.text(), source: 'IN_CLOUD' as const };
}
