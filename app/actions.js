'use server';

import { generateSummary as genSummary } from '../lib/ai';

export async function createSummaryAction(content) {
  return await genSummary(content);
}
